import dotenv from "dotenv"
import path from "path"
import fs from "fs/promises"
import { neon } from "@neondatabase/serverless"
import { put } from "@vercel/blob"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

// READ-ONLY on the database in this script: only SELECTs are issued. No INSERT/UPDATE/DELETE/DDL.
// Uploads go to the NEW blob store only (BLOB_READ_WRITE_TOKEN). The old store is never touched.
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!)

const OLD_HOST_MARKER = "noqbqblgvvw8hzdi"
const RESCUED_DIR = path.join(process.cwd(), "rescued-images")
const BACKUP_DIR = path.join(process.cwd(), "backups")
const BACKUP_FILE = path.join(BACKUP_DIR, "blob-urls-before.json")
const PLAN_FILE = path.join(BACKUP_DIR, "blob-migration-plan.json")

interface ProductImageRow {
  id: string
  product_id: string
  product_name: string
  product_slug: string
  url: string
}

interface CategoryRow {
  id: string
  name: string
  slug: string
  image: string | null
  image_desktop: string | null
  image_mobile: string | null
  size_chart_image: string | null
}

interface PlanRow {
  table: string
  column: string
  rowId: string
  recordLabel: string
  oldUrl: string
  newUrl: string
  via: "uploaded" | "reused" // reused = points at another row's freshly uploaded URL
}

function oldPathnameOf(url: string): string {
  return new URL(url).pathname.replace(/^\//, "")
}

async function findRescuedFile(oldPathname: string): Promise<string | null> {
  const dir = path.posix.dirname(oldPathname.replace(/\\/g, "/"))
  const base = path.posix.basename(oldPathname.replace(/\\/g, "/"))
  const baseNoExt = base.replace(/\.[^.]+$/, "")

  const candidateDir = path.join(RESCUED_DIR, dir)
  let files: string[]
  try {
    files = await fs.readdir(candidateDir)
  } catch {
    return null
  }

  for (const file of files) {
    const key = file.replace(/\.webp$/i, "")
    if (baseNoExt === key || baseNoExt.startsWith(key + "-")) {
      return path.join(candidateDir, file)
    }
  }
  return null
}

async function main() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set in .env.local")
  }

  // --- 1. BACKUP: dump current values of every blob-URL column, with row ids ---
  console.log("Backing up current column values...")

  const productImages = (await sql(`
    SELECT pi.id, pi.product_id, p.name AS product_name, p.slug AS product_slug, pi.url
    FROM product_images pi
    JOIN products p ON p.id = pi.product_id
    ORDER BY pi.product_id, pi."order"
  `)) as ProductImageRow[]

  const categories = (await sql(`
    SELECT id, name, slug, image, image_desktop, image_mobile, size_chart_image
    FROM categories
    ORDER BY name
  `)) as CategoryRow[]

  await fs.mkdir(BACKUP_DIR, { recursive: true })
  await fs.writeFile(
    BACKUP_FILE,
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        product_images: productImages,
        categories,
      },
      null,
      2
    )
  )
  console.log(`Backup written to ${path.relative(process.cwd(), BACKUP_FILE)}`)

  // --- 2. Find every column value that references the old (blocked) store ---
  type Ref = { table: string; column: string; rowId: string; recordLabel: string; oldUrl: string }
  const refs: Ref[] = []

  for (const row of productImages) {
    if (row.url?.includes(OLD_HOST_MARKER)) {
      refs.push({
        table: "product_images",
        column: "url",
        rowId: row.id,
        recordLabel: `Product "${row.product_name}" (${row.product_slug})`,
        oldUrl: row.url,
      })
    }
  }

  const categoryImageColumns: (keyof CategoryRow)[] = ["image", "image_desktop", "image_mobile", "size_chart_image"]
  for (const row of categories) {
    for (const col of categoryImageColumns) {
      const val = row[col] as string | null
      if (val?.includes(OLD_HOST_MARKER)) {
        refs.push({
          table: "categories",
          column: col,
          rowId: row.id,
          recordLabel: `Category "${row.name}" (${row.slug})`,
          oldUrl: val,
        })
      }
    }
  }

  console.log(`\nFound ${refs.length} column references to the old store across ${new Set(refs.map((r) => r.oldUrl)).size} unique blobs.`)

  // --- 3. Upload every unique old URL that has a rescued file, to the NEW store ---
  const uniqueOldUrls = [...new Set(refs.map((r) => r.oldUrl))]
  const newUrlByOldUrl = new Map<string, string>()
  const uploadReport: { oldPathname: string; newUrl: string; verified: boolean; contentType: string | null }[] = []
  const unresolved: string[] = []
  let newHost: string | null = null

  for (const oldUrl of uniqueOldUrls) {
    const oldPathname = oldPathnameOf(oldUrl)
    const rescuedFile = await findRescuedFile(oldPathname)

    if (!rescuedFile) {
      unresolved.push(oldUrl)
      continue
    }

    const buffer = await fs.readFile(rescuedFile)
    const blob = await put(oldPathname, buffer as any, {
      access: "public",
      addRandomSuffix: false,
      // @ts-expect-error - allowOverwrite is accepted by the Blob API; older SDK typings may not list it
      allowOverwrite: true,
      contentType: "image/webp",
      token: process.env.BLOB_READ_WRITE_TOKEN,
    })

    newUrlByOldUrl.set(oldUrl, blob.url)
    if (!newHost) newHost = new URL(blob.url).host

    const verifyRes = await fetch(blob.url)
    const ct = verifyRes.headers.get("content-type")
    const verified = verifyRes.ok && !!ct && ct.startsWith("image/")

    uploadReport.push({ oldPathname, newUrl: blob.url, verified, contentType: ct })
    console.log(`Uploaded: ${oldPathname} -> ${blob.url} [${verified ? "verified 200 image" : "VERIFY FAILED"}]`)
  }

  // --- 4. Handle the one known special case: Unspoken Resilience's size_chart_image has no rescued
  //         file. Per instructions, point it at the newly-uploaded Still Becoming size chart URL. ---
  for (const oldUrl of unresolved) {
    const ref = refs.find((r) => r.oldUrl === oldUrl && r.table === "categories" && r.column === "size_chart_image")
    if (ref) {
      const stillBecoming = categories.find((c) => c.slug === "still-becoming")
      const fallbackNewUrl = stillBecoming?.size_chart_image ? newUrlByOldUrl.get(stillBecoming.size_chart_image) : undefined
      if (fallbackNewUrl) {
        newUrlByOldUrl.set(oldUrl, fallbackNewUrl)
        console.log(`No rescued file for ${oldPathnameOf(oldUrl)} - reusing Still Becoming's new size chart URL instead.`)
        continue
      }
    }
    console.error(`UNRESOLVED (no rescued file, no fallback rule applies): ${oldUrl}`)
  }

  // --- 5. Build the dry-run plan ---
  const plan: PlanRow[] = []
  for (const ref of refs) {
    const newUrl = newUrlByOldUrl.get(ref.oldUrl)
    if (!newUrl) continue // left out of the plan if truly unresolved
    const stillBecoming = categories.find((c) => c.slug === "still-becoming")
    const via: PlanRow["via"] =
      ref.table === "categories" &&
      ref.column === "size_chart_image" &&
      ref.recordLabel.includes("Unspoken Resilience")
        ? "reused"
        : "uploaded"
    plan.push({
      table: ref.table,
      column: ref.column,
      rowId: ref.rowId,
      recordLabel: ref.recordLabel,
      oldUrl: ref.oldUrl,
      newUrl,
      via,
    })
  }

  await fs.writeFile(PLAN_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), newHost, plan }, null, 2))

  console.log(`\nNew store hostname: ${newHost}`)
  console.log(`Uploaded ${uploadReport.length} files, ${uploadReport.filter((r) => r.verified).length} verified OK.`)
  if (unresolved.length > 0) {
    console.log(`${unresolved.length} old URL(s) had no rescued file (handled via fallback rule where applicable).`)
  }

  console.log("\n=== DRY RUN - DATABASE CHANGES (NOT APPLIED) ===")
  console.log("table | column | record | old_url -> new_url | source")
  for (const p of plan) {
    console.log(`${p.table}.${p.column} | ${p.recordLabel} | ${p.via}`)
    console.log(`  old: ${p.oldUrl}`)
    console.log(`  new: ${p.newUrl}`)
  }
  console.log(`\nPlan saved to ${path.relative(process.cwd(), PLAN_FILE)}`)
  console.log("No database rows were modified. Re-run the apply script after you confirm this plan.")
}

main().catch((err) => {
  console.error("Migration dry-run failed:", err.message)
  process.exitCode = 1
})

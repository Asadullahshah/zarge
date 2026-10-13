import dotenv from "dotenv"
import path from "path"
import { neon } from "@neondatabase/serverless"
import { list } from "@vercel/blob"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

// READ-ONLY AUDIT: every query below is a SELECT. No INSERT/UPDATE/DELETE/DDL.
const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!)

async function getBlobs() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error("BLOB_READ_WRITE_TOKEN is not set in .env.local")
  }
  let cursor: string | undefined = undefined
  const blobs: { pathname: string; url: string }[] = []
  do {
    const result = await list({ cursor, token: process.env.BLOB_READ_WRITE_TOKEN })
    for (const b of result.blobs) blobs.push({ pathname: b.pathname, url: b.url })
    cursor = result.hasMore ? result.cursor : undefined
  } while (cursor)
  return blobs
}

async function getCandidateColumns() {
  // Any text/varchar/jsonb column across the whole public schema is a candidate for holding a blob URL.
  const rows = (await sql(`
    SELECT table_name, column_name, data_type
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND data_type IN ('text', 'character varying', 'jsonb')
    ORDER BY table_name, column_name
  `)) as { table_name: string; column_name: string; data_type: string }[]
  return rows
}

async function columnHasBlobUrls(table: string, column: string): Promise<boolean> {
  const res = (await sql(
    `SELECT count(*)::int AS c FROM "${table}" WHERE "${column}"::text ILIKE '%vercel-storage.com%'`
  )) as { c: number }[]
  return res[0].c > 0
}

async function main() {
  console.log("Fetching blob list...")
  const blobs = await getBlobs()
  console.log(`Found ${blobs.length} blobs in the store.\n`)

  console.log("Scanning database schema for columns that reference blob URLs (read-only)...")
  const columns = await getCandidateColumns()

  const blobColumns: { table: string; column: string }[] = []
  for (const col of columns) {
    try {
      if (await columnHasBlobUrls(col.table_name, col.column_name)) {
        blobColumns.push({ table: col.table_name, column: col.column_name })
      }
    } catch {
      // some columns (e.g. arrays, odd types) may not support ILIKE on ::text cast cleanly - skip
    }
  }

  console.log("\nColumns that store Vercel Blob URLs:")
  for (const c of blobColumns) console.log(`  - ${c.table}.${c.column}`)

  // For each blob pathname, find every DB row across the discovered columns that references it,
  // and resolve a human-readable record label (product name + slug where applicable).
  type Usage = { table: string; column: string; recordLabel: string }
  const usageByPathname = new Map<string, Usage[]>()
  for (const blob of blobs) usageByPathname.set(blob.pathname, [])

  for (const { table, column } of blobColumns) {
    // Join to products for a human label when the table is products itself,
    // or has a product_id column, or (for product_images-like tables) via product_id.
    let rows: any[]
    if (table === "products") {
      rows = await sql(`SELECT id, name, slug, "${column}"::text AS val FROM "${table}"`)
    } else {
      // Check if this table has a product_id column we can join on.
      const hasProductId = (
        (await sql(
          `SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='${table}' AND column_name='product_id'`
        )) as any[]
      ).length > 0

      if (hasProductId) {
        rows = await sql(`
          SELECT t.id, p.name AS product_name, p.slug AS product_slug, t."${column}"::text AS val
          FROM "${table}" t
          JOIN products p ON p.id = t.product_id
        `)
      } else {
        // Fallback: no product link (e.g. categories, settings) - grab identifying columns if present.
        const idCols = (
          (await sql(
            `SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='${table}' AND column_name IN ('name','slug','key','id')`
          )) as { column_name: string }[]
        ).map((r) => r.column_name)
        const selectCols = idCols.length > 0 ? idCols.map((c) => `"${c}"`).join(", ") + ", " : ""
        rows = await sql(`SELECT ${selectCols}"${column}"::text AS val FROM "${table}"`)
      }
    }

    for (const row of rows) {
      const val: string | null = row.val
      if (!val) continue
      for (const blob of blobs) {
        if (val.includes(blob.url)) {
          let label: string
          if (table === "products") {
            label = `products.${column} on product "${row.name}" (${row.slug})`
          } else if (row.product_name) {
            label = `${table}.${column} on product "${row.product_name}" (${row.product_slug})`
          } else if (row.name) {
            label = `${table}.${column} on "${row.name}"${row.slug ? ` (${row.slug})` : ""}`
          } else if (row.key) {
            label = `${table}.${column} on settings key "${row.key}"`
          } else {
            label = `${table}.${column} (id=${row.id})`
          }
          usageByPathname.get(blob.pathname)!.push({ table, column, recordLabel: label })
        }
      }
    }
  }

  console.log("\n=== Per-blob usage ===")
  for (const blob of blobs) {
    const usages = usageByPathname.get(blob.pathname)!
    if (usages.length === 0) {
      console.log(`${blob.pathname}: NOT referenced in the database`)
    } else {
      console.log(`${blob.pathname}:`)
      for (const u of usages) console.log(`  - ${u.recordLabel}`)
    }
  }

  // Dump a machine-readable summary for the final report (no secrets in here).
  const summary = blobs.map((b) => ({
    pathname: b.pathname,
    used: (usageByPathname.get(b.pathname) || []).length > 0,
    usages: usageByPathname.get(b.pathname) || [],
  }))
  console.log("\n=== JSON SUMMARY START ===")
  console.log(JSON.stringify(summary))
  console.log("=== JSON SUMMARY END ===")
}

main().catch((err) => {
  console.error("Audit failed:", err.message)
  process.exitCode = 1
})

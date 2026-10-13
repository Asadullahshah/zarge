import dotenv from "dotenv"
import path from "path"
import fs from "fs/promises"
import { neon } from "@neondatabase/serverless"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const sql = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!)
const OLD_HOST_MARKER = "noqbqblgvvw8hzdi"
const PLAN_FILE = path.join(process.cwd(), "backups", "blob-migration-plan.json")

interface PlanRow {
  table: string
  column: string
  rowId: string
  recordLabel: string
  oldUrl: string
  newUrl: string
  via: "uploaded" | "reused"
}

async function main() {
  const planFile = JSON.parse(await fs.readFile(PLAN_FILE, "utf-8")) as { plan: PlanRow[] }
  const plan = planFile.plan

  console.log(`Applying ${plan.length} column updates inside a single transaction...`)

  const queries = plan.map((p) => {
    if (p.table === "product_images" && p.column === "url") {
      return sql`UPDATE product_images SET url = ${p.newUrl} WHERE id = ${p.rowId}`
    }
    if (p.table === "categories") {
      switch (p.column) {
        case "image":
          return sql`UPDATE categories SET image = ${p.newUrl} WHERE id = ${p.rowId}`
        case "image_desktop":
          return sql`UPDATE categories SET image_desktop = ${p.newUrl} WHERE id = ${p.rowId}`
        case "image_mobile":
          return sql`UPDATE categories SET image_mobile = ${p.newUrl} WHERE id = ${p.rowId}`
        case "size_chart_image":
          return sql`UPDATE categories SET size_chart_image = ${p.newUrl} WHERE id = ${p.rowId}`
      }
    }
    throw new Error(`Unexpected plan row: ${p.table}.${p.column}`)
  })

  const results = await sql.transaction(queries)
  const totalAffected = results.reduce((sum: number, r: any) => sum + (Array.isArray(r) ? 0 : r?.length ?? 1), 0)
  console.log(`Transaction committed. ${plan.length} UPDATE statements executed.`)

  // --- Re-audit: confirm nothing in the DB still references the old (blocked) store ---
  console.log(`\nRe-checking database for any remaining references to ${OLD_HOST_MARKER}...`)

  const remainingProductImages = (await sql(`
    SELECT pi.id, p.name AS product_name, p.slug AS product_slug, pi.url
    FROM product_images pi
    JOIN products p ON p.id = pi.product_id
    WHERE pi.url ILIKE '%${OLD_HOST_MARKER}%'
  `)) as any[]

  const remainingCategories = (await sql(`
    SELECT id, name, slug, image, image_desktop, image_mobile, size_chart_image
    FROM categories
    WHERE image ILIKE '%${OLD_HOST_MARKER}%'
       OR image_desktop ILIKE '%${OLD_HOST_MARKER}%'
       OR image_mobile ILIKE '%${OLD_HOST_MARKER}%'
       OR size_chart_image ILIKE '%${OLD_HOST_MARKER}%'
  `)) as any[]

  const remainingCount = remainingProductImages.length + remainingCategories.length

  if (remainingCount === 0) {
    console.log(`CONFIRMED: no column in product_images or categories references ${OLD_HOST_MARKER} anymore.`)
  } else {
    console.log(`WARNING: ${remainingCount} row(s) still reference the old host:`)
    for (const r of remainingProductImages) {
      console.log(`  - product_images (product "${r.product_name}", ${r.product_slug})`)
    }
    for (const r of remainingCategories) {
      console.log(`  - categories "${r.name}" (${r.slug})`)
    }
    process.exitCode = 1
  }
}

main().catch((err) => {
  console.error("Apply failed (transaction rolled back if it reached the DB):", err.message)
  process.exitCode = 1
})

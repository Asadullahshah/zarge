/**
 * Builds the redesign's category tree (deck slide 3):
 *
 *   Tops
 *     Shirts
 *       Still Becoming
 *       Unspoken Resilience
 *     Hoodies
 *   Bottoms
 *
 * The two collections already exist as TOP-LEVEL categories; this moves them
 * under Tops > Shirts.
 *
 * ⚠️  SIDE EFFECT ON THE LIVE HOME PAGE
 * `app/page.tsx` renders its collection tiles from `parent_id IS NULL`. After
 * this runs, those tiles become "Tops" and "Bottoms" instead of the two
 * collections, until the home page rebuild ships. Run it when you are ready for
 * that, not before.
 *
 * Usage:
 *   npx tsx scripts/setup-taxonomy.ts            # dry run, prints the plan, changes nothing
 *   npx tsx scripts/setup-taxonomy.ts --apply     # make the changes
 *   npx tsx scripts/setup-taxonomy.ts --revert    # dry run of the undo
 *   npx tsx scripts/setup-taxonomy.ts --revert --apply
 *
 * Safe to run twice: every step checks the current state first.
 */

import dotenv from "dotenv"
import { neon } from "@neondatabase/serverless"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const sqlDirect = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!)

const APPLY = process.argv.includes("--apply")
const REVERT = process.argv.includes("--revert")

/** Categories this script owns. Order matters: parents before children. */
const TOPS = { name: "Tops", slug: "tops", parent: null as string | null }
const BOTTOMS = { name: "Bottoms", slug: "bottoms", parent: null as string | null }
const SHIRTS = { name: "Shirts", slug: "shirts", parent: "tops" }
const HOODIES = { name: "Hoodies", slug: "hoodies", parent: "tops" }

const OWNED = [TOPS, BOTTOMS, SHIRTS, HOODIES]

/** Existing categories that move under Shirts. */
const SHIRT_COLLECTIONS = ["still-becoming", "unspoken-resilience"]

const BOTTOMS_DESCRIPTION = "Coming soon."

type Category = { id: string; name: string; slug: string; parent_id: string | null }

async function loadCategories(): Promise<Map<string, Category>> {
  const rows = (await sqlDirect`
    SELECT id, name, slug, parent_id FROM categories
  `) as Category[]
  return new Map(rows.map((r) => [r.slug, r]))
}

function log(action: string, detail: string) {
  console.log(`  ${APPLY ? "✓" : "·"} ${action.padEnd(14)} ${detail}`)
}

async function setup() {
  let categories = await loadCategories()

  console.log(`\n${APPLY ? "APPLYING" : "DRY RUN — nothing will change"}\n`)

  // 1. Create the four new categories, parents first.
  for (const spec of OWNED) {
    if (categories.has(spec.slug)) {
      log("exists", `${spec.name} (${spec.slug})`)
      continue
    }

    const parentId = spec.parent ? categories.get(spec.parent)?.id ?? null : null
    if (spec.parent && !parentId) {
      // Only possible in a dry run, where the parent was never inserted.
      log("would create", `${spec.name} under ${spec.parent}`)
      continue
    }

    if (APPLY) {
      const description = spec.slug === BOTTOMS.slug ? BOTTOMS_DESCRIPTION : null
      await sqlDirect`
        INSERT INTO categories (name, slug, description, parent_id)
        VALUES (${spec.name}, ${spec.slug}, ${description}, ${parentId})
      `
      categories = await loadCategories()
    }
    log(APPLY ? "created" : "would create", `${spec.name} (${spec.slug})`)
  }

  // 2. Move the collections under Shirts.
  const shirtsId = categories.get(SHIRTS.slug)?.id ?? null
  for (const slug of SHIRT_COLLECTIONS) {
    const collection = categories.get(slug)
    if (!collection) {
      log("missing", `${slug} — not in the database, skipped`)
      continue
    }
    if (collection.parent_id && collection.parent_id === shirtsId) {
      log("already under", `${collection.name} → Shirts`)
      continue
    }
    if (APPLY) {
      if (!shirtsId) throw new Error("Shirts category missing — cannot re-parent")
      await sqlDirect`
        UPDATE categories SET parent_id = ${shirtsId}, updated_at = NOW() WHERE id = ${collection.id}
      `
    }
    log(APPLY ? "moved" : "would move", `${collection.name} → Shirts`)
  }

  console.log(
    APPLY
      ? "\nDone. Check the category tree in the admin panel.\n"
      : "\nNothing changed. Re-run with --apply to make it real.\n"
  )
}

async function revert() {
  const categories = await loadCategories()

  console.log(`\n${APPLY ? "REVERTING" : "DRY RUN of revert — nothing will change"}\n`)

  // 1. Put the collections back at the top level.
  for (const slug of SHIRT_COLLECTIONS) {
    const collection = categories.get(slug)
    if (!collection) continue
    if (collection.parent_id === null) {
      log("already top", collection.name)
      continue
    }
    if (APPLY) {
      await sqlDirect`
        UPDATE categories SET parent_id = NULL, updated_at = NOW() WHERE id = ${collection.id}
      `
    }
    log(APPLY ? "moved" : "would move", `${collection.name} → top level`)
  }

  // 2. Delete the categories this script created — children first, and only
  //    when nothing depends on them.
  for (const spec of [SHIRTS, HOODIES, TOPS, BOTTOMS]) {
    const category = categories.get(spec.slug)
    if (!category) {
      log("absent", spec.name)
      continue
    }

    const [{ count: productCount }] = (await sqlDirect`
      SELECT COUNT(*)::int AS count FROM product_categories WHERE category_id = ${category.id}
    `) as { count: number }[]
    const [{ count: childCount }] = (await sqlDirect`
      SELECT COUNT(*)::int AS count FROM categories WHERE parent_id = ${category.id}
    `) as { count: number }[]

    if (productCount > 0 || childCount > 0) {
      log("kept", `${spec.name} — has ${productCount} product(s), ${childCount} child(ren)`)
      continue
    }

    if (APPLY) {
      await sqlDirect`DELETE FROM categories WHERE id = ${category.id}`
    }
    log(APPLY ? "deleted" : "would delete", spec.name)
  }

  console.log(
    APPLY ? "\nReverted.\n" : "\nNothing changed. Add --apply to make it real.\n"
  )
}

async function main() {
  if (!process.env.DATABASE_URL && !process.env.DATABASE_URL_UNPOOLED) {
    console.error("❌ DATABASE_URL or DATABASE_URL_UNPOOLED must be set in .env.local")
    process.exit(1)
  }
  try {
    await (REVERT ? revert() : setup())
  } catch (error: any) {
    console.error("❌ Failed:", error.message)
    process.exit(1)
  }
}

main()

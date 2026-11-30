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
 *   npx tsx scripts/setup-category-tree.ts            # dry run, prints the plan, changes nothing
 *   npx tsx scripts/setup-category-tree.ts --apply    # make the changes
 *   npx tsx scripts/setup-category-tree.ts --revert   # dry run of the undo
 *   npx tsx scripts/setup-category-tree.ts --revert --apply
 *
 * Safe to run twice: every step checks the current state first.
 */

import dotenv from "dotenv"
import { neon } from "@neondatabase/serverless"
import path from "path"

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") })

const sqlDirect = neon(process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL!)

const SHOULD_APPLY_CHANGES = process.argv.includes("--apply")
const SHOULD_UNDO_CHANGES = process.argv.includes("--revert")

/** A category this script creates, and which category it belongs under. */
type CategoryToCreate = {
  name: string
  slug: string
  /** The slug of its parent, or null for a top-level category. */
  parentSlug: string | null
}

const TOPS: CategoryToCreate = { name: "Tops", slug: "tops", parentSlug: null }
const BOTTOMS: CategoryToCreate = { name: "Bottoms", slug: "bottoms", parentSlug: null }
const SHIRTS: CategoryToCreate = { name: "Shirts", slug: "shirts", parentSlug: "tops" }
const HOODIES: CategoryToCreate = { name: "Hoodies", slug: "hoodies", parentSlug: "tops" }

/** Parents must come before their children, so they exist to be pointed at. */
const CATEGORIES_THIS_SCRIPT_CREATES = [TOPS, BOTTOMS, SHIRTS, HOODIES]

/** Existing categories that move under Shirts. */
const SHIRT_COLLECTION_SLUGS = ["still-becoming", "unspoken-resilience"]

const BOTTOMS_DESCRIPTION = "Coming soon."

/** A category row as it exists in the database right now. */
type ExistingCategory = {
  id: string
  name: string
  slug: string
  parent_id: string | null
}

async function loadCategoriesBySlug(): Promise<Map<string, ExistingCategory>> {
  const rows = (await sqlDirect`
    SELECT id, name, slug, parent_id FROM categories
  `) as ExistingCategory[]
  return new Map(rows.map((category) => [category.slug, category]))
}

/** One line of the plan. A dot means "would do"; a tick means "did". */
function logStep(action: string, detail: string) {
  console.log(`  ${SHOULD_APPLY_CHANGES ? "✓" : "·"} ${action.padEnd(14)} ${detail}`)
}

async function createCategoryTree() {
  let categoriesBySlug = await loadCategoriesBySlug()

  console.log(`\n${SHOULD_APPLY_CHANGES ? "APPLYING" : "DRY RUN — nothing will change"}\n`)

  // 1. Create the four new categories, parents first.
  for (const categoryToCreate of CATEGORIES_THIS_SCRIPT_CREATES) {
    const { name, slug, parentSlug } = categoryToCreate

    if (categoriesBySlug.has(slug)) {
      logStep("exists", `${name} (${slug})`)
      continue
    }

    const parentId = parentSlug ? categoriesBySlug.get(parentSlug)?.id ?? null : null
    if (parentSlug && !parentId) {
      // Only reachable in a dry run, where the parent was never inserted.
      logStep("would create", `${name} under ${parentSlug}`)
      continue
    }

    if (SHOULD_APPLY_CHANGES) {
      const description = slug === BOTTOMS.slug ? BOTTOMS_DESCRIPTION : null
      await sqlDirect`
        INSERT INTO categories (name, slug, description, parent_id)
        VALUES (${name}, ${slug}, ${description}, ${parentId})
      `
      categoriesBySlug = await loadCategoriesBySlug()
    }

    logStep(SHOULD_APPLY_CHANGES ? "created" : "would create", `${name} (${slug})`)
  }

  // 2. Move the two shirt collections under Shirts.
  const shirtsCategoryId = categoriesBySlug.get(SHIRTS.slug)?.id ?? null

  for (const collectionSlug of SHIRT_COLLECTION_SLUGS) {
    const collection = categoriesBySlug.get(collectionSlug)

    if (!collection) {
      logStep("missing", `${collectionSlug} — not in the database, skipped`)
      continue
    }
    if (collection.parent_id && collection.parent_id === shirtsCategoryId) {
      logStep("already under", `${collection.name} → Shirts`)
      continue
    }

    if (SHOULD_APPLY_CHANGES) {
      if (!shirtsCategoryId) throw new Error("Shirts category missing — cannot re-parent")
      await sqlDirect`
        UPDATE categories
        SET parent_id = ${shirtsCategoryId}, updated_at = NOW()
        WHERE id = ${collection.id}
      `
    }

    logStep(SHOULD_APPLY_CHANGES ? "moved" : "would move", `${collection.name} → Shirts`)
  }

  console.log(
    SHOULD_APPLY_CHANGES
      ? "\nDone. Check the category tree in the admin panel.\n"
      : "\nNothing changed. Re-run with --apply to make it real.\n"
  )
}

async function undoCategoryTree() {
  const categoriesBySlug = await loadCategoriesBySlug()

  console.log(`\n${SHOULD_APPLY_CHANGES ? "REVERTING" : "DRY RUN of revert — nothing will change"}\n`)

  // 1. Put the collections back at the top level.
  for (const collectionSlug of SHIRT_COLLECTION_SLUGS) {
    const collection = categoriesBySlug.get(collectionSlug)
    if (!collection) continue

    if (collection.parent_id === null) {
      logStep("already top", collection.name)
      continue
    }

    if (SHOULD_APPLY_CHANGES) {
      await sqlDirect`
        UPDATE categories
        SET parent_id = NULL, updated_at = NOW()
        WHERE id = ${collection.id}
      `
    }

    logStep(SHOULD_APPLY_CHANGES ? "moved" : "would move", `${collection.name} → top level`)
  }

  // 2. Delete the categories this script created — children first, and only
  //    when nothing depends on them.
  for (const categoryToDelete of [SHIRTS, HOODIES, TOPS, BOTTOMS]) {
    const existingCategory = categoriesBySlug.get(categoryToDelete.slug)

    if (!existingCategory) {
      logStep("absent", categoryToDelete.name)
      continue
    }

    const [{ count: productCount }] = (await sqlDirect`
      SELECT COUNT(*)::int AS count
      FROM product_categories
      WHERE category_id = ${existingCategory.id}
    `) as { count: number }[]

    const [{ count: childCategoryCount }] = (await sqlDirect`
      SELECT COUNT(*)::int AS count
      FROM categories
      WHERE parent_id = ${existingCategory.id}
    `) as { count: number }[]

    if (productCount > 0 || childCategoryCount > 0) {
      logStep(
        "kept",
        `${categoryToDelete.name} — has ${productCount} product(s), ${childCategoryCount} child(ren)`
      )
      continue
    }

    if (SHOULD_APPLY_CHANGES) {
      await sqlDirect`DELETE FROM categories WHERE id = ${existingCategory.id}`
    }

    logStep(SHOULD_APPLY_CHANGES ? "deleted" : "would delete", categoryToDelete.name)
  }

  console.log(
    SHOULD_APPLY_CHANGES ? "\nReverted.\n" : "\nNothing changed. Add --apply to make it real.\n"
  )
}

async function run() {
  if (!process.env.DATABASE_URL && !process.env.DATABASE_URL_UNPOOLED) {
    console.error("❌ DATABASE_URL or DATABASE_URL_UNPOOLED must be set in .env.local")
    process.exit(1)
  }

  try {
    await (SHOULD_UNDO_CHANGES ? undoCategoryTree() : createCategoryTree())
  } catch (error: any) {
    console.error("❌ Failed:", error.message)
    process.exit(1)
  }
}

run()

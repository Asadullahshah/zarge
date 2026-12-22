import { cache } from "react"
import { sqlCacheable as sql } from "@/lib/db"
import {
  HOODIE_COLLECTION_SETTINGS,
  findHoodieCollectionSettings,
  hoodieEditorialFor,
  type EmbroideryMotif,
} from "@/lib/hoodies/hoodie-drop"
import type { HoodieStyle } from "@/lib/hoodies/hoodie-filters"
import { HOODIE_COLLECTION_SLUGS } from "@/lib/navigation/navigation-types"
import { toSizeButtons } from "@/lib/products/get-tops-products"
import type { TopsProductSize } from "@/lib/products/tops-filters"

/**
 * Loads the hoodies out of the catalogue, for every page that shows them.
 *
 * A hoodie is any published product in the Meena or Khayst collection, so
 * adding one in the admin panel puts it on the home page, the hoodies page and
 * a page of its own without a code change.
 *
 * Server-only. Kept apart from `lib/hoodies/hoodie-drop.ts`, which client
 * components may import: importing this file from them would bundle `lib/db`
 * into the browser, where it throws on load.
 */

/** One photograph of a hoodie. */
export type HoodiePhoto = {
  src: string
  /** What the photograph shows, for anyone who cannot see it. */
  alt: string
}

/** One size of a hoodie, and how many of it are left. */
export type HoodieVariant = {
  id: string
  options: { size?: string; color?: string }
  stock: number
}

/** One hoodie, as the pages need it. */
export type Hoodie = {
  id: string
  /** The last part of its web address, e.g. `/tops/hoodies/khushaal`. */
  slug: string
  name: string
  nativeName?: string
  sku?: string
  /** The collection it is in, which is also what decides its style. */
  collectionSlug: string
  style: HoodieStyle
  price: number
  salePrice?: number
  /** How many are left across every size. */
  stock: number
  sizes: string[]
  variants: HoodieVariant[]
  /** The quick-add buttons on its card, the same ones the shirt cards have. */
  sizeButtons: TopsProductSize[]
  /** In the order the gallery shows them. */
  photos: HoodiePhoto[]
  /**
   * The photograph marked Primary in the admin panel, which stands for the
   * hoodie on its card, in the cart and in the order email. Undefined only
   * while a new hoodie has no photographs at all.
   */
  cardPhoto?: HoodiePhoto
  /** The short description: one line under the name. */
  tagline: string
  /** The full description: where the name came from. */
  nameStory: string
  motifs: EmbroideryMotif[]
  fabricType?: string
  fabricMaterial?: string
  careInstructions?: string
  countryOfOrigin?: string
  /** Set in the admin panel for search engines; the page falls back without them. */
  seoTitle?: string
  seoDescription?: string
  /** The size chart set on its collection in the admin panel. */
  sizeChartImage?: string
}

/** One hoodie collection, with its story and its pieces. */
export type HoodieCollection = {
  slug: string
  name: string
  nativeName: string
  style: HoodieStyle
  /** The category's description. A blank line starts a new paragraph. */
  story: string
  hoodies: Hoodie[]
}

type HoodieRow = {
  id: string
  slug: string
  name: string
  sku: string | null
  price: string
  sale_price: string | null
  stock: number | null
  short_desc: string | null
  description: string | null
  available_sizes: string[] | null
  fabric_type: string | null
  fabric_material: string | null
  care_instructions: string | null
  country_of_origin: string | null
  seo_title: string | null
  seo_desc: string | null
  collection_slug: string
  size_chart_image: string | null
  photos: { url: string; alt: string | null; isPrimary: boolean | null }[] | null
  variants: { id: string; options: HoodieVariant["options"]; stock: number | null }[] | null
}

type CollectionRow = {
  slug: string
  name: string
  description: string | null
}

function toHoodie(row: HoodieRow): Hoodie | null {
  const collection = findHoodieCollectionSettings(row.collection_slug)
  if (!collection) return null

  const price = parseFloat(row.price)
  const salePrice = row.sale_price ? parseFloat(row.sale_price) : 0
  const editorial = hoodieEditorialFor(row.slug)

  const photoRows = row.photos ?? []
  const toPhoto = (photo: (typeof photoRows)[number]): HoodiePhoto => ({
    src: photo.url,
    alt: photo.alt || row.name,
  })
  const primaryPhoto = photoRows.find((photo) => photo.isPrimary) ?? photoRows[0]

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    nativeName: editorial.nativeName,
    sku: row.sku ?? undefined,
    collectionSlug: row.collection_slug,
    style: collection.style,
    price,
    salePrice: salePrice > 0 && salePrice < price ? salePrice : undefined,
    stock: Number(row.stock ?? 0),
    sizes: row.available_sizes ?? [],
    variants: (row.variants ?? []).map((variant) => ({
      ...variant,
      stock: Number(variant.stock ?? 0),
    })),
    sizeButtons: toSizeButtons(
      (row.variants ?? []).map(({ id, options, stock }) => ({
        id,
        size: options.size ?? null,
        stock,
      }))
    ),
    photos: photoRows.map(toPhoto),
    cardPhoto: primaryPhoto ? toPhoto(primaryPhoto) : undefined,
    tagline: row.short_desc ?? "",
    nameStory: row.description ?? "",
    motifs: editorial.motifs ?? [],
    fabricType: row.fabric_type ?? undefined,
    fabricMaterial: row.fabric_material ?? undefined,
    careInstructions: row.care_instructions ?? undefined,
    countryOfOrigin: row.country_of_origin ?? undefined,
    seoTitle: row.seo_title ?? undefined,
    seoDescription: row.seo_desc ?? undefined,
    sizeChartImage: row.size_chart_image ?? undefined,
  }
}

/**
 * Every published hoodie, in its collection.
 *
 * A collection with nothing published in it is left out. Oldest first within
 * one, so a hoodie added later joins the end of the row rather than pushing
 * the pieces a customer already knows along.
 *
 * Wrapped in React's `cache`, so the page and its metadata share one read.
 *
 * Never throws: a database failure returns no hoodies, and each page says so
 * rather than crashing.
 */
export const getHoodieCollections = cache(async (): Promise<HoodieCollection[]> => {
  const collectionSlugs = [...HOODIE_COLLECTION_SLUGS]

  try {
    const [collectionRows, hoodieRows] = await Promise.all([
      sql`
        SELECT slug, name, description
        FROM categories
        WHERE slug = ANY(${collectionSlugs})
      `,
      sql`
        SELECT
          p.id, p.slug, p.name, p.sku, p.price, p.sale_price, p.stock,
          p.short_desc, p.description, p.available_sizes,
          p.fabric_type, p.fabric_material, p.care_instructions,
          p.country_of_origin, p.seo_title, p.seo_desc,
          c.slug AS collection_slug,
          c.size_chart_image,
          (
            SELECT json_agg(
              json_build_object('url', pi.url, 'alt', pi.alt, 'isPrimary', pi.is_primary)
              ORDER BY pi."order"
            )
            FROM product_images pi
            WHERE pi.product_id = p.id
          ) AS photos,
          (
            SELECT json_agg(
              json_build_object('id', v.id, 'options', v.options, 'stock', v.stock)
            )
            FROM variants v
            WHERE v.product_id = p.id
          ) AS variants
        FROM products p
        JOIN product_categories pc ON pc.product_id = p.id
        JOIN categories c ON c.id = pc.category_id
        WHERE p.status = 'PUBLISHED'
          AND c.slug = ANY(${collectionSlugs})
        ORDER BY p.created_at ASC
      `,
    ])

    const hoodies = (hoodieRows as HoodieRow[])
      .map(toHoodie)
      .filter((hoodie): hoodie is Hoodie => hoodie !== null)
    const categories = collectionRows as CollectionRow[]

    return HOODIE_COLLECTION_SETTINGS.flatMap((settings) => {
      const category = categories.find((row) => row.slug === settings.slug)
      const hoodiesInCollection = hoodies.filter(
        (hoodie) => hoodie.collectionSlug === settings.slug
      )
      if (!category || hoodiesInCollection.length === 0) return []

      return {
        slug: settings.slug,
        name: category.name,
        nativeName: settings.nativeName,
        style: settings.style,
        story: category.description ?? "",
        hoodies: hoodiesInCollection,
      }
    })
  } catch (error) {
    console.error("Failed to load the hoodies:", error)
    return []
  }
})

/** Every published hoodie in one list, embroidered first. */
export async function getHoodies(): Promise<Hoodie[]> {
  const collections = await getHoodieCollections()
  return collections.flatMap((collection) => collection.hoodies)
}

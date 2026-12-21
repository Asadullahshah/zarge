import { sqlCacheable as sql } from "@/lib/db"
import { notFound, redirect } from "next/navigation"
import { Metadata } from "next"
import Link from "next/link"
import { CategoryFAQSchema } from "@/components/seo/category-faq-schema"
import { ProductListing } from "@/components/catalog/product-listing"
import { getCategoryListingProducts } from "@/lib/products/get-category-listing-products"
import { findHoodieCollectionSettings } from "@/lib/hoodies/hoodie-drop"
import { hoodiesHref } from "@/lib/hoodies/hoodie-filters"

/**
 * The product listing page: one collection, its filter rail and its grid.
 *
 * The page's job is to decide *which* products to show — the category, or one
 * of its subcategories when the customer has picked one — and then hand them
 * to `ProductListing`, which owns the filtering, sorting and paging in the
 * browser.
 */

/**
 * Served from a stored copy. The admin panel throws that copy away the moment
 * a product, price or sale changes, so this timer is only a backstop for a
 * change that somehow slips past it.
 */
export const revalidate = 300

async function getCategory(slug: string) {
  const category = await sql`
    SELECT * FROM categories WHERE slug = ${slug}
  `
  if (category.length === 0) return null
  return category[0]
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const category = await getCategory(params.slug)
  if (!category) return {}

  const categoryDescription =
    category.description ||
    `Shop premium ${category.name} at Zargé. Discover our curated collection of ${category.name.toLowerCase()} featuring premium quality and authentic Pakistani craftsmanship.`

  return {
    title: `Premium ${category.name} | Luxury Fashion & Home Essentials | Zargé`,
    description: categoryDescription.substring(0, 160),
    keywords: [
      `premium ${category.name.toLowerCase()}`,
      `luxury ${category.name.toLowerCase()}`,
      `${category.name.toLowerCase()} collection`,
      "premium clothing",
      "luxury fashion",
      "Zargé",
      ...(category.name.includes("Men") || category.name.includes("Women")
        ? ["premium fashion", "designer clothing", "high-end fashion"]
        : ["home essentials", "premium home textiles", "luxury home decor"]),
    ],
    openGraph: {
      title: `Premium ${category.name} | Zargé`,
      description: categoryDescription.substring(0, 200),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `Premium ${category.name} | Zargé`,
      description: categoryDescription.substring(0, 200),
    },
  }
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: { slug: string }
  searchParams: { subcategory?: string }
}) {
  // The hoodie collections are shown on the hoodies page, story and all.
  const hoodieCollection = findHoodieCollectionSettings(params.slug)
  if (hoodieCollection) redirect(hoodiesHref(hoodieCollection.style))

  const category = await getCategory(params.slug)
  if (!category) notFound()

  const isParentCategory = category.parent_id === null

  let subcategories: any[] = []
  if (isParentCategory) {
    subcategories = await sql`
      SELECT
        c.*,
        COUNT(DISTINCT pc.product_id) as product_count
      FROM categories c
      INNER JOIN product_categories pc ON c.id = pc.category_id
      INNER JOIN products p ON pc.product_id = p.id AND p.status = 'PUBLISHED'
      WHERE c.parent_id = ${category.id}
      GROUP BY c.id
      HAVING COUNT(DISTINCT pc.product_id) > 0
      ORDER BY c.name
    `
  }

  // Standing on a parent category shows everything underneath it; picking one
  // of its subcategories narrows the page to that subcategory alone.
  let categoryToList = category
  let selectedSubcategory: any = null

  if (searchParams.subcategory && isParentCategory) {
    const subcategory = await sql`
      SELECT * FROM categories
      WHERE slug = ${searchParams.subcategory} AND parent_id = ${category.id}
    `
    if (subcategory.length > 0) {
      selectedSubcategory = subcategory[0]
      categoryToList = subcategory[0]
    }
  }

  const [products, faqs] = await Promise.all([
    getCategoryListingProducts({
      categoryId: categoryToList.id,
      includeSubcategories: isParentCategory && !selectedSubcategory,
    }),
    sql`
      SELECT * FROM category_faqs
      WHERE category_id = ${category.id}
      ORDER BY "order" ASC, created_at ASC
    `,
  ])

  return (
    <>
      <CategoryFAQSchema category={category} faqs={faqs as any[]} />

      <div className="relative z-10 min-h-screen bg-white">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-10 md:px-8">
          <header className="mb-8 max-w-3xl">
            <h1 className="font-sans text-3xl font-bold md:text-4xl">
              {selectedSubcategory ? selectedSubcategory.name : category.name}
            </h1>
            {category.description && (
              <p className="mt-3 text-sm leading-relaxed text-gray-500">
                {category.description}
              </p>
            )}
          </header>

          {isParentCategory && subcategories.length > 0 && (
            <nav aria-label="Subcategories" className="mb-10 flex flex-wrap gap-2">
              <Link
                href={`/category/${category.slug}`}
                className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  !selectedSubcategory
                    ? "border-black bg-black text-white"
                    : "border-gray-300 text-gray-700 hover:border-black"
                }`}
              >
                All
              </Link>
              {subcategories.map((subcategory: any) => (
                <Link
                  key={subcategory.id}
                  href={`/category/${category.slug}?subcategory=${subcategory.slug}`}
                  className={`border px-4 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    selectedSubcategory?.id === subcategory.id
                      ? "border-black bg-black text-white"
                      : "border-gray-300 text-gray-700 hover:border-black"
                  }`}
                >
                  {subcategory.name}
                  <span className="ml-2 text-gray-400">
                    {subcategory.product_count || 0}
                  </span>
                </Link>
              ))}
            </nav>
          )}

          {products.length === 0 ? (
            <p className="py-24 text-center text-sm text-gray-500">
              No products found in this category.
            </p>
          ) : (
            <ProductListing products={products} />
          )}

          {/* The FAQs sit under the grid: a customer comes here to shop first
              and to read second. */}
          {faqs.length > 0 && (
            <section className="mt-20 border-t border-gray-200 pt-12">
              <h2 className="mb-8 font-sans text-2xl font-bold">
                Frequently asked questions
              </h2>
              <div className="max-w-3xl space-y-6">
                {faqs.map((faq: any) => (
                  <div key={faq.id} className="border-b border-gray-200 pb-6 last:border-0">
                    <h3 className="mb-2 text-sm font-semibold">{faq.question}</h3>
                    <p className="text-sm leading-relaxed text-gray-500">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}

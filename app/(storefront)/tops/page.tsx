import { Metadata } from "next"
import ProductCard from "@/components/catalog/product-card"
import { TopsFilterBar } from "@/components/catalog/tops-filter-bar"
import { getTopsProducts } from "@/lib/products/get-tops-products"
import {
  TOPS_FILTERS,
  parseTopsFilter,
  parseTopsSort,
  type TopsProduct,
} from "@/lib/products/tops-filters"

/**
 * Every top on one page, with filters for Shirts and Hoodies.
 *
 * This is the main browse route. The Tops menu in the header is the shortcut
 * for someone who knows what they want; this page is for everyone else.
 */

/**
 * Served from a stored copy. The admin panel throws that copy away the moment
 * a product, price or sale changes, so this timer is only a backstop for a
 * change that somehow slips past it.
 */
export const revalidate = 300

export const metadata: Metadata = {
  // The root layout appends "| Zargé" through its title template.
  title: "All Tops",
  description:
    "Every Zargé top in one place — embroidered shirts and hoodies, with sizes from S to XL.",
}

/** The headings products sit under when nothing is filtered. */
const GROUP_HEADINGS = [
  { group: TOPS_FILTERS.SHIRTS, heading: "Shirts" },
  { group: TOPS_FILTERS.HOODIES, heading: "Hoodies" },
] as const

function ProductCards({ products }: { products: TopsProduct[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          productId={product.id}
          image={product.imageUrl}
          name={product.name}
          fit={product.group === TOPS_FILTERS.HOODIES ? "Oversized Fit" : "Relaxed Fit"}
          category="Zargé"
          price={product.price}
          salePrice={product.salePrice}
          slug={product.slug}
          sizes={product.sizes}
          isComingSoon={product.isComingSoon}
          showWholePhoto={product.group === TOPS_FILTERS.HOODIES}
        />
      ))}
    </div>
  )
}

export default async function AllTopsPage({
  searchParams,
}: {
  searchParams: { type?: string; sort?: string }
}) {
  const filter = parseTopsFilter(searchParams.type)
  const sort = parseTopsSort(searchParams.sort)
  const { products, counts } = await getTopsProducts({ filter, sort })

  // Grouped headings only make sense when both kinds are on screen at once.
  const showGroupHeadings = filter === TOPS_FILTERS.ALL

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-8">
      <header className="mb-8">
        <h1 className="font-sans text-3xl font-bold md:text-4xl">All tops</h1>
        <p className="mt-2 text-sm text-gray-500">
          Every shirt and hoodie in one place.
        </p>
      </header>

      <TopsFilterBar activeFilter={filter} activeSort={sort} counts={counts} />

      {products.length === 0 ? (
        <p className="py-16 text-center text-sm text-gray-500">
          Nothing here yet. Try another filter.
        </p>
      ) : showGroupHeadings ? (
        <div className="flex flex-col gap-16">
          {GROUP_HEADINGS.map(({ group, heading }) => {
            const productsInGroup = products.filter((product) => product.group === group)
            if (productsInGroup.length === 0) return null

            return (
              <section key={group}>
                <h2 className="mb-6 text-xs font-bold uppercase tracking-[0.25em] text-black">
                  {heading}
                  <span className="ml-2 font-normal text-gray-400">
                    {productsInGroup.length}
                  </span>
                </h2>
                <ProductCards products={productsInGroup} />
              </section>
            )
          })}
        </div>
      ) : (
        <ProductCards products={products} />
      )}
    </div>
  )
}

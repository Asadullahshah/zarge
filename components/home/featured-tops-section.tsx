import Link from "next/link"
import ProductCard from "@/components/catalog/product-card"
import { allTopsHref } from "@/lib/products/tops-filters"
import type { TopsProduct } from "@/lib/products/tops-filters"

/**
 * The section directly under the hero: one line about where Zargé came from,
 * then the newest tops.
 *
 * Built to the approved reference. Two parts, read top to bottom:
 *
 *   1. The brand line — a single centred sentence, set in Poppins (the brand
 *      typeface from the font sheet), with the name itself picked out in bold.
 *      It is the first thing anyone reads after the photograph, so it is given
 *      a lot of empty space and nothing to compete with.
 *   2. The collection — a centred, letter-spaced heading with a quiet "View
 *      all" link under it, and a row of product cards beneath that.
 *
 * The cards are the site's own `ProductCard`, the same component the all-tops
 * page uses. That is deliberate: the reference's card is exactly that card's
 * anatomy — photo, name, price with the sale price struck through, a row of
 * size buttons — so rendering a second, home-page-only card would mean fixing
 * every card change in two places. It also means the size buttons here really
 * do add to the cart.
 *
 * A server component. The brand line and the grid are static, and the only
 * interactive part, the size row, brings its own client component with it, so
 * nothing else needs to ship to the browser.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while this
 * section is the one under it — see `components/layout/site-header.tsx`.
 */

/** The heading over the grid. Editorial copy, so it lives here, not in the catalogue. */
const COLLECTION_HEADING = "New in — Embroidered tops"

/**
 * The sentence under the hero.
 *
 * Split so the name can be bold while the rest stays light, the way the
 * reference sets it — one string with markup in it would have to be rendered
 * with `dangerouslySetInnerHTML`.
 */
const BRAND_LINE = {
  name: "Zargé",
  rest: " started with an idea, a love for design, and a belief that clothing can carry meaning.",
}

function BrandLine() {
  return (
    <p className="font-poppins mx-auto max-w-3xl text-center text-[13px] font-light leading-relaxed tracking-wide text-[#1a1a1a] md:text-sm">
      <span className="font-semibold">{BRAND_LINE.name}</span>
      {BRAND_LINE.rest}
    </p>
  )
}

function CollectionHeading() {
  return (
    <div className="text-center">
      <h2 className="font-poppins text-sm font-normal uppercase tracking-[0.3em] text-[#1a1a1a] md:text-base">
        {COLLECTION_HEADING}
      </h2>

      <Link
        href={allTopsHref()}
        // Underlined rather than a pill: in the reference this is the quiet way
        // out of the section, not a call to action competing with the cards.
        className="font-poppins mt-3 inline-block border-b border-black/30 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C]"
      >
        View all
      </Link>
    </div>
  )
}

export function FeaturedTopsSection({ products }: { products: TopsProduct[] }) {
  return (
    <section data-theme="light" className="bg-white py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <BrandLine />

        {/* The reference leaves a deliberate gap here, so the sentence is read
            on its own before the collection starts. */}
        {products.length > 0 && (
          <div className="mt-20 md:mt-28">
            <CollectionHeading />

            {/* Two across on a phone, the full row of four from the desktop up. */}
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 md:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  productId={product.id}
                  image={product.imageUrl}
                  name={product.name}
                  fit="Relaxed Fit"
                  category="Zargé"
                  price={product.price}
                  salePrice={product.salePrice}
                  slug={product.slug}
                  sizes={product.sizes}
                  isComingSoon={product.isComingSoon}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

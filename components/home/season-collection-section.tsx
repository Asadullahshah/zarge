import Link from "next/link"
import ProductCard from "@/components/catalog/product-card"
import {
  SEASON_COLLECTION_HEADING,
  type SeasonCollectionHeading,
} from "@/lib/home/season-collection"
import type { TopsProduct } from "@/lib/products/tops-filters"

/**
 * The season collection row, read straight after the campaign band.
 *
 * Built to the approved reference: a centred, letterspaced heading naming who
 * the row is for and the season it belongs to — "Women — Fall Winter 2026" —
 * a quiet underlined "View all" under it, and a row of four product cards
 * beneath that, with plenty of white around the lot.
 *
 * The cards are the site's own `ProductCard`, the same component the all-tops
 * page and the featured tops grid use. The reference's card is exactly that
 * card's anatomy — photo, name, price, a row of size buttons — so a second,
 * home-page-only card would mean fixing every card change in two places. It
 * also means the size buttons here really do add to the cart.
 *
 * A server component. The heading and the grid are static, and the only
 * interactive part, the size row, brings its own client component with it, so
 * nothing else needs to ship to the browser.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while this
 * section is the one under it — see `components/layout/site-header.tsx`.
 */

function CollectionHeading({ heading }: { heading: SeasonCollectionHeading }) {
  return (
    <div className="text-center">
      {/* An em dash between the two halves, as the reference sets it. The caps
          are CSS rather than typed-out capitals, so the words stay readable
          for a screen reader and for whoever edits them next. */}
      <h2 className="font-poppins text-sm font-normal uppercase tracking-[0.3em] text-[#1a1a1a] md:text-base">
        {heading.audience} — {heading.seasonLabel}
      </h2>

      <Link
        href={heading.viewAllHref}
        // Underlined rather than a pill: in the reference this is the quiet way
        // out of the section, not a call to action competing with the cards.
        className="font-poppins mt-3 inline-block border-b border-black/30 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C]"
      >
        View all
      </Link>
    </div>
  )
}

export function SeasonCollectionSection({
  products,
  heading = SEASON_COLLECTION_HEADING,
}: {
  products: TopsProduct[]
  heading?: SeasonCollectionHeading
}) {
  // A heading with nothing under it reads as a broken page, so an empty
  // catalogue means no section at all and the campaign band runs straight
  // into Our Story.
  if (products.length === 0) return null

  return (
    <section data-theme="light" className="bg-white py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <CollectionHeading heading={heading} />

        {/* Two across on a phone, the full row of four from the desktop up —
            the same grid as the featured tops, so the two rows line up down
            the page. */}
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
    </section>
  )
}

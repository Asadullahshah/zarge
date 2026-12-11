import { Metadata } from "next"
import { HoodieCard } from "@/components/hoodies/hoodie-card"
import { HoodieDropBanner } from "@/components/hoodies/hoodie-drop-banner"
import { HoodieStyleFilter } from "@/components/hoodies/hoodie-style-filter"
import { PreorderOnWhatsappButton } from "@/components/hoodies/preorder-on-whatsapp-button"
import {
  HOODIE_COLLECTIONS,
  HOODIE_PREORDER_NOTE,
  PREORDER_MESSAGE_FOR_DROP,
  countHoodiesByStyle,
  hoodiesOfStyle,
} from "@/lib/hoodies/hoodie-drop"
import { HOODIE_FILTERS, parseHoodieFilter } from "@/lib/hoodies/hoodie-filters"

/**
 * The hoodie drop, all four pieces on one page, in their two collections.
 *
 * The drop is not in the catalogue — it is sold on pre-order, by conversation
 * — so this page asks the database for nothing and reads
 * `lib/hoodies/hoodie-drop.ts` instead. See that file for why.
 *
 * The page is laid out as the two collections, each under its own name and
 * story: Meena, the embroidered pieces, and Khayst, the plain ones. The
 * All / Embroidered / Plain filter decides which collections are shown — All
 * shows both, and either of the other two narrows the page to that one
 * collection and its story alone.
 *
 * `data-theme="dark"` on the banner is how the header knows to paint itself
 * light while that band is the thing under it — see
 * `components/layout/site-header.tsx`.
 */

export const metadata: Metadata = {
  // The root layout appends "| Zargé" through its title template.
  title: "Hoodies",
  description:
    "The Zargé winter hoodie drop — four oversized pieces in 460 GSM fleece, two embroidered and two plain, made to order.",
}

export default function HoodiesPage({
  searchParams,
}: {
  searchParams: { style?: string }
}) {
  const filter = parseHoodieFilter(searchParams.style)
  const counts = countHoodiesByStyle()

  // All shows both collections; a style filter narrows the page to the one
  // collection whose pieces carry that style.
  const collections = HOODIE_COLLECTIONS.filter(
    (collection) => filter === HOODIE_FILTERS.ALL || collection.style === filter
  )

  // With both collections shown, they sit side by side from the medium
  // breakpoint up so the whole drop is on screen without scrolling; a single
  // collection takes the full width and lays its pieces out four across.
  const sideBySide = collections.length > 1

  return (
    <div className="bg-white">
      <div data-theme="dark">
        <HoodieDropBanner />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <HoodieStyleFilter activeFilter={filter} counts={counts} />

        {/* One block per collection: its name and story, then its pieces.
            When both are shown they sit in two columns from the medium
            breakpoint up, and a CSS subgrid holds the two stories and the two
            product rows on the same lines — so a longer story leaves a little
            space beneath itself rather than pushing one column's hoodies below
            the other's. Stacked on a phone, and full-width (four pieces across)
            whenever only one collection is on the page. */}
        <div
          className={
            sideBySide
              ? "mt-12 space-y-16 md:mt-16 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-8 md:space-y-0 md:[grid-template-rows:auto_auto]"
              : "mt-12 md:mt-16"
          }
        >
          {collections.map((collection) => {
            const hoodies = hoodiesOfStyle(collection.style)
            const storyParagraphs = collection.story
              .split(/\n\s*\n/)
              .map((paragraph) => paragraph.trim())
              .filter(Boolean)

            return (
              <section
                key={collection.slug}
                aria-labelledby={`collection-${collection.slug}`}
                className={
                  sideBySide
                    ? "md:row-span-2 md:grid md:[grid-template-rows:subgrid]"
                    : undefined
                }
              >
                <header className="max-w-2xl">
                  <h2
                    id={`collection-${collection.slug}`}
                    className="font-sans text-2xl font-bold text-[#1a1a1a] md:text-3xl"
                  >
                    {collection.name}
                    {/* The name in its own script, at normal letterspacing.
                        `dir` so a right-to-left name and its brackets sit the
                        way its readers write them. */}
                    {" ("}
                    <span dir="rtl" className="font-normal">
                      {collection.nativeName}
                    </span>
                    {")"}
                  </h2>

                  <div className="mt-4 space-y-4">
                    {storyParagraphs.map((paragraph, index) => (
                      <p
                        key={index}
                        className="font-poppins text-[13px] font-light leading-relaxed text-gray-600 md:text-sm"
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </header>

                {/* Two across on a phone throughout. When the two collections
                    sit side by side each has only half the width, so its pieces
                    stay two across; a single full-width collection opens out to
                    four across, the same row the home page uses. */}
                <div
                  className={
                    sideBySide
                      ? "mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-0"
                      : "mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4"
                  }
                >
                  {hoodies.map((hoodie) => (
                    <HoodieCard key={hoodie.slug} hoodie={hoodie} />
                  ))}
                </div>
              </section>
            )
          })}
        </div>

        {/* How to actually buy one, said once at the foot of the page. A
            customer who has scrolled past the pieces without a price on them
            has earned an explanation. */}
        <section className="mx-auto mt-20 max-w-xl border-t border-black/10 pt-12 text-center md:mt-28">
          <h2 className="font-poppins text-xs uppercase tracking-[0.3em] text-[#1a1a1a]">
            How to order
          </h2>
          <p className="font-poppins mx-auto mt-4 max-w-md text-[13px] font-light leading-relaxed text-gray-600">
            {HOODIE_PREORDER_NOTE}
          </p>
          <div className="mx-auto mt-8 max-w-xs">
            {/* No one piece has been chosen on this page, so the message
                speaks for the drop rather than naming a hoodie. */}
            <PreorderOnWhatsappButton message={PREORDER_MESSAGE_FOR_DROP} />
          </div>
        </section>
      </div>
    </div>
  )
}

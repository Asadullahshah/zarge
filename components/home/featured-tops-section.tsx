import Image from "next/image"
import Link from "next/link"
import { HOODIES, HOODIE_DROP_HEADING } from "@/lib/hoodies/hoodie-drop"
import { HOODIES_HREF, hoodieHref } from "@/lib/hoodies/hoodie-filters"

/**
 * The section directly under the hero: one line about where Zargé came from,
 * then the hoodies.
 *
 * Two parts, read top to bottom:
 *
 *   1. The brand line — a single centred sentence, set in Poppins (the brand
 *      typeface from the font sheet), with the name itself picked out in bold.
 *      It is the first thing anyone reads after the photograph, so it is given
 *      a lot of empty space and nothing to compete with.
 *   2. The hoodies — a centred, letter-spaced heading with a quiet "View all"
 *      link under it, and a row of four cards beneath that.
 *
 * ── Why these are not product cards ────────────────────────────────────────
 * This row used to be the four newest tops, read out of the catalogue and
 * rendered with the site's own `ProductCard`. The section is the hoodie drop's
 * now, and the hoodies are not in the catalogue yet: there is no price to
 * print, no size to add to a cart and no product page to link to. So the cards
 * are deliberately not `ProductCard`s — a product card with its price and
 * sizes greyed out promises a purchase the site cannot complete. These cards
 * carry the photograph and the name, and nothing they cannot honour.
 *
 * When the hoodies are published, the honest version of this section is
 * `ProductCard`s again. `getFeaturedTops` in `lib/home/get-featured-tops.ts`
 * still knows how to read them and is kept on disk for that day, though
 * nothing calls it today.
 *
 * A server component, and entirely static: no database query, no client
 * JavaScript, four photographs.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while this
 * section is the one under it — see `components/layout/site-header.tsx`.
 */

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
        {HOODIE_DROP_HEADING}
      </h2>

      <Link
        // The hoodies' own page rather than the all-tops grid: the heading
        // above says hoodies, so landing on a page of shirts would be a small
        // betrayal.
        href={HOODIES_HREF}
        // Underlined rather than a pill: in the reference this is the quiet way
        // out of the section, not a call to action competing with the cards.
        className="font-poppins mt-3 inline-block border-b border-black/30 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C]"
      >
        View all
      </Link>
    </div>
  )
}

export function FeaturedTopsSection() {
  return (
    <section data-theme="light" className="bg-white py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <BrandLine />

        {/* The reference leaves a deliberate gap here, so the sentence is read
            on its own before the collection starts. */}
        <div className="mt-20 md:mt-28">
          <CollectionHeading />

          {/* Two across on a phone, the full row of four from the desktop up. */}
          <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 md:grid-cols-4">
            {HOODIES.map((hoodie) => (
              // Each card leads to that hoodie's own page. Until this drop had
              // pages of its own these were plain figures with nowhere to go,
              // which meant the first thing a visitor saw on the home page was
              // also the one thing they could not click.
              <Link key={hoodie.slug} href={hoodieHref(hoodie.slug)} className="group block">
                {/* 3:4, the shape the shots were taken in, so nothing is
                    cropped away. The tee cards elsewhere on the site are
                    square because catalogue photography is. */}
                <div className="aspect-[3/4] w-full overflow-hidden bg-[#f0f0ed]">
                  <Image
                    // The second in `photos`, the one the embroidery reads
                    // best in — see lib/hoodies/hoodie-drop.ts. The full worn
                    // photograph stays first for the listing cards; this row
                    // is where the embroidery has to be readable at a glance.
                    src={hoodie.photos[1].src}
                    alt={hoodie.photos[1].alt}
                    width={1086}
                    height={1448}
                    // Two columns on a phone, four from `md` up. Telling Next
                    // this is what stops it serving a desktop-width file to a
                    // phone that only has room for half a screen.
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                </div>

                <p className="font-poppins mt-3 text-center text-[11px] font-bold uppercase tracking-[0.14em] text-[#1a1a1a]">
                  {hoodie.name}
                  {/* The name in its own script, at normal letterspacing —
                      see `nativeName` in lib/hoodies/hoodie-drop.ts.
                      `dir="rtl"` so a right-to-left name and its brackets sit
                      the way its readers write them. */}
                  {hoodie.nativeName ? (
                    <>
                      {" ("}
                      <span dir="rtl" className="tracking-normal">
                        {hoodie.nativeName}
                      </span>
                      {")"}
                    </>
                  ) : null}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

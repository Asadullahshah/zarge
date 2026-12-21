import Link from "next/link"
import { HoodieCard } from "@/components/hoodies/hoodie-card"
import type { Hoodie } from "@/lib/hoodies/get-hoodies"
import { HOODIE_DROP_HEADING } from "@/lib/hoodies/hoodie-drop"
import { HOODIES_HREF } from "@/lib/hoodies/hoodie-filters"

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
 * The hoodies are read from the catalogue by the page and passed in. The cards
 * are the `HoodieCard` the hoodies page uses, so a piece looks the same in
 * both. With no hoodie published the row is left out and the brand line stands
 * alone.
 *
 * A server component, with no client JavaScript.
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

export function FeaturedTopsSection({ hoodies }: { hoodies: Hoodie[] }) {
  return (
    <section data-theme="light" className="bg-white py-16 md:py-24">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <BrandLine />

        {/* The reference leaves a deliberate gap here, so the sentence is read
            on its own before the collection starts. */}
        {hoodies.length > 0 && (
          <div className="mt-20 md:mt-28">
            <CollectionHeading />

            {/* Two across on a phone, the full row of four from the desktop up. */}
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-14 md:grid-cols-4">
              {hoodies.map((hoodie) => (
                <HoodieCard key={hoodie.slug} hoodie={hoodie} />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

import { Metadata } from "next"
import { HoodieCard } from "@/components/hoodies/hoodie-card"
import { HoodieDropBanner } from "@/components/hoodies/hoodie-drop-banner"
import { HoodieStyleFilter } from "@/components/hoodies/hoodie-style-filter"
import { PreorderOnWhatsappButton } from "@/components/hoodies/preorder-on-whatsapp-button"
import {
  HOODIE_PREORDER_NOTE,
  PREORDER_MESSAGE_FOR_DROP,
  countHoodiesByStyle,
  hoodiesOfStyle,
} from "@/lib/hoodies/hoodie-drop"
import { parseHoodieFilter } from "@/lib/hoodies/hoodie-filters"

/**
 * The hoodie drop, all four pieces on one page.
 *
 * The drop is not in the catalogue — it is sold on pre-order, by conversation
 * — so this page asks the database for nothing and reads
 * `lib/hoodies/hoodie-drop.ts` instead. See that file for why.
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
  const hoodies = hoodiesOfStyle(filter)
  const counts = countHoodiesByStyle()

  return (
    <div className="bg-white">
      <div data-theme="dark">
        <HoodieDropBanner />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-8 md:py-20">
        <HoodieStyleFilter activeFilter={filter} counts={counts} />

        {/* Two across on a phone, the full row of four from the desktop up —
            the same grid the home page row uses, so the drop looks like
            itself in both places. */}
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:grid-cols-4">
          {hoodies.map((hoodie) => (
            <HoodieCard key={hoodie.slug} hoodie={hoodie} />
          ))}
        </div>

        {/* How to actually buy one, said once at the foot of the grid. A
            customer who has scrolled past four pieces without a price on them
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

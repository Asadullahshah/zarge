import Image from "next/image"

import {
  HOODIE_SIZE_CHART_IMAGE,
  HOODIE_SIZE_CHART_IMAGE_ALT,
} from "@/lib/hoodies/hoodie-drop"

/**
 * The hoodie size chart, as the brand drew it.
 *
 * The chart is a designed piece rather than a data table — the Zargé
 * brushstrokes, the "Find your fit" lockup, the measurements set in the
 * brand's own hand — so it is shown as the artwork it is instead of being
 * redrawn in HTML, which would lose all of that.
 *
 * It is still readable to anyone who cannot see it: `alt` carries every
 * measurement in the picture, so a screen reader hears the three sizes and
 * their numbers rather than "size chart".
 *
 * Square, and sized by the column it sits in. `sizes` tells Next how wide it
 * will actually be drawn — it never exceeds the 28rem of its own container,
 * and on a phone it is the full width of the column — so the browser fetches
 * a few hundred pixels of a 2000px picture rather than all of it.
 */
export function HoodieSizeChart() {
  return (
    <section aria-labelledby="hoodie-size-chart-heading">
      <h2
        id="hoodie-size-chart-heading"
        className="text-[10px] uppercase tracking-[0.2em] text-gray-500"
      >
        Size chart
      </h2>

      <div className="relative mt-4 aspect-square w-full max-w-md overflow-hidden border border-black/10">
        <Image
          src={HOODIE_SIZE_CHART_IMAGE}
          alt={HOODIE_SIZE_CHART_IMAGE_ALT}
          fill
          sizes="(min-width: 1024px) 28rem, 100vw"
          className="object-contain"
        />
      </div>
    </section>
  )
}

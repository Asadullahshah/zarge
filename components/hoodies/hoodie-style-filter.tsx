"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  HOODIE_FILTERS,
  HOODIE_STYLES,
  HOODIE_STYLE_LABELS,
  type HoodieFilter,
} from "@/lib/hoodies/hoodie-filters"

/**
 * All / Embroidered / Plain, across the top of the hoodies grid.
 *
 * Writes to the address rather than to local state, so a filtered view can be
 * refreshed, bookmarked and sent to someone, and the back button steps through
 * the choices a customer made. It is the same bargain the all-tops filter bar
 * strikes, and it is why this is the only client component on the page.
 */

const FILTER_BUTTONS: {
  value: HoodieFilter
  label: string
  countKey: "all" | "embroidered" | "plain"
}[] = [
  // "All" is this bar's own word — it is not a style, so it has no shared
  // label. The other two take theirs from the style vocabulary, which is also
  // what the header menu headings read, so the two can never disagree about
  // what a style is called.
  { value: HOODIE_FILTERS.ALL, label: "All", countKey: "all" },
  {
    value: HOODIE_FILTERS.EMBROIDERED,
    label: HOODIE_STYLE_LABELS[HOODIE_STYLES.EMBROIDERED],
    countKey: "embroidered",
  },
  {
    value: HOODIE_FILTERS.PLAIN,
    label: HOODIE_STYLE_LABELS[HOODIE_STYLES.PLAIN],
    countKey: "plain",
  },
]

export function HoodieStyleFilter({
  activeFilter,
  counts,
}: {
  activeFilter: HoodieFilter
  counts: { all: number; embroidered: number; plain: number }
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const showStyle = (style: HoodieFilter) => {
    const params = new URLSearchParams(searchParams.toString())

    // "All" is the default, so it is the absence of the parameter rather than
    // a value of its own. That keeps the plain address clean.
    if (style === HOODIE_FILTERS.ALL) {
      params.delete("style")
    } else {
      params.set("style", style)
    }

    const query = params.toString()
    // `scroll: false` keeps the customer where they were in the grid.
    router.push(query ? `${pathname}?${query}` : pathname, { scroll: false })
  }

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {FILTER_BUTTONS.map((button) => {
        const isActive = button.value === activeFilter

        return (
          <button
            key={button.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => showStyle(button.value)}
            className={`border px-5 py-2 text-[11px] uppercase tracking-[0.2em] transition-colors ${
              isActive
                ? "border-black bg-black text-white"
                : "border-gray-300 text-gray-700 hover:border-black"
            }`}
          >
            {button.label}
            <span className={`ml-2 ${isActive ? "text-white/60" : "text-gray-400"}`}>
              {counts[button.countKey]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

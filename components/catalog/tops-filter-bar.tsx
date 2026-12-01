"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  TOPS_FILTERS,
  TOPS_SORT_LABELS,
  type TopsFilter,
  type TopsProductCounts,
  type TopsSort,
} from "@/lib/products/tops-filters"

/**
 * The filter buttons and sort control at the top of the all-tops page.
 *
 * Both write to the URL rather than to local state, so a filtered view can be
 * refreshed, bookmarked and shared, and the back button steps through the
 * choices a customer made.
 */

const FILTER_BUTTONS: { value: TopsFilter; label: string; countKey: keyof TopsProductCounts }[] = [
  { value: TOPS_FILTERS.ALL, label: "All", countKey: "all" },
  { value: TOPS_FILTERS.SHIRTS, label: "Shirts", countKey: "shirts" },
  { value: TOPS_FILTERS.HOODIES, label: "Hoodies", countKey: "hoodies" },
]

export function TopsFilterBar({
  activeFilter,
  activeSort,
  counts,
}: {
  activeFilter: TopsFilter
  activeSort: TopsSort
  counts: TopsProductCounts
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  /** Rewrite one query parameter, leaving the rest of the URL alone. */
  const updateQueryParameter = (name: "type" | "sort", value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set(name, value)
    // `scroll: false` keeps the customer where they were in the grid.
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
  }

  return (
    <div className="mb-10 flex flex-col gap-4 border-b border-black/10 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap gap-2">
        {FILTER_BUTTONS.map((button) => {
          const isActive = button.value === activeFilter
          const count = counts[button.countKey]

          return (
            <button
              key={button.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => updateQueryParameter("type", button.value)}
              className={`border px-4 py-2 text-xs uppercase tracking-[0.2em] transition-colors ${
                isActive
                  ? "border-black bg-black text-white"
                  : "border-gray-300 text-gray-700 hover:border-black"
              }`}
            >
              {button.label}
              <span className={`ml-2 ${isActive ? "text-white/60" : "text-gray-400"}`}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      <label className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-500">
        Sort
        <select
          value={activeSort}
          onChange={(event) => updateQueryParameter("sort", event.target.value)}
          className="border border-gray-300 bg-white px-3 py-2 text-xs uppercase tracking-[0.15em] text-gray-700 focus:border-black focus:outline-none"
        >
          {TOPS_SORT_LABELS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}

"use client"

import { useState, type ReactNode } from "react"
import { ChevronUp } from "lucide-react"
import { ListingPriceRange } from "./listing-price-range"
import {
  AVAILABILITY,
  countAvailability,
  countSizes,
  hasActiveFilters,
  priceBounds,
  sizesOfferedIn,
  type Availability,
  type ListingFilters,
  type ListingProduct,
} from "@/lib/products/product-listing-filters"

/**
 * The filter rail down the left of the product listing page.
 *
 * It owns no filter state of its own — the page holds that and passes it down,
 * so the same rail serves the sticky column on a desktop and the sheet that
 * slides up on a phone, and both always agree.
 *
 * The counts beside each checkbox answer "what would I get if I ticked this",
 * which is why they are worked out ignoring the other boxes in the same
 * section. See `countAvailability` and `countSizes`.
 */

function FilterSection({ title, children }: { title: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <section className="border-b border-gray-200 py-5">
      <button
        type="button"
        onClick={() => setIsOpen((wasOpen) => !wasOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between text-[11px] uppercase tracking-[0.2em] text-gray-900"
      >
        {title}
        <ChevronUp
          size={14}
          className={`text-gray-400 transition-transform duration-200 ${
            isOpen ? "" : "rotate-180"
          }`}
        />
      </button>

      {isOpen && <div className="mt-4">{children}</div>}
    </section>
  )
}

function FilterCheckbox({
  label,
  count,
  isChecked,
  onToggle,
}: {
  label: string
  count: number
  isChecked: boolean
  onToggle: () => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-[13px] text-gray-700">
      <input
        type="checkbox"
        checked={isChecked}
        onChange={onToggle}
        className="h-4 w-4 cursor-pointer appearance-none border border-gray-300 bg-white checked:border-black checked:bg-black"
      />
      <span>
        {label} <span className="text-gray-400">({count})</span>
      </span>
    </label>
  )
}

/** Add a value to a list, or take it out again if it is already there. */
function toggleInList<Value>(list: Value[], value: Value): Value[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

export function ListingFilterRail({
  products,
  filters,
  onFiltersChange,
}: {
  /** The whole collection, unfiltered — the counts are measured against it. */
  products: ListingProduct[]
  filters: ListingFilters
  onFiltersChange: (filters: ListingFilters) => void
}) {
  const bounds = priceBounds(products)
  const availabilityCounts = countAvailability(products, filters)
  const sizeCounts = countSizes(products, filters)
  const sizesOffered = sizesOfferedIn(products)
  const canClear = hasActiveFilters(filters, products)

  const toggleAvailability = (value: Availability) =>
    onFiltersChange({ ...filters, availability: toggleInList(filters.availability, value) })

  const toggleSize = (size: string) =>
    onFiltersChange({ ...filters, sizes: toggleInList(filters.sizes, size) })

  return (
    <div className="w-full">
      {canClear && (
        <button
          type="button"
          onClick={() =>
            onFiltersChange({
              availability: [],
              sizes: [],
              minPrice: bounds.min,
              maxPrice: bounds.max,
            })
          }
          className="mb-1 text-[11px] uppercase tracking-[0.2em] text-gray-500 underline underline-offset-4 hover:text-black"
        >
          Clear all
        </button>
      )}

      <FilterSection title="Availability">
        <FilterCheckbox
          label="In stock"
          count={availabilityCounts[AVAILABILITY.IN_STOCK]}
          isChecked={filters.availability.includes(AVAILABILITY.IN_STOCK)}
          onToggle={() => toggleAvailability(AVAILABILITY.IN_STOCK)}
        />
        <FilterCheckbox
          label="Out of stock"
          count={availabilityCounts[AVAILABILITY.OUT_OF_STOCK]}
          isChecked={filters.availability.includes(AVAILABILITY.OUT_OF_STOCK)}
          onToggle={() => toggleAvailability(AVAILABILITY.OUT_OF_STOCK)}
        />
      </FilterSection>

      {/* A collection where everything costs the same has nothing to slide. */}
      {bounds.max > bounds.min && (
        <FilterSection title="Price">
          <ListingPriceRange
            lowerBound={bounds.min}
            upperBound={bounds.max}
            minPrice={filters.minPrice}
            maxPrice={filters.maxPrice}
            onChange={(range) => onFiltersChange({ ...filters, ...range })}
          />
        </FilterSection>
      )}

      {sizesOffered.length > 0 && (
        <FilterSection title="Size">
          {sizesOffered.map((size) => (
            <FilterCheckbox
              key={size}
              label={size}
              count={sizeCounts[size] ?? 0}
              isChecked={filters.sizes.includes(size)}
              onToggle={() => toggleSize(size)}
            />
          ))}
        </FilterSection>
      )}
    </div>
  )
}

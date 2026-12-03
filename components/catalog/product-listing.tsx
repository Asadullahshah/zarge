"use client"

import { useMemo, useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import { ListingFilterRail } from "./listing-filter-rail"
import { ListingFilterSheet } from "./listing-filter-sheet"
import { ListingProductCard } from "./listing-product-card"
import {
  DEFAULT_LISTING_SORT,
  LISTING_SORT_LABELS,
  defaultFilters,
  filterProducts,
  sortProducts,
  type ListingFilters,
  type ListingProduct,
  type ListingSort,
} from "@/lib/products/product-listing-filters"

/**
 * The product listing page: filter rail, sort control and grid.
 *
 * The server hands this component the whole collection once and the filtering,
 * sorting and paging all happen here in the browser. A collection is a few
 * dozen products, so the work is trivial, and it means a tick of a checkbox
 * repaints the grid instantly instead of waiting on the network.
 *
 * The rail is rendered twice — once as a sticky column for desktop, once
 * inside the sheet that the Filter button opens on phones — and both copies
 * read and write the same state, so they can never drift apart.
 */

const PRODUCTS_PER_PAGE = 24

export function ProductListing({ products }: { products: ListingProduct[] }) {
  const [filters, setFilters] = useState<ListingFilters>(() => defaultFilters(products))
  const [sort, setSort] = useState<ListingSort>(DEFAULT_LISTING_SORT)
  const [currentPage, setCurrentPage] = useState(1)
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false)

  const visibleProducts = useMemo(
    () => sortProducts(filterProducts(products, filters), sort),
    [products, filters, sort]
  )

  const totalPages = Math.max(Math.ceil(visibleProducts.length / PRODUCTS_PER_PAGE), 1)
  // Narrowing the grid can leave the customer standing past the last page.
  const safePage = Math.min(currentPage, totalPages)
  const productsOnThisPage = visibleProducts.slice(
    (safePage - 1) * PRODUCTS_PER_PAGE,
    safePage * PRODUCTS_PER_PAGE
  )

  /** Any change to what is being shown sends the customer back to page one. */
  const applyFilters = (updated: ListingFilters) => {
    setFilters(updated)
    setCurrentPage(1)
  }

  const applySort = (updated: ListingSort) => {
    setSort(updated)
    setCurrentPage(1)
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:gap-12">
      {/* Desktop: the rail stays in view while the grid scrolls past it. */}
      <aside className="hidden w-56 shrink-0 lg:block xl:w-64">
        <div className="sticky top-24">
          <ListingFilterRail
            products={products}
            filters={filters}
            onFiltersChange={applyFilters}
          />
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-6 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setIsFilterSheetOpen(true)}
            className="flex items-center gap-2 border border-gray-300 px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] text-gray-700 lg:hidden"
          >
            <SlidersHorizontal size={14} />
            Filter
          </button>

          <p className="hidden text-[12px] text-gray-500 lg:block">
            {visibleProducts.length}{" "}
            {visibleProducts.length === 1 ? "product" : "products"}
          </p>

          <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-gray-500">
            <span className="sr-only sm:not-sr-only">Sort by</span>
            <select
              value={sort}
              onChange={(event) => applySort(event.target.value as ListingSort)}
              className="border border-gray-300 bg-white px-3 py-2.5 text-[12px] tracking-normal text-gray-800 focus:border-black focus:outline-none"
            >
              {LISTING_SORT_LABELS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {productsOnThisPage.length === 0 ? (
          <p className="py-24 text-center text-sm text-gray-500">
            Nothing matches these filters. Try widening them.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 xl:grid-cols-4">
            {productsOnThisPage.map((product) => (
              <ListingProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav
            aria-label="Pagination"
            className="mt-14 flex items-center justify-center gap-2"
          >
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                aria-current={pageNumber === safePage ? "page" : undefined}
                onClick={() => {
                  setCurrentPage(pageNumber)
                  window.scrollTo({ top: 0, behavior: "smooth" })
                }}
                className={`h-9 w-9 text-[12px] transition-colors ${
                  pageNumber === safePage
                    ? "bg-black text-white"
                    : "text-gray-500 hover:text-black"
                }`}
              >
                {pageNumber}
              </button>
            ))}
          </nav>
        )}
      </div>

      {/* Phones: the same rail, in a sheet over the grid. */}
      <ListingFilterSheet
        isOpen={isFilterSheetOpen}
        onClose={() => setIsFilterSheetOpen(false)}
        footerLabel={`Show ${visibleProducts.length} ${
          visibleProducts.length === 1 ? "product" : "products"
        }`}
      >
        <ListingFilterRail
          products={products}
          filters={filters}
          onFiltersChange={applyFilters}
        />
      </ListingFilterSheet>
    </div>
  )
}

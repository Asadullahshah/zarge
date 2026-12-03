/**
 * The filters, sort orders and shapes behind the product listing page.
 *
 * Client-safe: no database code lives here, so the filter rail, the grid and
 * the product card can all import it. The query that fills these shapes is in
 * `lib/products/get-category-listing-products.ts`, which only the server may
 * import.
 *
 * Everything in this file is a pure function over an array of products. The
 * listing page loads a category once and then filters, counts and sorts in the
 * browser, so a customer ticking "In stock" sees the grid change immediately
 * rather than waiting on a round trip.
 */

/** One size on a card, with the stock summed across every colour of that size. */
export type ListingProductSize = {
  /** What the card shows: "S", "M", "L", "XL". */
  shortLabel: string
  /** The size as the database spells it: "Small", "Medium", "Large", "XL". */
  fullLabel: string
  /** The variant a size button adds to the cart, or null when the size is gone. */
  variantId: string | null
  stock: number
}

/** A product as the listing page needs it. */
export type ListingProduct = {
  id: string
  name: string
  slug: string
  price: number
  /** Only set when there is a genuine discount: a lower, non-zero sale price. */
  salePrice?: number
  imageUrl: string
  sizes: ListingProductSize[]
  /** Shown but not buyable — renders as a locked card. */
  isComingSoon: boolean
  /** Newest first is the order the query returns, so this only breaks ties. */
  createdAt: string
}

/** Whether a customer is looking at what they can buy today, or everything. */
export const AVAILABILITY = {
  IN_STOCK: "in-stock",
  OUT_OF_STOCK: "out-of-stock",
} as const

export type Availability = (typeof AVAILABILITY)[keyof typeof AVAILABILITY]

export const LISTING_SORTS = {
  FEATURED: "featured",
  NEWEST: "newest",
  PRICE_LOW_TO_HIGH: "price-low",
  PRICE_HIGH_TO_LOW: "price-high",
  NAME_A_TO_Z: "name-asc",
  NAME_Z_TO_A: "name-desc",
} as const

export type ListingSort = (typeof LISTING_SORTS)[keyof typeof LISTING_SORTS]

export const DEFAULT_LISTING_SORT: ListingSort = LISTING_SORTS.FEATURED

/** Labels for the sort dropdown, in the order they are offered. */
export const LISTING_SORT_LABELS: { value: ListingSort; label: string }[] = [
  { value: LISTING_SORTS.FEATURED, label: "Featured" },
  { value: LISTING_SORTS.NEWEST, label: "Newest" },
  { value: LISTING_SORTS.PRICE_LOW_TO_HIGH, label: "Price: low to high" },
  { value: LISTING_SORTS.PRICE_HIGH_TO_LOW, label: "Price: high to low" },
  { value: LISTING_SORTS.NAME_A_TO_Z, label: "Alphabetically: A–Z" },
  { value: LISTING_SORTS.NAME_Z_TO_A, label: "Alphabetically: Z–A" },
]

/** Everything the rail can narrow the grid by, held as one object of state. */
export type ListingFilters = {
  availability: Availability[]
  sizes: string[]
  minPrice: number
  maxPrice: number
}

/** The price a customer actually pays, which is what sorting by price should use. */
export function payablePrice(product: ListingProduct): number {
  return product.salePrice ?? product.price
}

export function isInStock(product: ListingProduct): boolean {
  if (product.isComingSoon) return false
  return product.sizes.some((size) => size.stock > 0)
}

export function isOnSale(product: ListingProduct): boolean {
  return product.salePrice != null
}

/**
 * The cheapest and dearest payable price in a collection, rounded outwards to
 * whole rupees so the slider's ends are round numbers rather than 4,989.50.
 *
 * An empty collection has no range at all, so both ends come back as zero and
 * the price section hides itself.
 */
export function priceBounds(products: ListingProduct[]): { min: number; max: number } {
  if (products.length === 0) return { min: 0, max: 0 }

  const prices = products.map(payablePrice)
  return {
    min: Math.floor(Math.min(...prices)),
    max: Math.ceil(Math.max(...prices)),
  }
}

/** The filter state a collection starts in: nothing ticked, the full price range. */
export function defaultFilters(products: ListingProduct[]): ListingFilters {
  const bounds = priceBounds(products)
  return {
    availability: [],
    sizes: [],
    minPrice: bounds.min,
    maxPrice: bounds.max,
  }
}

/**
 * Every size offered anywhere in the collection, in S–M–L–XL order.
 *
 * The rail lists sizes the collection actually sells rather than a fixed list,
 * so a collection of accessories does not grow four empty size checkboxes.
 */
const SIZE_DISPLAY_ORDER = ["S", "M", "L", "XL"]

export function sizesOfferedIn(products: ListingProduct[]): string[] {
  const offered = new Set<string>()
  for (const product of products) {
    for (const size of product.sizes) offered.add(size.shortLabel)
  }

  const known = SIZE_DISPLAY_ORDER.filter((size) => offered.has(size))
  const unexpected = [...offered].filter((size) => !SIZE_DISPLAY_ORDER.includes(size)).sort()

  // Anything the shop starts selling later shows up at the end rather than
  // vanishing from the rail.
  return [...known, ...unexpected]
}

function matchesAvailability(product: ListingProduct, wanted: Availability[]): boolean {
  // Nothing ticked, and both ticked, both mean "show me everything".
  if (wanted.length === 0 || wanted.length === 2) return true
  return wanted[0] === AVAILABILITY.IN_STOCK ? isInStock(product) : !isInStock(product)
}

function matchesSizes(product: ListingProduct, wanted: string[]): boolean {
  if (wanted.length === 0) return true
  // Several sizes ticked means "any of these", the way a shopper expects.
  return product.sizes.some((size) => size.stock > 0 && wanted.includes(size.shortLabel))
}

function matchesPrice(product: ListingProduct, minPrice: number, maxPrice: number): boolean {
  const price = payablePrice(product)
  return price >= minPrice && price <= maxPrice
}

export function filterProducts(
  products: ListingProduct[],
  filters: ListingFilters
): ListingProduct[] {
  return products.filter(
    (product) =>
      matchesAvailability(product, filters.availability) &&
      matchesSizes(product, filters.sizes) &&
      matchesPrice(product, filters.minPrice, filters.maxPrice)
  )
}

export function sortProducts(products: ListingProduct[], sort: ListingSort): ListingProduct[] {
  const sorted = [...products]

  switch (sort) {
    case LISTING_SORTS.PRICE_LOW_TO_HIGH:
      return sorted.sort((left, right) => payablePrice(left) - payablePrice(right))
    case LISTING_SORTS.PRICE_HIGH_TO_LOW:
      return sorted.sort((left, right) => payablePrice(right) - payablePrice(left))
    case LISTING_SORTS.NAME_A_TO_Z:
      return sorted.sort((left, right) => left.name.localeCompare(right.name))
    case LISTING_SORTS.NAME_Z_TO_A:
      return sorted.sort((left, right) => right.name.localeCompare(left.name))
    case LISTING_SORTS.NEWEST:
      return sorted.sort(
        (left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt)
      )
    case LISTING_SORTS.FEATURED:
    default:
      // The query already returns the shop's own order, so leave it alone.
      return sorted
  }
}

/**
 * How many products each checkbox in the rail would show.
 *
 * A count is worked out as if that one checkbox were the only thing ticked in
 * its own section, while the other sections stay as the customer set them.
 * That is why "In stock (50)" can sit next to a grid of 12: the number tells a
 * customer what they would get by ticking it, not what is on screen.
 */
export function countAvailability(
  products: ListingProduct[],
  filters: ListingFilters
): Record<Availability, number> {
  const narrowedByOtherSections = products.filter(
    (product) =>
      matchesSizes(product, filters.sizes) &&
      matchesPrice(product, filters.minPrice, filters.maxPrice)
  )

  return {
    [AVAILABILITY.IN_STOCK]: narrowedByOtherSections.filter(isInStock).length,
    [AVAILABILITY.OUT_OF_STOCK]: narrowedByOtherSections.filter(
      (product) => !isInStock(product)
    ).length,
  }
}

export function countSizes(
  products: ListingProduct[],
  filters: ListingFilters
): Record<string, number> {
  const narrowedByOtherSections = products.filter(
    (product) =>
      matchesAvailability(product, filters.availability) &&
      matchesPrice(product, filters.minPrice, filters.maxPrice)
  )

  const counts: Record<string, number> = {}
  for (const size of sizesOfferedIn(products)) {
    counts[size] = narrowedByOtherSections.filter((product) =>
      matchesSizes(product, [size])
    ).length
  }
  return counts
}

/** True when the customer has narrowed anything, which is when "Clear all" matters. */
export function hasActiveFilters(filters: ListingFilters, products: ListingProduct[]): boolean {
  const bounds = priceBounds(products)
  return (
    filters.availability.length > 0 ||
    filters.sizes.length > 0 ||
    filters.minPrice > bounds.min ||
    filters.maxPrice < bounds.max
  )
}

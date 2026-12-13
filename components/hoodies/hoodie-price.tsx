import { formatPrice } from "@/lib/utils"
import type { HoodieStyle } from "@/lib/hoodies/hoodie-filters"
import {
  HOODIE_PREORDER_PRICE,
  HOODIE_REGULAR_PRICES,
  hoodiePreorderLastDay,
  isHoodiePreorderOpen,
} from "@/lib/hoodies/hoodie-pricing"

/**
 * What a hoodie costs, shown under its sizes.
 *
 * While the pre-order is open: the pre-order price, the day it ends, and what
 * this piece costs afterwards. Once it has ended, only the regular price.
 */
export function HoodiePrice({ style }: { style: HoodieStyle }) {
  const regularPrice = formatPrice(HOODIE_REGULAR_PRICES[style])
  const isPreorderOpen = isHoodiePreorderOpen()

  return (
    <div>
      <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
        {isPreorderOpen ? "Pre-order price" : "Price"}
      </p>
      <p className="mt-2 text-2xl font-semibold text-[#1a1a1a]">
        {isPreorderOpen ? formatPrice(HOODIE_PREORDER_PRICE) : regularPrice}
      </p>
      {isPreorderOpen && (
        <p className="mt-2 text-[13px] font-light leading-relaxed text-gray-600">
          Pre-order ends{" "}
          <span className="font-medium text-[#1a1a1a]">{hoodiePreorderLastDay()}</span>.
          After that, the price is {regularPrice}.
        </p>
      )}
    </div>
  )
}

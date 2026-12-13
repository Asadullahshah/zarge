/**
 * What the hoodies cost, during the pre-order and after it.
 *
 * Every price and the deadline are the constants below. The page works out
 * which price applies from the date, so nobody has to edit it on the night the
 * pre-order ends.
 *
 * Client-safe: plain numbers and dates, no database code.
 */

import { HOODIE_STYLES, type HoodieStyle } from "@/lib/hoodies/hoodie-filters"

/** The pre-order price in rupees, the same for embroidered and plain. */
export const HOODIE_PREORDER_PRICE = 8000

/** The price in rupees once the pre-order has ended. */
export const HOODIE_REGULAR_PRICES: Record<HoodieStyle, number> = {
  [HOODIE_STYLES.EMBROIDERED]: 10000,
  [HOODIE_STYLES.PLAIN]: 9000,
}

/** The last moment of the pre-order: the end of Friday 18 December, Pakistan time. */
export const HOODIE_PREORDER_ENDS_AT = new Date("2026-12-18T23:59:59+05:00")

/** Whether a hoodie ordered now still gets the pre-order price. */
export function isHoodiePreorderOpen(now: Date = new Date()): boolean {
  return now.getTime() <= HOODIE_PREORDER_ENDS_AT.getTime()
}

/** The last day of the pre-order as the page prints it: "Friday 18 December". */
export function hoodiePreorderLastDay(): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "Asia/Karachi",
  }).format(HOODIE_PREORDER_ENDS_AT)
}

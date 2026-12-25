/**
 * The cookies that let a customer's browser open their own order.
 *
 * Kept apart from `order-access.ts` because the middleware reads these names,
 * and it runs where Node's crypto is not available.
 */

/** Holds the Stripe checkout a customer has just come back from. */
export const CARD_CHECKOUT_COOKIE = "card_checkout"

export const ORDER_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
}

export const ORDER_KEY_MAX_AGE = 60 * 60 * 24 * 90 // 90 days
export const CARD_CHECKOUT_MAX_AGE = 60 * 60 * 24 // 1 day

/** Order numbers go into cookie names, so anything else in one is refused. */
export function isOrderNumber(value: string): boolean {
  return /^[A-Za-z0-9-]{1,64}$/.test(value)
}

export function orderKeyCookieName(orderNumber: string): string {
  return `order_key_${orderNumber}`
}

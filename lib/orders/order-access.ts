import { createHmac, timingSafeEqual } from "crypto"
import { cookies } from "next/headers"
import {
  isOrderNumber,
  ORDER_COOKIE_OPTIONS,
  ORDER_KEY_MAX_AGE,
  orderKeyCookieName,
} from "@/lib/orders/order-access-cookies"

/**
 * Who may read an order's name, phone and address.
 *
 * An order number is not a secret: it is read out on the phone and reported to
 * advertisers. So it opens nothing by itself. The customer also needs the
 * order's key, a signature only this server can make. Their browser is given it
 * at the checkout, and the links in the shop's messages carry it.
 */

/** The key to an order, or null when the server has no secret to sign with. */
function createOrderKey(orderNumber: string): string | null {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET
  if (!secret) {
    console.error("NEXTAUTH_SECRET is not set, so customers cannot open their orders")
    return null
  }
  return createHmac("sha256", secret).update(`order-access:${orderNumber}`).digest("base64url")
}

/** The link to an order that goes in messages to the customer who placed it. */
export function orderLinkForCustomer(baseUrl: string, orderNumber: string): string {
  const key = createOrderKey(orderNumber)
  // The middleware swaps the key for a cookie before the page is shown.
  return `${baseUrl}/orders/${orderNumber}${key ? `?key=${key}` : ""}`
}

/** Lets the browser that has just placed an order open it again. Route handlers only. */
export function rememberOrderInBrowser(orderNumber: string) {
  const key = createOrderKey(orderNumber)
  if (!key) return
  cookies().set(orderKeyCookieName(orderNumber), key, {
    ...ORDER_COOKIE_OPTIONS,
    maxAge: ORDER_KEY_MAX_AGE,
  })
}

/** Whether the browser asking holds this order's key. */
export function canBrowserOpenOrder(orderNumber: string): boolean {
  if (!isOrderNumber(orderNumber)) return false
  const givenKey = cookies().get(orderKeyCookieName(orderNumber))?.value
  if (!givenKey) return false
  const realKey = createOrderKey(orderNumber)
  if (!realKey) return false

  const given = Buffer.from(givenKey)
  const real = Buffer.from(realKey)
  return given.length === real.length && timingSafeEqual(given, real)
}

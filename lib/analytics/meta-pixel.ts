/**
 * The Meta (Facebook) pixel: the one place that loads it and sends to it.
 *
 * Every helper is safe to call anywhere. On the server, in development, or when
 * an ad blocker has stopped Meta's script, it does nothing and never throws, so
 * tracking can never get in the way of an order.
 *
 * Never pass anything about the customer (name, email, phone, address) to these
 * helpers. Products, prices and order numbers only.
 */

const DEFAULT_PIXEL_ID = "2420657445362074"
const configuredPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()

export const META_PIXEL_ID = configuredPixelId || DEFAULT_PIXEL_ID

/**
 * On in production builds. `next dev` stays quiet so that working on the shop
 * does not add fake visits and orders to the ad account; set
 * NEXT_PUBLIC_META_PIXEL_ID in .env.local to switch it on there too.
 */
export const IS_META_PIXEL_ENABLED =
  process.env.NODE_ENV === "production" || Boolean(configuredPixelId)

/**
 * Counts visitors with JavaScript off. It goes inside <noscript> as plain HTML,
 * not as an <img> element: React preloads any <img> it renders, even one in a
 * <noscript>, and that request would count every other visitor twice.
 */
export const META_PIXEL_NOSCRIPT_HTML = `<img height="1" width="1" style="display:none" alt="" src="https://www.facebook.com/tr?id=${encodeURIComponent(META_PIXEL_ID)}&amp;ev=PageView&amp;noscript=1">`

const PIXEL_SCRIPT_URL = "https://connect.facebook.net/en_US/fbevents.js"

/** The shop's prices, and everything it charges, are in rupees. */
export const STORE_CURRENCY = "PKR"

type StandardEvent = "PageView" | "ViewContent" | "AddToCart" | "InitiateCheckout" | "Purchase"

type EventParameters = Record<string, string | number | string[]>

interface MetaPixelFunction {
  (...args: unknown[]): void
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  push: MetaPixelFunction
  loaded: boolean
  version: string
  disablePushState?: boolean
  allowDuplicatePageViews?: boolean
}

declare global {
  interface Window {
    fbq?: MetaPixelFunction
    _fbq?: MetaPixelFunction
  }
}

let isInitialised = false

/**
 * Meta's own loader snippet, written out: a stand-in `fbq` that queues calls
 * until the real script arrives and sends them.
 */
function loadPixel(): MetaPixelFunction {
  if (!window.fbq) {
    const fbq = ((...args: unknown[]) => {
      if (fbq.callMethod) fbq.callMethod(...args)
      else fbq.queue.push(args)
    }) as MetaPixelFunction
    fbq.queue = []
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = "2.0"
    window.fbq = fbq
    window._fbq = window._fbq ?? fbq

    const script = document.createElement("script")
    script.async = true
    script.src = PIXEL_SCRIPT_URL
    document.head.appendChild(script)
  }

  if (!isInitialised) {
    isInitialised = true
    // Meta's script watches the address bar and sends a PageView of its own on
    // every in-app navigation. PixelTracker sends those, so without this each
    // one would be counted twice.
    window.fbq.disablePushState = true
    // Left alone, the script also drops every PageView after the first, which
    // would lose all in-app navigation.
    window.fbq.allowDuplicatePageViews = true
    // Stops Meta collecting button clicks and page text by itself, which on the
    // checkout would be read from a page full of customer details.
    window.fbq("set", "autoConfig", false, META_PIXEL_ID)
    window.fbq("init", META_PIXEL_ID)
  }

  return window.fbq
}

function track(event: StandardEvent, parameters?: EventParameters, eventId?: string) {
  if (typeof window === "undefined" || !IS_META_PIXEL_ENABLED) return

  try {
    const fbq = loadPixel()
    if (eventId) fbq("track", event, parameters ?? {}, { eventID: eventId })
    else if (parameters) fbq("track", event, parameters)
    else fbq("track", event)
  } catch (error) {
    console.warn(`Meta pixel could not record ${event}:`, error)
  }
}

export interface TrackedProduct {
  /** The product's id in the database, which is also its catalogue content id. */
  id: string
  name: string
  /** What one costs right now, sale price included. */
  value: number
  currency?: string
}

/** Sent by PixelTracker alone. Calling it elsewhere would count a page twice. */
export function trackPageView() {
  track("PageView")
}

export function trackViewContent({ id, name, value, currency = STORE_CURRENCY }: TrackedProduct) {
  track("ViewContent", {
    content_ids: [id],
    content_name: name,
    content_type: "product",
    value,
    currency,
  })
}

/** `value` is the price of one; Meta is sent the price of all of them. */
export function trackAddToCart({
  id,
  name,
  value,
  currency = STORE_CURRENCY,
  quantity = 1,
}: TrackedProduct & { quantity?: number }) {
  track("AddToCart", {
    content_ids: [id],
    content_name: name,
    content_type: "product",
    value: value * quantity,
    currency,
    num_items: quantity,
  })
}

export function trackInitiateCheckout({
  value,
  currency = STORE_CURRENCY,
  numItems,
}: {
  value: number
  currency?: string
  numItems: number
}) {
  track("InitiateCheckout", { value, currency, num_items: numItems })
}

/**
 * The order number doubles as the event id, so that if the server ever reports
 * orders too (Meta's Conversions API), Meta can tell the two are one sale.
 */
export function trackPurchase({
  value,
  currency = STORE_CURRENCY,
  orderId,
  contentIds,
}: {
  value: number
  currency?: string
  orderId: string
  contentIds: string[]
}) {
  track(
    "Purchase",
    { content_ids: contentIds, content_type: "product", value, currency, order_id: orderId },
    orderId
  )
}

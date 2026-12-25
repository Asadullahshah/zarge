"use client"

import { useEffect } from "react"
import { trackPurchase } from "@/lib/analytics/meta-pixel"

/**
 * Remembers in this browser that an order was reported. Returns false if it
 * already had been, so reloading the thank-you page is not a second sale.
 */
function markOrderAsReported(orderNumber: string): boolean {
  const key = `meta-purchase:${orderNumber}`
  try {
    if (localStorage.getItem(key)) return false
    localStorage.setItem(key, "1")
  } catch {
    // Storage is blocked. Better to report the sale than to lose it.
  }
  return true
}

/** Tells Meta about a placed order, from the thank-you page. */
export function TrackPurchase({
  orderNumber,
  total,
  currency,
  productIds,
}: {
  orderNumber: string
  total: number
  currency: string
  productIds: string[]
}) {
  useEffect(() => {
    if (!markOrderAsReported(orderNumber)) return
    trackPurchase({ orderId: orderNumber, value: total, currency, contentIds: productIds })
    // The order is already placed, so nothing about it changes while it is shown.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderNumber])

  return null
}

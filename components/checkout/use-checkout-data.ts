"use client"

import { useCallback, useEffect, useState } from "react"
import { notifyCartUpdated } from "@/context/cart-context"
import type { OrderLine } from "@/components/checkout/order-lines"

export interface CheckoutPaymentSettings {
  stripe: boolean
  cod: boolean
  bank: boolean
  /** Account details the admin typed, shown when bank transfer is chosen. */
  bankDetails: string
}

interface CheckoutRates {
  shippingCost: number
  taxRate: number
  bankTransferDiscountPercent: number
}

interface CartResponse {
  items?: Array<{
    id: string
    productName: string
    size?: string | null
    quantity: number
    total: number
    images: Array<{ url: string }>
  }>
  total?: number
}

async function fetchCart(): Promise<{ lines: OrderLine[]; subtotal: number }> {
  const response = await fetch("/api/cart")
  if (!response.ok) throw new Error("The cart could not be loaded")

  const cart: CartResponse = await response.json()
  return {
    lines: (cart.items ?? []).map((item) => ({
      id: item.id,
      productName: item.productName,
      size: item.size,
      quantity: item.quantity,
      total: item.total,
      imageUrl: item.images?.[0]?.url,
    })),
    subtotal: cart.total ?? 0,
  }
}

/**
 * Everything the checkout has to ask the server for before it can be filled
 * in: the cart, the delivery, tax and bank transfer rates, and which ways to pay the admin
 * panel has switched on.
 *
 * `isLoading` stays true until all three are back, so the page never shows
 * free delivery or a wrong total for a moment and then corrects itself.
 */
export function useCheckoutData() {
  const [lines, setLines] = useState<OrderLine[]>([])
  const [subtotal, setSubtotal] = useState(0)
  const [rates, setRates] = useState<CheckoutRates>({
    shippingCost: 0,
    taxRate: 0,
    bankTransferDiscountPercent: 0,
  })
  const [paymentSettings, setPaymentSettings] = useState<CheckoutPaymentSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [hasFailed, setHasFailed] = useState(false)

  useEffect(() => {
    let isOnPage = true

    const fetchSetting = async (path: string) => {
      const response = await fetch(path, { cache: "no-store" })
      if (!response.ok) throw new Error(`${path} answered ${response.status}`)
      return response.json()
    }

    Promise.all([
      fetchCart(),
      fetchSetting("/api/settings/checkout-rates"),
      fetchSetting("/api/settings/payment-methods"),
    ])
      .then(([cart, loadedRates, loadedPaymentSettings]) => {
        if (!isOnPage) return
        setLines(cart.lines)
        setSubtotal(cart.subtotal)
        setRates(loadedRates)
        setPaymentSettings(loadedPaymentSettings)
      })
      .catch((error) => {
        console.error("Could not load the checkout:", error)
        if (isOnPage) setHasFailed(true)
      })
      .finally(() => {
        if (isOnPage) setIsLoading(false)
      })

    return () => {
      isOnPage = false
    }
  }, [])

  const removeLine = useCallback(async (lineId: string) => {
    try {
      const response = await fetch(`/api/cart?itemId=${lineId}`, { method: "DELETE" })
      if (!response.ok) throw new Error(`The cart answered ${response.status}`)

      const cart = await fetchCart()
      setLines(cart.lines)
      setSubtotal(cart.subtotal)
      notifyCartUpdated()
    } catch (error) {
      console.error("Could not remove the item:", error)
    }
  }, [])

  return { lines, subtotal, rates, paymentSettings, isLoading, hasFailed, removeLine }
}

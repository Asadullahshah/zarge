"use client"

import { useState } from "react"
import { notifyCartUpdated, useCart } from "@/context/cart-context"
import { trackAddToCart } from "@/lib/analytics/meta-pixel"
import type { TopsProductSize } from "@/lib/products/tops-filters"

/**
 * The row of size buttons on a product card.
 *
 * Tapping a size puts that exact variant in the cart and slides the mini-cart
 * open, so a customer can fill a cart from the listing page without opening a
 * single product. Sizes with no stock left are visibly dead and cannot be
 * tapped or focused.
 *
 * Two looks, one behaviour: "boxed" is the bordered row the all-tops page and
 * the home sections use, and "inline" is the quieter centred row of letters
 * that sits under each card on the product listing page.
 */

export type SizeRowAppearance = "boxed" | "inline"

export function SizeQuickAdd({
  productId,
  productName,
  price,
  sizes,
  appearance = "boxed",
  isCentred = appearance === "inline",
}: {
  productId: string
  productName: string
  /** What it sells for now, sale price included. */
  price: number
  sizes: TopsProductSize[]
  appearance?: SizeRowAppearance
  /** Set for a card whose text is centred, so the row lines up under it. */
  isCentred?: boolean
}) {
  const { openCart } = useCart()
  const [sizeBeingAdded, setSizeBeingAdded] = useState<string | null>(null)

  if (sizes.length === 0) return null

  const addSizeToCart = async (size: TopsProductSize) => {
    if (size.stock <= 0 || sizeBeingAdded) return

    setSizeBeingAdded(size.fullLabel)
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId,
          variantId: size.variantId,
          quantity: 1,
          size: size.fullLabel,
          color: null,
        }),
      })

      const result = await response.json()
      if (!response.ok || !result.success) {
        throw new Error(result.error || "The server rejected the request")
      }

      trackAddToCart({ id: productId, name: productName, value: price })
      notifyCartUpdated()
      openCart()
    } catch (error) {
      console.error(`Could not add ${productName} (${size.fullLabel}) to the cart:`, error)
    } finally {
      setSizeBeingAdded(null)
    }
  }

  const isInline = appearance === "inline"

  return (
    <div
      className={`flex flex-wrap pt-2 ${isCentred ? "justify-center" : ""} ${
        isInline ? "gap-3" : "gap-1.5"
      }`}
    >
      {sizes.map((size) => {
        const isSoldOut = size.stock <= 0
        const isAdding = sizeBeingAdded === size.fullLabel

        return (
          <button
            key={size.fullLabel}
            type="button"
            disabled={isSoldOut || Boolean(sizeBeingAdded)}
            onClick={() => addSizeToCart(size)}
            aria-label={
              isSoldOut
                ? `${size.fullLabel} — sold out`
                : `Add ${productName} in ${size.fullLabel} to the cart`
            }
            // Narrow but tall on phones, so all four sizes fit one row while
            // staying a comfortable thumb target.
            className={
              isInline
                ? `px-1 py-1 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                    isSoldOut
                      ? "cursor-not-allowed text-gray-300 line-through"
                      : "text-gray-600 hover:text-black"
                  } ${isAdding ? "text-black" : ""}`
                : `min-w-[34px] border px-1.5 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-colors sm:px-2 sm:py-1 ${
                    isSoldOut
                      ? "cursor-not-allowed border-gray-200 text-gray-300 line-through"
                      : "border-gray-300 text-gray-700 hover:border-black hover:bg-black hover:text-white"
                  } ${isAdding ? "bg-black text-white" : ""}`
            }
          >
            {size.shortLabel}
          </button>
        )
      })}
    </div>
  )
}

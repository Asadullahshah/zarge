"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { notifyCartUpdated, useCart } from "@/context/cart-context"
import { trackAddToCart } from "@/lib/analytics/meta-pixel"
import type { HoodieVariant } from "@/lib/hoodies/get-hoodies"

/** The letters shown on the page, for the sizes as the admin panel spells them. */
const SIZE_LETTERS: Record<string, string> = { Small: "S", Medium: "M", Large: "L" }

/**
 * The sizes of a hoodie and the two ways to buy the chosen one: straight to the
 * checkout, or into the cart to keep shopping.
 *
 * Sizes and stock come from the admin panel. A size with none left is crossed
 * out. The page can be a few minutes old, so /api/cart checks the stock again
 * and its answer is shown here if the size has just sold out.
 */
export function HoodieSizeAndCart({
  productId,
  productName,
  price,
  sizes,
  variants,
}: {
  productId: string
  productName: string
  /** What it sells for now, sale price included. */
  price: number
  sizes: string[]
  variants: HoodieVariant[]
}) {
  const router = useRouter()
  const { openCart } = useCart()
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<"buy" | "add" | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const isInStock = (size: string) =>
    variants.some((variant) => variant.options.size === size && variant.stock > 0)
  const isSoldOut = !sizes.some(isInStock)

  /** Both buttons put the hoodie in the cart. Buying then goes to the checkout. */
  const addToCart = async (action: "buy" | "add") => {
    if (!selectedSize) {
      setErrorMessage("Please select a size.")
      return
    }

    setPendingAction(action)
    setErrorMessage(null)
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ productId, size: selectedSize, quantity: 1 }),
      })
      const result = await response.json()
      if (!result.success) throw new Error(result.error)

      trackAddToCart({ id: productId, name: productName, value: price })
      notifyCartUpdated()

      if (action === "buy") {
        // The buttons stay disabled until the checkout page replaces this one.
        router.push("/checkout")
        return
      }

      openCart()
      setPendingAction(null)
    } catch (error) {
      console.error("Could not add the hoodie to the cart:", error)
      const reason = error instanceof Error ? error.message : ""
      setErrorMessage(reason || "Could not add this to your cart. Please try again.")
      setPendingAction(null)
    }
  }

  return (
    <>
      <div className="mt-8">
        <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Select size</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              disabled={!isInStock(size)}
              aria-pressed={selectedSize === size}
              aria-label={isInStock(size) ? size : `${size}, sold out`}
              onClick={() => {
                setSelectedSize(size)
                setErrorMessage(null)
              }}
              className={`border px-4 py-2 text-[11px] uppercase tracking-[0.15em] transition-colors ${
                !isInStock(size)
                  ? "cursor-not-allowed border-gray-200 text-gray-300 line-through"
                  : selectedSize === size
                    ? "border-[#1a1a1a] bg-[#1a1a1a] text-white"
                    : "border-gray-300 text-[#1a1a1a] hover:border-[#1a1a1a]"
              }`}
            >
              {SIZE_LETTERS[size] ?? size}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 max-w-sm">
        <button
          type="button"
          onClick={() => addToCart("buy")}
          disabled={isSoldOut || pendingAction !== null}
          className="inline-flex w-full items-center justify-center border border-[#1a1a1a] bg-[#1a1a1a] px-8 py-4 text-[11px] uppercase tracking-[0.25em] text-white transition-colors duration-300 hover:border-[#B8960C] hover:bg-[#B8960C] disabled:cursor-not-allowed disabled:border-gray-300 disabled:bg-gray-300"
        >
          {pendingAction === "buy" ? "Please wait…" : "Buy now"}
        </button>
        <button
          type="button"
          onClick={() => addToCart("add")}
          disabled={isSoldOut || pendingAction !== null}
          className="mt-3 inline-flex w-full items-center justify-center border border-[#1a1a1a] px-8 py-4 text-[11px] uppercase tracking-[0.25em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C] disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-300"
        >
          {isSoldOut ? "Sold out" : pendingAction === "add" ? "Adding…" : "Add to cart"}
        </button>
        <p role="alert" className="mt-3 text-[13px] text-red-600 empty:hidden">
          {errorMessage}
        </p>
      </div>
    </>
  )
}

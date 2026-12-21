"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { CheckoutTextField } from "@/components/checkout/checkout-field"

export interface AppliedDiscount {
  code: string
  type: "PERCENTAGE" | "FIXED"
  value: number
}

/** The discount code box in the order summary. */
export function DiscountCodeForm({
  appliedDiscount,
  onDiscountChange,
}: {
  appliedDiscount: AppliedDiscount | null
  onDiscountChange: (discount: AppliedDiscount | null) => void
}) {
  const [typedCode, setTypedCode] = useState("")
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState("")

  const applyCode = async () => {
    const code = typedCode.trim()
    if (!code || isChecking) return

    setIsChecking(true)
    setError("")
    try {
      const response = await fetch("/api/discount-codes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      })
      const result = await response.json()
      if (!response.ok || !result.valid) throw new Error(result.error)

      onDiscountChange({ code: result.code, type: result.type, value: result.value })
      setTypedCode("")
    } catch (err) {
      setError((err instanceof Error && err.message) || "That code could not be applied")
    } finally {
      setIsChecking(false)
    }
  }

  if (appliedDiscount) {
    return (
      <p className="inline-flex items-center gap-2 rounded-md bg-gray-200 px-3 py-2 text-sm font-medium">
        {appliedDiscount.code}
        <button
          type="button"
          onClick={() => onDiscountChange(null)}
          aria-label={`Remove discount code ${appliedDiscount.code}`}
          className="text-gray-500 hover:text-black"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </p>
    )
  }

  return (
    <div className="flex items-start gap-3">
      <div className="flex-1">
        <CheckoutTextField
          label="Discount code"
          value={typedCode}
          error={error}
          onChange={(event) => {
            setTypedCode(event.target.value.toUpperCase())
            setError("")
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              applyCode()
            }
          }}
        />
      </div>
      <button
        type="button"
        onClick={applyCode}
        disabled={!typedCode.trim() || isChecking}
        className="h-[52px] rounded-md border border-gray-300 bg-gray-200 px-5 text-sm font-medium transition-colors enabled:bg-[#1a1a1a] enabled:text-white enabled:hover:bg-black disabled:text-gray-500"
      >
        {isChecking ? "Checking…" : "Apply"}
      </button>
    </div>
  )
}

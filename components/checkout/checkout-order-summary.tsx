"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { DiscountCodeForm, type AppliedDiscount } from "@/components/checkout/discount-code-form"
import { OrderLines, type OrderLine } from "@/components/checkout/order-lines"
import { OrderTotals } from "@/components/checkout/order-totals"
import { formatPrice } from "@/lib/utils"

/**
 * What is being bought, beside the checkout form.
 *
 * On a phone it folds into one bar with the total on it, so the form is the
 * first thing on the screen and the total is never out of reach.
 */
export function CheckoutOrderSummary({
  lines,
  subtotal,
  shipping,
  tax,
  total,
  discountAmount,
  bankTransferDiscount,
  bankTransferDiscountPercent,
  appliedDiscount,
  onDiscountChange,
  onRemoveLine,
}: {
  lines: OrderLine[]
  subtotal: number
  shipping: number
  tax: number
  total: number
  discountAmount: number
  bankTransferDiscount: number
  bankTransferDiscountPercent: number
  appliedDiscount: AppliedDiscount | null
  onDiscountChange: (discount: AppliedDiscount | null) => void
  onRemoveLine: (lineId: string) => void
}) {
  const [isOpenOnPhone, setIsOpenOnPhone] = useState(false)

  return (
    <section aria-label="Order summary">
      <button
        type="button"
        onClick={() => setIsOpenOnPhone(!isOpenOnPhone)}
        aria-expanded={isOpenOnPhone}
        className="flex w-full items-center justify-between py-5 text-sm lg:hidden"
      >
        <span className="flex items-center gap-1.5">
          Order summary
          <ChevronDown
            className={`h-4 w-4 transition-transform ${isOpenOnPhone ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </span>
        <span className="text-lg font-semibold">{formatPrice(total)}</span>
      </button>

      <div className={`space-y-6 pb-6 pt-2 lg:block lg:p-0 ${isOpenOnPhone ? "" : "hidden"}`}>
        <OrderLines lines={lines} onRemoveLine={onRemoveLine} />
        <DiscountCodeForm appliedDiscount={appliedDiscount} onDiscountChange={onDiscountChange} />
        <OrderTotals
          subtotal={subtotal}
          shipping={shipping}
          tax={tax}
          discountCode={appliedDiscount?.code}
          discountAmount={discountAmount}
          bankTransferDiscount={bankTransferDiscount}
          bankTransferDiscountPercent={bankTransferDiscountPercent}
          total={total}
        />
      </div>
    </section>
  )
}

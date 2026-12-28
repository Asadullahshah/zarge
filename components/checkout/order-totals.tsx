import { formatPrice } from "@/lib/utils"

/** Subtotal, delivery, tax and discounts, down to what the customer pays. */
export function OrderTotals({
  subtotal,
  shipping,
  tax,
  discountCode,
  discountAmount,
  bankTransferDiscount,
  bankTransferDiscountPercent,
  total,
}: {
  subtotal: number
  shipping: number
  tax: number
  discountCode?: string | null
  discountAmount: number
  bankTransferDiscount: number
  /** Only known at the checkout. A placed order keeps the amount, not the rate. */
  bankTransferDiscountPercent?: number
  total: number
}) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt>Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Delivery</dt>
        <dd>{shipping > 0 ? formatPrice(shipping) : "Free"}</dd>
      </div>
      {tax > 0 && (
        <div className="flex justify-between">
          <dt>Tax</dt>
          <dd>{formatPrice(tax)}</dd>
        </div>
      )}
      {discountAmount > 0 && (
        <div className="flex justify-between">
          <dt>Discount{discountCode ? ` (${discountCode})` : ""}</dt>
          <dd>−{formatPrice(discountAmount)}</dd>
        </div>
      )}
      {bankTransferDiscount > 0 && (
        <div className="flex justify-between">
          <dt>
            Bank transfer discount
            {bankTransferDiscountPercent ? ` (${bankTransferDiscountPercent}%)` : ""}
          </dt>
          <dd>−{formatPrice(bankTransferDiscount)}</dd>
        </div>
      )}
      <div className="flex items-baseline justify-between pt-2 text-lg font-semibold">
        <dt>Total</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}

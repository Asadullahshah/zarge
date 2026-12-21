import { formatPrice } from "@/lib/utils"

/** Subtotal, delivery, tax and discount, down to what the customer pays. */
export function OrderTotals({
  subtotal,
  shipping,
  tax,
  discountCode,
  discountAmount,
  total,
}: {
  subtotal: number
  shipping: number
  tax: number
  discountCode?: string | null
  discountAmount: number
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
      <div className="flex items-baseline justify-between pt-2 text-lg font-semibold">
        <dt>Total</dt>
        <dd>{formatPrice(total)}</dd>
      </div>
    </dl>
  )
}

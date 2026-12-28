/**
 * What a customer saves by paying with a bank transfer, in whole rupees.
 *
 * The percentage comes off the products only, never the delivery charge, and
 * after any discount code. The checkout page and /api/checkout both call this,
 * so the amount a customer is shown is the amount their order is saved with.
 */
export function getBankTransferDiscount({
  paymentMethod,
  subtotal,
  discountCodeAmount,
  discountPercent,
}: {
  paymentMethod: string
  /** The price of the products, before delivery and tax. */
  subtotal: number
  /** What a discount code has already taken off, or 0. */
  discountCodeAmount: number
  /** Set by the owner in the admin panel. 4 means 4%, and 0 turns it off. */
  discountPercent: number
}): number {
  if (paymentMethod !== "BANK") return 0

  const productPriceLeft = Math.max(0, subtotal - discountCodeAmount)
  return Math.round((productPriceLeft * discountPercent) / 100)
}

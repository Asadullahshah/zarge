import { sql } from "@/lib/db"

export interface CheckoutRates {
  shippingCost: number // flat amount, added on top of subtotal
  taxRate: number // percentage applied to subtotal, e.g. 10 means 10%
  bankTransferDiscountPercent: number // off the products when paying by bank transfer, 0 means none
}

function parseRate(raw: string | undefined): number {
  const n = parseFloat(raw ?? "")
  return Number.isFinite(n) && n > 0 ? n : 0
}

// Reads the admin-configured shipping cost, tax rate and bank transfer discount from the settings table.
// Fails open (all 0) so checkout still works if settings can't be read.
export async function getCheckoutRates(): Promise<CheckoutRates> {
  try {
    const rows = await sql`
      SELECT key, value FROM settings
      WHERE key IN ('shippingRate', 'taxRate', 'bankTransferDiscountPercent')
    `
    const map: Record<string, string> = {}
    for (const r of rows as any[]) map[r.key] = r.value

    return {
      shippingCost: parseRate(map.shippingRate),
      taxRate: parseRate(map.taxRate),
      bankTransferDiscountPercent: Math.min(parseRate(map.bankTransferDiscountPercent), 100),
    }
  } catch {
    return { shippingCost: 0, taxRate: 0, bankTransferDiscountPercent: 0 }
  }
}

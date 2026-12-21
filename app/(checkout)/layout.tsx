import { CheckoutHeader } from "@/components/checkout/checkout-header"

/**
 * The checkout wears almost nothing: the logo, a way back to the cart, and the
 * page. No menu, footer or mini cart, because every other link here is a way
 * to leave without ordering.
 *
 * It is a route group of its own so that the shop's layout, which adds all of
 * those, never applies. The address is still /checkout.
 */
export default function CheckoutLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex flex-1 flex-col bg-white text-[#1a1a1a]">
      <CheckoutHeader />
      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  )
}

import type { Metadata } from "next"
import { Suspense } from "react"
import { CheckoutForm } from "@/components/checkout/checkout-form"

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
}

export default function CheckoutPage() {
  return (
    // The form reads the address bar (?canceled=true, coming back from Stripe),
    // which Next only allows inside a Suspense boundary.
    <Suspense>
      <CheckoutForm />
    </Suspense>
  )
}

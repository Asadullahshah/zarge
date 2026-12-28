"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { AddressFields } from "@/components/checkout/address-fields"
import { CheckoutColumns } from "@/components/checkout/checkout-columns"
import { CheckoutTextField } from "@/components/checkout/checkout-field"
import { CheckoutOrderSummary } from "@/components/checkout/checkout-order-summary"
import type { AppliedDiscount } from "@/components/checkout/discount-code-form"
import { RadioOptionList, type RadioOption } from "@/components/checkout/radio-option-list"
import { useCheckoutData, type CheckoutPaymentSettings } from "@/components/checkout/use-checkout-data"
import { notifyCartUpdated } from "@/context/cart-context"
import { trackInitiateCheckout } from "@/lib/analytics/meta-pixel"
import { getBankTransferDiscount } from "@/lib/checkout/bank-transfer-discount"
import { checkoutSchemaFor, type CheckoutFormValues } from "@/lib/checkout/checkout-schema"
import { formatPrice } from "@/lib/utils"

const EMPTY_ADDRESS = {
  firstName: "",
  lastName: "",
  address: "",
  city: "",
  state: "",
  zipCode: "",
  country: "Pakistan",
}

/** The ways to pay that the admin panel has switched on, most used first. */
function getPaymentOptions(
  settings: CheckoutPaymentSettings | null,
  bankTransferDiscountPercent: number
): RadioOption[] {
  if (!settings) return []

  const options: RadioOption[] = []
  if (settings.cod) {
    options.push({
      value: "COD",
      label: "Cash on Delivery (COD)",
      details: "Pay in cash when your order arrives.",
    })
  }
  if (settings.bank) {
    options.push({
      value: "BANK",
      label:
        bankTransferDiscountPercent > 0
          ? `Bank transfer, save ${bankTransferDiscountPercent}%`
          : "Bank transfer",
      details: (
        <>
          <p>Transfer the total to our account. We will check it with you when we call.</p>
          {settings.bankDetails && (
            <p className="mt-3 whitespace-pre-line border-t border-gray-200 pt-3">
              {settings.bankDetails}
            </p>
          )}
        </>
      ),
    })
  }
  if (settings.stripe) {
    options.push({
      value: "STRIPE",
      label: "Credit or debit card",
      details: "You will be taken to a secure page to enter your card.",
    })
  }
  return options
}

/** /api/checkout rounds the same way, so the two totals agree to the paisa. */
function roundToPaisa(amount: number): number {
  return Math.round(amount * 100) / 100
}

function getDiscountAmount(totalBeforeDiscount: number, discount: AppliedDiscount | null): number {
  if (!discount) return 0
  const amount =
    discount.type === "PERCENTAGE" ? (totalBeforeDiscount * discount.value) / 100 : discount.value
  return roundToPaisa(Math.min(amount, totalBeforeDiscount))
}

/**
 * The checkout: contact, delivery, payment, billing, and one button.
 *
 * The totals here are for the customer to read. /api/checkout works them out
 * again from the database, so nothing on this page can change what is charged.
 */
export function CheckoutForm() {
  const router = useRouter()
  const wasCardPaymentCancelled = Boolean(useSearchParams().get("canceled"))
  const { lines, subtotal, rates, paymentSettings, isLoading, hasFailed, removeLine } =
    useCheckoutData()

  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null)
  const [isPlacingOrder, setIsPlacingOrder] = useState(false)
  const [orderError, setOrderError] = useState(
    wasCardPaymentCancelled ? "Your card payment was cancelled and nothing was charged." : ""
  )

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    // Chosen per submit, because the billing boxes only count when they are open.
    resolver: (values, context, options) =>
      zodResolver(checkoutSchemaFor(values.billingAddressChoice))(values, context, options as any) as any,
    defaultValues: {
      email: "",
      phone: "",
      paymentMethod: "COD",
      shippingAddress: EMPTY_ADDRESS,
      billingAddressChoice: "same",
      billingAddress: EMPTY_ADDRESS,
    },
  })

  const paymentMethod = watch("paymentMethod")
  const billingAddressChoice = watch("billingAddressChoice")
  const paymentOptions = getPaymentOptions(paymentSettings, rates.bankTransferDiscountPercent)
  const firstPaymentMethod = paymentOptions[0]?.value

  // Start on a method that is actually switched on.
  useEffect(() => {
    if (firstPaymentMethod) {
      setValue("paymentMethod", firstPaymentMethod as CheckoutFormValues["paymentMethod"])
    }
  }, [firstPaymentMethod, setValue])

  // Once per visit with something to buy, whichever button led here. Coming back
  // from a cancelled card payment is the same checkout, not a new one.
  const hasTrackedCheckout = useRef(wasCardPaymentCancelled)
  useEffect(() => {
    if (hasTrackedCheckout.current || isLoading || lines.length === 0) return
    hasTrackedCheckout.current = true
    trackInitiateCheckout({
      value: subtotal,
      numItems: lines.reduce((count, line) => count + line.quantity, 0),
    })
  }, [isLoading, lines, subtotal])

  const tax = roundToPaisa((subtotal * rates.taxRate) / 100)
  const totalBeforeDiscount = subtotal + tax + rates.shippingCost
  const discountAmount = getDiscountAmount(totalBeforeDiscount, appliedDiscount)
  const bankTransferDiscount = getBankTransferDiscount({
    paymentMethod,
    subtotal,
    discountCodeAmount: discountAmount,
    discountPercent: rates.bankTransferDiscountPercent,
  })
  const total = totalBeforeDiscount - discountAmount - bankTransferDiscount

  const placeOrder = async (values: CheckoutFormValues) => {
    setIsPlacingOrder(true)
    setOrderError("")

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: values.email,
          phone: values.phone,
          paymentMethod: values.paymentMethod,
          discountCode: appliedDiscount?.code ?? null,
          shippingAddress: values.shippingAddress,
          billingAddress:
            values.billingAddressChoice === "different"
              ? values.billingAddress
              : values.shippingAddress,
        }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error)

      // A card order is finished on Stripe's page; the others are already placed.
      if (values.paymentMethod === "STRIPE") {
        window.location.href = result.url
        return
      }

      notifyCartUpdated()
      router.push(`/checkout/success?order_number=${result.orderNumber}`)
    } catch (error) {
      console.error("Could not place the order:", error)
      setOrderError(
        (error instanceof Error && error.message) || "Something went wrong. Please try again."
      )
      setIsPlacingOrder(false)
    }
  }

  if (isLoading) return <CheckoutMessage heading="Loading your order…" />

  if (hasFailed || paymentOptions.length === 0) {
    return (
      <CheckoutMessage
        heading="The checkout could not be loaded"
        text="Please refresh the page. Your cart is saved."
      />
    )
  }

  if (lines.length === 0) {
    return (
      <CheckoutMessage
        heading="Your cart is empty"
        text="Add something to it and come back here to order."
        showShopLink
      />
    )
  }

  return (
    <CheckoutColumns
      summaryFirstOnPhone
      summary={
        <CheckoutOrderSummary
          lines={lines}
          subtotal={subtotal}
          shipping={rates.shippingCost}
          tax={tax}
          total={total}
          discountAmount={discountAmount}
          bankTransferDiscount={bankTransferDiscount}
          bankTransferDiscountPercent={rates.bankTransferDiscountPercent}
          appliedDiscount={appliedDiscount}
          onDiscountChange={setAppliedDiscount}
          onRemoveLine={removeLine}
        />
      }
      main={
        // noValidate: the messages under each box replace the browser's pop-ups.
        <form
          onSubmit={handleSubmit(placeOrder)}
          noValidate
          aria-label="Checkout"
          className="space-y-9"
        >
          <CheckoutSection heading="Contact">
            <div className="space-y-3">
              <CheckoutTextField
                label="Email"
                type="email"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <CheckoutTextField
                label="Phone"
                type="tel"
                autoComplete="tel"
                error={errors.phone?.message}
                {...register("phone")}
              />
              <p className="text-[13px] text-gray-500">
                We will call this number to confirm your order.
              </p>
            </div>
          </CheckoutSection>

          <CheckoutSection heading="Delivery">
            <AddressFields addressName="shippingAddress" register={register} errors={errors} />
          </CheckoutSection>

          <CheckoutSection heading="Shipping method">
            <div className="flex justify-between rounded-md border border-gray-300 bg-[#f6f6f6] p-4 text-sm">
              <span>Standard delivery</span>
              <span className="font-medium">
                {rates.shippingCost > 0 ? formatPrice(rates.shippingCost) : "Free"}
              </span>
            </div>
          </CheckoutSection>

          <CheckoutSection heading="Payment">
            <RadioOptionList
              legend="Payment method"
              options={paymentOptions}
              selectedValue={paymentMethod}
              field={register("paymentMethod")}
            />
          </CheckoutSection>

          <CheckoutSection heading="Billing address">
            <RadioOptionList
              legend="Billing address"
              options={[
                { value: "same", label: "Same as delivery address" },
                {
                  value: "different",
                  label: "Use a different billing address",
                  details: (
                    <AddressFields addressName="billingAddress" register={register} errors={errors} />
                  ),
                },
              ]}
              selectedValue={billingAddressChoice}
              field={register("billingAddressChoice")}
            />
          </CheckoutSection>

          <div>
            {orderError && (
              <p
                role="alert"
                className="mb-4 rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                {orderError}
              </p>
            )}

            <button
              type="submit"
              disabled={isPlacingOrder}
              className="h-14 w-full rounded-md bg-[#1a1a1a] text-base font-medium text-white transition-colors hover:bg-black disabled:opacity-60"
            >
              {isPlacingOrder
                ? "Placing your order…"
                : paymentMethod === "STRIPE"
                  ? "Continue to card payment"
                  : "Place order"}
            </button>

            <nav className="mt-8 flex flex-wrap gap-x-5 gap-y-2 border-t border-gray-200 pt-4 text-xs text-gray-500">
              <Link href="/exchange-policy" className="underline underline-offset-2 hover:text-black">
                Returns &amp; exchange
              </Link>
              <Link href="/shipping-policy" className="underline underline-offset-2 hover:text-black">
                Shipping
              </Link>
              <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-black">
                Privacy
              </Link>
              <Link href="/terms" className="underline underline-offset-2 hover:text-black">
                Terms
              </Link>
            </nav>
          </div>
        </form>
      }
    />
  )
}

function CheckoutSection({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold">{heading}</h2>
      {children}
    </section>
  )
}

/** Stands in for the whole checkout when there is no order to fill in. */
function CheckoutMessage({
  heading,
  text,
  showShopLink = false,
}: {
  heading: string
  text?: string
  showShopLink?: boolean
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <h1 className="text-xl font-semibold">{heading}</h1>
      {text && <p className="mt-2 text-sm text-gray-500">{text}</p>}
      {showShopLink && (
        <Link
          href="/tops"
          className="mt-6 rounded-md bg-[#1a1a1a] px-6 py-3 text-sm font-medium text-white hover:bg-black"
        >
          Continue shopping
        </Link>
      )}
    </div>
  )
}

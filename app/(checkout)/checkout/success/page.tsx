import type { Metadata } from "next"
import Link from "next/link"
import { cookies } from "next/headers"
import { CheckCircle, Phone } from "lucide-react"
import Stripe from "stripe"
import { TrackPurchase } from "@/components/analytics/track-purchase"
import { CheckoutColumns } from "@/components/checkout/checkout-columns"
import { OrderLines, type OrderLine } from "@/components/checkout/order-lines"
import { OrderTotals } from "@/components/checkout/order-totals"
import { sql } from "@/lib/db"
import { canBrowserOpenOrder } from "@/lib/orders/order-access"
import { CARD_CHECKOUT_COOKIE } from "@/lib/orders/order-access-cookies"

export const metadata: Metadata = {
  title: "Thank you for your order",
  robots: { index: false },
}

const PAYMENT_METHOD_NAMES: Record<string, string> = {
  COD: "Cash on Delivery",
  BANK: "Bank transfer",
  STRIPE: "Credit or debit card",
}

async function getOrderFromStripeSession(sessionId: string) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error("STRIPE_SECRET_KEY not configured")
      return null
    }

    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-02-24.acacia" as any,
    })

    // Fetch the Stripe checkout session to get order number from metadata
    const session = await stripe.checkout.sessions.retrieve(sessionId)
    
    if (session.metadata?.orderNumber) {
      const order = await sql`
        SELECT * FROM orders WHERE order_number = ${session.metadata.orderNumber}
      `
      if (order.length > 0) {
        return order[0]
      }
    }

    // If order not found by order number, try to find by payment intent
    if (session.payment_intent) {
      const order = await sql`
        SELECT * FROM orders WHERE payment_intent_id = ${session.payment_intent as string}
      `
      if (order.length > 0) {
        return order[0]
      }
    }

    return null
  } catch (error: any) {
    console.error("Error fetching order from Stripe session:", error.message)
    return null
  }
}

/**
 * The order this browser has just placed.
 *
 * An order number in the address is only honoured with that order's key, which
 * the checkout gave this browser. A card order is found through the Stripe
 * checkout the customer came back from, which the middleware moved from the
 * address into a cookie.
 */
async function getOrder(orderNumber?: string) {
  if (orderNumber) {
    if (!canBrowserOpenOrder(orderNumber)) return null
    const order = await sql`
      SELECT * FROM orders WHERE order_number = ${orderNumber}
    `
    return order[0] ?? null
  }

  const sessionId = cookies().get(CARD_CHECKOUT_COOKIE)?.value
  if (sessionId) {
    const order = await getOrderFromStripeSession(sessionId)
    if (order) {
      return order
    }
    
    // Fallback: try direct lookup by payment_intent_id (legacy)
    const orderByPaymentIntent = await sql`
      SELECT * FROM orders WHERE payment_intent_id = ${sessionId}
    `
    if (orderByPaymentIntent.length > 0) {
      return orderByPaymentIntent[0]
    }
  }

  return null
}

/** The pieces in the order, in the shape the summary column shows them. */
async function getOrderLines(orderId: string): Promise<(OrderLine & { productId: string })[]> {
  const items = await sql`
    SELECT
      order_items.id,
      order_items.product_id,
      order_items.quantity,
      order_items.price,
      order_items.size,
      products.name AS product_name,
      (
        SELECT url FROM product_images
        WHERE product_id = products.id
        ORDER BY is_primary DESC, "order" ASC
        LIMIT 1
      ) AS image_url
    FROM order_items
    INNER JOIN products ON products.id = order_items.product_id
    WHERE order_items.order_id = ${orderId}
    ORDER BY order_items.created_at
  `

  return items.map((item: any) => ({
    id: item.id,
    productId: item.product_id,
    productName: item.product_name,
    size: item.size,
    quantity: item.quantity,
    total: Number(item.price) * item.quantity,
    imageUrl: item.image_url,
  }))
}

/** The account details the admin panel holds, for a customer who still has to transfer. */
async function getBankDetails(): Promise<string> {
  const rows = await sql`SELECT value FROM settings WHERE key = 'payment_bank_details'`
  return rows[0]?.value ?? ""
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: { order_number?: string }
}) {
  const order = await getOrder(searchParams.order_number)

  // A card order is written down a moment after Stripe sends the customer back,
  // so it may not be there yet.
  // TODO: a sale shown this page is not reported to Meta unless the customer
  // reloads. Reporting it from app/api/webhooks/stripe (Conversions API, with
  // the order number as event_id) would close that gap.
  if (!order) return <OrderStillProcessing />

  const isBankTransfer = order.payment_method === "BANK"
  const [orderLines, bankDetails] = await Promise.all([
    getOrderLines(order.id),
    isBankTransfer ? getBankDetails() : "",
  ])

  const shippingAddress =
    typeof order.shipping_address === "string"
      ? JSON.parse(order.shipping_address)
      : order.shipping_address

  return (
    <CheckoutColumns
      main={
        <div className="space-y-6">
          {order.status !== "CANCELLED" && (
            <TrackPurchase
              orderNumber={order.order_number}
              total={Number(order.total)}
              currency={order.currency || "PKR"}
              productIds={Array.from(new Set(orderLines.map((line) => line.productId)))}
            />
          )}
          <div className="flex items-center gap-4">
            <CheckCircle className="h-12 w-12 flex-shrink-0" strokeWidth={1.25} aria-hidden="true" />
            <div>
              <p className="text-sm text-gray-500">Order {order.order_number}</p>
              <h1 className="text-2xl font-semibold">Thank you, {shippingAddress.firstName}!</h1>
            </div>
          </div>

          <section className="flex gap-4 rounded-md border border-gray-300 p-5">
            <Phone className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
            <div className="text-sm leading-relaxed">
              <h2 className="text-base font-semibold">We will call you to confirm your order</h2>
              <p className="mt-1 text-gray-600">
                We have received your order. Someone from Zargé will call you
                {order.phone ? <> on <span className="font-medium text-black">{order.phone}</span></> : null}{" "}
                to verify the details before we send it. There is nothing you need to do.
              </p>
            </div>
          </section>

          {isBankTransfer && (
            <section className="rounded-md border border-gray-300 p-5 text-sm leading-relaxed">
              <h2 className="text-base font-semibold">Bank transfer details</h2>
              <p className="mt-1 text-gray-600">
                Transfer the total to our account. We will check it with you when we call.
              </p>
              {bankDetails && (
                <p className="mt-3 whitespace-pre-line border-t border-gray-200 pt-3 text-gray-600">
                  {bankDetails}
                </p>
              )}
            </section>
          )}

          <section className="rounded-md border border-gray-300 p-5 text-sm leading-relaxed">
            <h2 className="mb-4 text-base font-semibold">Order details</h2>
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="font-medium">Contact</dt>
                <dd className="mt-1 break-words text-gray-600">
                  {order.email}
                  {order.phone && (
                    <>
                      <br />
                      {order.phone}
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Payment</dt>
                <dd className="mt-1 text-gray-600">
                  {PAYMENT_METHOD_NAMES[order.payment_method] ?? order.payment_method}
                </dd>
              </div>
              <div>
                <dt className="font-medium">Delivery address</dt>
                <dd className="mt-1 text-gray-600">
                  {shippingAddress.firstName} {shippingAddress.lastName}
                  <br />
                  {shippingAddress.address}
                  <br />
                  {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zipCode}
                  <br />
                  {shippingAddress.country}
                </dd>
              </div>
            </dl>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-gray-500">A copy of this order is on its way to your email.</p>
            <Link
              href="/tops"
              className="rounded-md bg-[#1a1a1a] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-black"
            >
              Continue shopping
            </Link>
          </div>
        </div>
      }
      summary={
        <section aria-label="Order summary" className="space-y-6 py-6 lg:py-0">
          <OrderLines lines={orderLines} />
          <OrderTotals
            subtotal={Number(order.subtotal)}
            shipping={Number(order.shipping)}
            tax={Number(order.tax)}
            discountCode={order.discount_code}
            discountAmount={Number(order.discount_amount ?? 0)}
            bankTransferDiscount={Number(order.bank_transfer_discount ?? 0)}
            total={Number(order.total)}
          />
        </section>
      }
    />
  )
}

function OrderStillProcessing() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-5 py-24 text-center">
      <h1 className="text-2xl font-semibold">We are processing your order</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-600">
        Thank you. Your confirmation email will arrive in a few minutes, and we will call you to
        verify the order before we send it. If the email does not arrive, please contact us.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/tops"
          className="rounded-md bg-[#1a1a1a] px-6 py-3 text-sm font-medium text-white hover:bg-black"
        >
          Continue shopping
        </Link>
        <Link
          href="/contact"
          className="rounded-md border border-gray-300 px-6 py-3 text-sm font-medium hover:border-black"
        >
          Contact us
        </Link>
      </div>
    </div>
  )
}

/**
 * Generates static HTML files of the order confirmation email so you can
 * eyeball the design in a browser without sending a real email.
 *
 * Run: npx tsx scripts/preview-order-email.ts
 * Then open the two files it writes under scripts/output/ in your browser.
 */
import fs from "fs"
import path from "path"
import { buildOrderConfirmationHTML, type OrderConfirmationEmailData } from "../lib/email"

const baseData: Omit<OrderConfirmationEmailData, "paymentMethod"> = {
  orderNumber: "ZRG-10293",
  email: "customer@example.com",
  customerName: "Ayesha Khan",
  orderItems: [
    { name: "Classic Fit Shirt - White", quantity: 2, price: 3500, size: "M", color: "White" },
    { name: "Classic Fit Shirt - Black", quantity: 1, price: 3500, size: "L", color: "Black" },
  ],
  subtotal: 10500,
  tax: 0,
  shipping: 250,
  total: 10750,
  currency: "PKR",
  shippingAddress: {
    firstName: "Ayesha",
    lastName: "Khan",
    address: "House 12, Street 4, DHA Phase 5",
    city: "Lahore",
    state: "Punjab",
    zipCode: "54000",
    country: "Pakistan",
  },
  orderDate: "September 23, 2026, 3:45 PM",
}

const outDir = path.join(__dirname, "output")
fs.mkdirSync(outDir, { recursive: true })

const bankHtml = buildOrderConfirmationHTML({ ...baseData, paymentMethod: "BANK" })
fs.writeFileSync(path.join(outDir, "order-confirmation-bank.html"), bankHtml)

const codHtml = buildOrderConfirmationHTML({ ...baseData, paymentMethod: "COD" })
fs.writeFileSync(path.join(outDir, "order-confirmation-cod.html"), codHtml)

const stripeHtml = buildOrderConfirmationHTML({ ...baseData, paymentMethod: "STRIPE" })
fs.writeFileSync(path.join(outDir, "order-confirmation-stripe.html"), stripeHtml)

console.log("Wrote preview files to scripts/output/:")
console.log("  - order-confirmation-bank.html   (2 quick steps)")
console.log("  - order-confirmation-cod.html    (1 quick step)")
console.log("  - order-confirmation-stripe.html (1 quick step)")

import * as z from "zod"
import { normalisePhoneNumber } from "@/lib/checkout/customer-phone"

/**
 * What the checkout asks for, and what counts as an answer.
 *
 * Both the form in the browser and /api/checkout read these rules, so the two
 * cannot disagree about whether an order is complete.
 */

const requiredText = (message: string) => z.string({ required_error: message }).trim().min(1, message)

export const customerEmailSchema = requiredText("Enter an email").email("Enter a valid email")

/** Required, and rewritten to the +92 form: the shop calls it to confirm the order. */
export const customerPhoneSchema = requiredText("Enter a phone number").transform((typedNumber, context) => {
  const phoneNumber = normalisePhoneNumber(typedNumber)
  if (phoneNumber) return phoneNumber

  context.addIssue({
    code: z.ZodIssueCode.custom,
    message: "Enter a valid phone number, for example 0300 1234567",
  })
  return z.NEVER
})

export const addressSchema = z.object({
  firstName: requiredText("Enter a first name"),
  lastName: requiredText("Enter a last name"),
  address: requiredText("Enter an address"),
  city: requiredText("Enter a city"),
  state: requiredText("Select a province"),
  // Many people in Pakistan do not know theirs, and couriers do not need it.
  zipCode: z.string().trim().default(""),
  country: requiredText("Enter a country"),
})

const checkoutWithSameBillingSchema = z.object({
  email: customerEmailSchema,
  phone: customerPhoneSchema,
  paymentMethod: z.enum(["STRIPE", "COD", "BANK"]),
  shippingAddress: addressSchema,
  billingAddressChoice: z.enum(["same", "different"]),
})

const checkoutWithDifferentBillingSchema = checkoutWithSameBillingSchema.extend({
  billingAddress: addressSchema,
})

/** The billing address is only checked when the customer asked to give one. */
export function checkoutSchemaFor(billingAddressChoice: BillingAddressChoice) {
  return billingAddressChoice === "different"
    ? checkoutWithDifferentBillingSchema
    : checkoutWithSameBillingSchema
}

export type CheckoutFormValues = z.infer<typeof checkoutWithDifferentBillingSchema>
export type PaymentMethod = CheckoutFormValues["paymentMethod"]
export type BillingAddressChoice = CheckoutFormValues["billingAddressChoice"]

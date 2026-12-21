import type { FieldErrors, UseFormRegister } from "react-hook-form"
import { CheckoutSelectField, CheckoutTextField } from "@/components/checkout/checkout-field"
import type { CheckoutFormValues } from "@/lib/checkout/checkout-schema"
import { PAKISTAN_PROVINCES } from "@/lib/checkout/pakistan-provinces"

/**
 * The boxes that make up one address.
 *
 * Used twice: always for where the parcel goes, and again for the billing
 * address when a customer says it is a different one.
 */
export function AddressFields({
  addressName,
  register,
  errors,
}: {
  addressName: "shippingAddress" | "billingAddress"
  register: UseFormRegister<CheckoutFormValues>
  errors: FieldErrors<CheckoutFormValues>
}) {
  const addressErrors = errors[addressName]
  // Tells the browser which saved address to offer: "shipping street-address".
  const autofillGroup = addressName === "shippingAddress" ? "shipping" : "billing"

  return (
    <div className="space-y-3">
      {/* The shop only delivers inside Pakistan, so this is shown, not asked. */}
      <CheckoutTextField
        label="Country"
        readOnly
        tabIndex={-1}
        {...register(`${addressName}.country`)}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <CheckoutTextField
          label="First name"
          autoComplete={`${autofillGroup} given-name`}
          error={addressErrors?.firstName?.message}
          {...register(`${addressName}.firstName`)}
        />
        <CheckoutTextField
          label="Last name"
          autoComplete={`${autofillGroup} family-name`}
          error={addressErrors?.lastName?.message}
          {...register(`${addressName}.lastName`)}
        />
      </div>

      <CheckoutTextField
        label="Address (house, street, area)"
        autoComplete={`${autofillGroup} street-address`}
        error={addressErrors?.address?.message}
        {...register(`${addressName}.address`)}
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {/* Typed, not picked from a list: the old list left out every small town,
            and anyone living in one could not order. */}
        <CheckoutTextField
          label="City"
          autoComplete={`${autofillGroup} address-level2`}
          error={addressErrors?.city?.message}
          {...register(`${addressName}.city`)}
        />
        <CheckoutSelectField
          label="Province"
          autoComplete={`${autofillGroup} address-level1`}
          options={PAKISTAN_PROVINCES}
          error={addressErrors?.state?.message}
          {...register(`${addressName}.state`)}
        />
        <CheckoutTextField
          label="Postal code (optional)"
          inputMode="numeric"
          autoComplete={`${autofillGroup} postal-code`}
          error={addressErrors?.zipCode?.message}
          {...register(`${addressName}.zipCode`)}
        />
      </div>
    </div>
  )
}

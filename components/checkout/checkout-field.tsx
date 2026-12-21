import { forwardRef, useId } from "react"
import { ChevronDown } from "lucide-react"

/**
 * The two kinds of box in the checkout: one to type in, one to choose from.
 *
 * The label sits inside the box and shrinks to its top edge once there is an
 * answer, so the form stays compact and a filled box still says what it is.
 */

// 16px on phones: anything smaller and iOS zooms the page when a box is tapped.
const FIELD_CLASS =
  "peer block h-[52px] w-full rounded-md px-3 pb-1.5 pt-[22px] text-base outline-none transition-shadow focus:ring-2 focus:ring-[#1a1a1a] md:text-sm"
const FIELD_ERROR_CLASS = "ring-1 ring-red-600"

const SMALL_LABEL_CLASS =
  "pointer-events-none absolute left-3 top-2 text-[11px] leading-none text-gray-500"

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-[13px] text-red-600">
      {message}
    </p>
  )
}

interface CheckoutTextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export const CheckoutTextField = forwardRef<HTMLInputElement, CheckoutTextFieldProps>(
  function CheckoutTextField({ label, error, ...inputProps }, ref) {
    const id = useId()

    return (
      <div>
        <div className="relative">
          <input
            {...inputProps}
            ref={ref}
            id={id}
            // A single space, so CSS can tell an empty box from a filled one.
            placeholder=" "
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${FIELD_CLASS} ${error ? FIELD_ERROR_CLASS : ""}`}
          />
          <label
            htmlFor={id}
            className={`${SMALL_LABEL_CLASS} transition-all peer-placeholder-shown:top-[19px] peer-placeholder-shown:text-sm peer-placeholder-shown:leading-none peer-focus:top-2 peer-focus:text-[11px]`}
          >
            {label}
          </label>
        </div>
        <FieldError id={`${id}-error`} message={error} />
      </div>
    )
  }
)

interface CheckoutSelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  options: string[]
}

export const CheckoutSelectField = forwardRef<HTMLSelectElement, CheckoutSelectFieldProps>(
  function CheckoutSelectField({ label, error, options, ...selectProps }, ref) {
    const id = useId()

    return (
      <div>
        <div className="relative">
          <select
            {...selectProps}
            ref={ref}
            id={id}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            className={`${FIELD_CLASS} appearance-none pr-9 ${error ? FIELD_ERROR_CLASS : ""}`}
          >
            <option value="" disabled>
              Select
            </option>
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <label htmlFor={id} className={SMALL_LABEL_CLASS}>
            {label}
          </label>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500"
            aria-hidden="true"
          />
        </div>
        <FieldError id={`${id}-error`} message={error} />
      </div>
    )
  }
)

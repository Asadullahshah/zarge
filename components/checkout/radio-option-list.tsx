import type { UseFormRegisterReturn } from "react-hook-form"

export interface RadioOption {
  value: string
  label: string
  /** Opens underneath while this option is the one chosen. */
  details?: React.ReactNode
}

/**
 * A stack of choices in one bordered box, where the chosen one is outlined and
 * opens to show its details. The payment methods and the billing address
 * question are both this.
 */
export function RadioOptionList({
  legend,
  options,
  selectedValue,
  field,
}: {
  /** Read out by screen readers; the visible heading sits above the list. */
  legend: string
  options: RadioOption[]
  selectedValue: string
  field: UseFormRegisterReturn
}) {
  return (
    <fieldset className="overflow-hidden rounded-md border border-gray-300">
      <legend className="sr-only">{legend}</legend>

      {options.map((option, index) => {
        const isSelected = option.value === selectedValue

        return (
          <div key={option.value} className={index > 0 ? "border-t border-gray-300" : ""}>
            <label
              className={`flex cursor-pointer items-center gap-3 px-4 py-4 text-sm ${
                isSelected ? "bg-[#f6f6f6] font-medium" : "hover:bg-gray-50"
              }`}
            >
              <input
                type="radio"
                value={option.value}
                className="h-4 w-4 flex-shrink-0 accent-[#1a1a1a]"
                {...field}
              />
              {option.label}
            </label>

            {isSelected && option.details && (
              <div className="border-t border-gray-300 bg-[#fafafa] p-4 text-sm leading-relaxed text-gray-600">
                {option.details}
              </div>
            )}
          </div>
        )
      })}
    </fieldset>
  )
}

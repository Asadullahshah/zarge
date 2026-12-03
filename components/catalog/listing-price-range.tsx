"use client"

/**
 * The two-handle price slider in the filter rail.
 *
 * Built from two native range inputs stacked on top of each other rather than
 * a slider library: the browser gives us keyboard support, touch handling and
 * accessibility for free, and the only work left is drawing the filled bar
 * between the two handles.
 *
 * The handles cannot cross. Dragging the low handle past the high one parks it
 * on the high one instead, so the range is never inverted and the grid never
 * empties for a reason the customer cannot see.
 */

export function ListingPriceRange({
  lowerBound,
  upperBound,
  minPrice,
  maxPrice,
  onChange,
}: {
  /** The cheapest product in the collection — the left end of the track. */
  lowerBound: number
  /** The dearest product in the collection — the right end of the track. */
  upperBound: number
  minPrice: number
  maxPrice: number
  onChange: (range: { minPrice: number; maxPrice: number }) => void
}) {
  const span = Math.max(upperBound - lowerBound, 1)
  const percentOf = (value: number) => ((value - lowerBound) / span) * 100

  return (
    <div className="pt-1">
      <div className="mb-3 flex items-center justify-between text-[11px] text-gray-500">
        <span>Rs.{minPrice.toLocaleString()}</span>
        <span>Rs.{maxPrice.toLocaleString()}</span>
      </div>

      <div className="relative h-4">
        {/* The track, and the part of it the customer has kept. */}
        <div className="absolute top-1/2 h-[3px] w-full -translate-y-1/2 bg-gray-200" />
        <div
          className="absolute top-1/2 h-[3px] -translate-y-1/2 bg-black"
          style={{
            left: `${percentOf(minPrice)}%`,
            width: `${percentOf(maxPrice) - percentOf(minPrice)}%`,
          }}
        />

        <input
          type="range"
          aria-label="Minimum price"
          min={lowerBound}
          max={upperBound}
          value={minPrice}
          onChange={(event) =>
            onChange({
              minPrice: Math.min(Number(event.target.value), maxPrice),
              maxPrice,
            })
          }
          className="pointer-events-none absolute inset-0 h-4 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-black [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-black"
        />

        <input
          type="range"
          aria-label="Maximum price"
          min={lowerBound}
          max={upperBound}
          value={maxPrice}
          onChange={(event) =>
            onChange({
              minPrice,
              maxPrice: Math.max(Number(event.target.value), minPrice),
            })
          }
          className="pointer-events-none absolute inset-0 h-4 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-black [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-black"
        />
      </div>
    </div>
  )
}

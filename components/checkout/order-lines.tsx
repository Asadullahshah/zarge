import Image from "next/image"
import { formatPrice } from "@/lib/utils"

export interface OrderLine {
  id: string
  productName: string
  size?: string | null
  quantity: number
  total: number
  imageUrl?: string | null
}

/**
 * The pieces in an order: photograph with the quantity on its corner, name,
 * size and price. The checkout shows what is about to be ordered with it, and
 * the thank-you page what was.
 */
export function OrderLines({
  lines,
  onRemoveLine,
}: {
  lines: OrderLine[]
  /** Leave out where the order is already placed and cannot be changed. */
  onRemoveLine?: (lineId: string) => void
}) {
  return (
    <ul className="space-y-4">
      {lines.map((line) => (
        <li key={line.id} className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="relative h-16 w-16 overflow-hidden rounded-md border border-gray-300 bg-white">
              {line.imageUrl && (
                <Image
                  src={line.imageUrl}
                  alt={line.productName}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              )}
            </div>
            <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#1a1a1a] px-1.5 text-xs font-medium text-white">
              <span className="sr-only">Quantity: </span>
              {line.quantity}
            </span>
          </div>

          <div className="min-w-0 flex-1 text-sm">
            <p className="font-medium">{line.productName}</p>
            {line.size && <p className="mt-0.5 text-gray-500">{line.size}</p>}
            {onRemoveLine && (
              <button
                type="button"
                onClick={() => onRemoveLine(line.id)}
                aria-label={`Remove ${line.productName} from your order`}
                className="mt-0.5 text-xs text-gray-500 underline underline-offset-2 transition-colors hover:text-black"
              >
                Remove
              </button>
            )}
          </div>

          <p className="text-sm">{formatPrice(line.total)}</p>
        </li>
      ))}
    </ul>
  )
}

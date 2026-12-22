import Image from "next/image"
import Link from "next/link"
import { ShoppingCart } from "lucide-react"

/**
 * The strip across the top of the checkout: the logo, and the way back to the
 * cart. Laid out on the same two columns as the page under it (see
 * `CheckoutColumns`), so the logo stands over the form and the cart over the
 * end of the order summary.
 */
export function CheckoutHeader() {
  return (
    <header className="border-b border-gray-200">
      <div className="grid h-20 grid-cols-[1fr_auto] items-center lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="flex px-5 lg:justify-end lg:px-10">
          <div className="w-full max-w-[580px]">
            <Link href="/" className="inline-block transition-opacity hover:opacity-80">
              <Image
                src="/img/Zarge.png"
                alt="Zargé"
                width={168}
                height={48}
                className="h-auto w-[130px] object-contain brightness-0"
                priority
              />
            </Link>
          </div>
        </div>

        <div className="flex w-full justify-end px-5 lg:max-w-[460px] lg:px-10">
          <Link
            href="/cart"
            aria-label="Back to cart"
            className="-mr-2 p-2 transition-opacity hover:opacity-60"
          >
            {/* The same icon as `CartButton` in the main header. */}
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  )
}

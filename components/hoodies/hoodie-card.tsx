import Image from "next/image"
import Link from "next/link"
import { hoodieHref } from "@/lib/hoodies/hoodie-filters"
import { cardPhotoOf, type Hoodie } from "@/lib/hoodies/hoodie-drop"

/**
 * One hoodie in a grid: the photograph, the name, and what it is.
 *
 * Deliberately not the site's `ProductCard`. That card carries a price and a
 * row of size buttons that add straight to the cart, and this drop has neither
 * — it is sold on pre-order, by conversation. A product card with its price
 * and sizes greyed out would promise a purchase the site cannot complete, so
 * this card carries only what it can honour: a photograph, a name and the word
 * pre-order.
 *
 * A server component. No state, no client JavaScript.
 */
export function HoodieCard({ hoodie }: { hoodie: Hoodie }) {
  return (
    <Link href={hoodieHref(hoodie.slug)} className="group block">
      {/* 3:4, the shape the shots were taken in, so nothing is cropped away.
          The tee cards elsewhere on the site are square because catalogue
          photography is. */}
      <div className="aspect-[3/4] w-full overflow-hidden bg-[#f0f0ed]">
        <Image
          // Usually the first photograph, unless one is marked `showOnCards`
          // in lib/hoodies/hoodie-drop.ts. The home row reads the same one,
          // so a piece looks the same in both lists.
          src={cardPhotoOf(hoodie).src}
          alt={cardPhotoOf(hoodie).alt}
          width={1086}
          height={1448}
          // Two columns on a phone, four from `md` up. Telling Next this is
          // what stops it serving a desktop-width file to a phone that only
          // has room for half a screen.
          sizes="(max-width: 768px) 50vw, 25vw"
          className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-3 text-center">
        <p className="font-poppins text-[11px] font-bold uppercase tracking-[0.14em] text-[#1a1a1a]">
          {hoodie.name}
          {/* The name in its own script, at normal letterspacing — see
              `nativeName` in lib/hoodies/hoodie-drop.ts. `dir="rtl"` so a
              right-to-left name and its brackets sit the way its readers
              write them. */}
          {hoodie.nativeName ? (
            <>
              {" ("}
              <span dir="rtl" className="tracking-normal">
                {hoodie.nativeName}
              </span>
              {")"}
            </>
          ) : null}
        </p>

        {/* The price's place in the layout, holding the only thing this drop
            can honestly say instead. */}
        <p className="font-poppins mt-1 text-[10px] uppercase tracking-[0.2em] text-[#B8960C]">
          Pre-order
        </p>
      </div>
    </Link>
  )
}

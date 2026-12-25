import Image from "next/image"
import Link from "next/link"
import { SizeQuickAdd } from "@/components/catalog/size-quick-add"
import { hoodieHref } from "@/lib/hoodies/hoodie-filters"
import type { Hoodie } from "@/lib/hoodies/get-hoodies"
import { formatPrice } from "@/lib/utils"

/**
 * One hoodie in a grid: the photograph, the name, the price, and a button for
 * each size that adds it straight to the cart. The home page row and the
 * hoodies page both use it, so a piece looks the same in either.
 *
 * Deliberately not the site's `ProductCard`, which is square: these were shot
 * portrait, and the collection pages set the name in its own script too.
 *
 * The link wraps the photograph and the text only, never the size buttons: a
 * button inside a link would open the hoodie's page instead of adding to the
 * cart.
 */
export function HoodieCard({ hoodie }: { hoodie: Hoodie }) {
  return (
    <div>
      <Link href={hoodieHref(hoodie.slug)} className="group block">
        {/* 3:4, the shape the shots were taken in, so nothing is cropped away.
            The tee cards elsewhere on the site are square because catalogue
            photography is. */}
        <div className="aspect-[3/4] w-full overflow-hidden bg-[#f0f0ed]">
          {hoodie.cardPhoto && (
            <Image
              // The photograph marked Primary in the admin panel. It should be
              // one that shows the whole hoodie, hem included.
              src={hoodie.cardPhoto.src}
              alt={hoodie.cardPhoto.alt}
              width={1086}
              height={1448}
              // Two columns on a phone, four from `md` up. Telling Next this is
              // what stops it serving a desktop-width file to a phone that only
              // has room for half a screen.
              sizes="(max-width: 768px) 50vw, 25vw"
              className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
            />
          )}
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

          <p className="font-poppins mt-1.5 text-[13px] font-medium text-[#1a1a1a]">
            {hoodie.salePrice ? (
              <>
                <span className="mr-2 font-normal text-gray-400 line-through">
                  {formatPrice(hoodie.price)}
                </span>
                {formatPrice(hoodie.salePrice)}
              </>
            ) : (
              formatPrice(hoodie.price)
            )}
          </p>

          {hoodie.stock > 0 ? (
            <p className="font-poppins mt-1.5 text-[10px] uppercase tracking-[0.2em] text-[#B8960C]">
              Order now
            </p>
          ) : (
            <p className="font-poppins mt-1.5 text-[10px] uppercase tracking-[0.2em] text-gray-400">
              Sold out
            </p>
          )}
        </div>
      </Link>

      <SizeQuickAdd
        productId={hoodie.id}
        productName={hoodie.name}
        price={hoodie.salePrice ?? hoodie.price}
        sizes={hoodie.sizeButtons}
        isCentred
      />
    </div>
  )
}

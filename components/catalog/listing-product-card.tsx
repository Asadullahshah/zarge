"use client"

import Image from "next/image"
import Link from "next/link"
import { SizeQuickAdd } from "./size-quick-add"
import { isOnSale, type ListingProduct } from "@/lib/products/product-listing-filters"

/**
 * One card in the product listing grid.
 *
 * It is deliberately its own component rather than a variant of
 * `product-card.tsx`: the listing card centres its text, carries a "Sale" tab
 * on the corner of the photo, shows every size the product is made in rather
 * than only the sizes left, and drops the fit-and-brand line that the home page
 * cards use. Bending one component into both shapes would have meant a handful
 * of appearance flags and a card nobody could read.
 *
 * The link wraps the photo and the text only, never the size buttons. A button
 * inside a link would navigate to the product page instead of adding to the
 * cart.
 */

export function ListingProductCard({ product }: { product: ListingProduct }) {
  const onSale = isOnSale(product)

  const photo = (
    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#f0f0ed]">
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className={`object-cover object-center transition-transform duration-500 ${
            product.isComingSoon ? "opacity-40 grayscale" : "group-hover:scale-105"
          }`}
        />
      ) : null}

      {onSale && !product.isComingSoon && (
        <span className="absolute left-0 top-0 bg-black px-2.5 py-1 text-[10px] font-medium tracking-wide text-white">
          Sale
        </span>
      )}
    </div>
  )

  const details = (
    <div className="mt-3 space-y-1 text-center">
      <p
        className={`text-[11px] uppercase tracking-[0.12em] ${
          product.isComingSoon ? "text-gray-400" : "text-gray-900"
        }`}
      >
        {product.name}
      </p>

      {product.isComingSoon ? (
        <p className="text-[11px] uppercase tracking-[0.2em] text-gray-400">Coming soon</p>
      ) : onSale ? (
        <p className="flex items-center justify-center gap-2 text-[12px]">
          <span className="text-gray-400 line-through">
            Rs.{product.price.toLocaleString()}
          </span>
          <span className="text-gray-900">Rs.{product.salePrice!.toLocaleString()}</span>
        </p>
      ) : (
        <p className="text-[12px] text-gray-900">Rs.{product.price.toLocaleString()}</p>
      )}
    </div>
  )

  // An unreleased product is inert on purpose: no link, no buttons, and
  // `aria-disabled` so screen readers announce it rather than offering it.
  if (product.isComingSoon) {
    return (
      <div className="flex w-full cursor-default flex-col" aria-disabled="true">
        {photo}
        {details}
      </div>
    )
  }

  return (
    <div className="group flex w-full flex-col">
      <Link href={`/product/${product.slug}`} className="flex cursor-pointer flex-col">
        {photo}
        {details}
      </Link>

      {product.sizes.length > 0 && (
        <SizeQuickAdd
          productId={product.id}
          productName={product.name}
          price={onSale ? product.salePrice! : product.price}
          sizes={product.sizes}
          appearance="inline"
        />
      )}
    </div>
  )
}

"use client"

import React from 'react'
import Image from "next/image"
import Link from "next/link"
import { getColorHex } from "@/lib/color-utils"
import { SizeQuickAdd } from "./size-quick-add"
import type { TopsProductSize } from "@/lib/products/tops-filters"

/**
 * A product card in a listing grid.
 *
 * Two optional extras sit on top of the plain card:
 *
 * - pass `sizes` (with `productId`) and the card grows a row of size buttons
 *   that add straight to the cart;
 * - pass `isComingSoon` and the card locks — the photo stays so customers know
 *   the piece is coming, but there is no link, no sizes, and nothing for the
 *   keyboard to land on.
 *
 * Note the structure: the link wraps the photo and the text only, never the
 * size buttons. A button inside a link would navigate to the product page
 * instead of adding to the cart.
 */

type ProductCardV2Props = {
  image: string
  name: string
  fit: string
  category: string
  price: number
  salePrice?: number
  colors?: string[]
  colorSwatches?: Record<string, string>
  slug: string
  /** Required for the size buttons to know what to add. */
  productId?: string
  /** Omit for a plain card with no size row. */
  sizes?: TopsProductSize[]
  /** Renders the locked, unbuyable version of the card. */
  isComingSoon?: boolean
}

export default function ProductCard({
  image,
  name,
  fit,
  category,
  price,
  salePrice,
  colors = [],
  colorSwatches,
  slug,
  productId,
  sizes = [],
  isComingSoon = false,
}: ProductCardV2Props) {
  const hasSale = salePrice != null && salePrice > 0 && salePrice < price
  const showSizes = !isComingSoon && sizes.length > 0 && Boolean(productId)

  const photo = (
    <div className="aspect-square overflow-hidden bg-[#f0f0ed] w-full">
      <Image
        src={image}
        width={500}
        height={500}
        alt={name}
        className={`w-full h-full object-cover object-center transition-transform duration-500 ${
          isComingSoon ? "opacity-40 grayscale" : "group-hover:scale-105"
        }`}
      />
    </div>
  )

  const details = (
    <div className="mt-2.5 space-y-0.5">
      <p
        className={`text-[11px] uppercase font-bold tracking-widest leading-tight ${
          isComingSoon ? "text-gray-400" : "text-gray-900"
        }`}
      >
        {name}
      </p>

      <p className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">
        {fit} | {category}
      </p>

      {isComingSoon ? (
        <p className="pt-0.5 text-[11px] uppercase tracking-[0.2em] text-gray-400">Coming soon</p>
      ) : hasSale ? (
        <p className="pt-0.5 flex items-center gap-2">
          <span className="text-[11px] text-gray-400 line-through">
            PKR {price.toLocaleString()}
          </span>
          <span className="text-[12px] font-bold text-red-600">
            PKR {salePrice!.toLocaleString()}
          </span>
        </p>
      ) : (
        <p className="text-[12px] font-bold text-gray-900 pt-0.5">
          PKR {price.toLocaleString()}
        </p>
      )}

      {!isComingSoon && colors.length > 0 && (
        <div className="flex gap-1 pt-1">
          {colors.map((color, index) => (
            <span
              key={index}
              style={{ backgroundColor: getColorHex(color, colorSwatches) }}
              title={color}
              className="w-3 h-3 inline-block border border-gray-300"
            />
          ))}
        </div>
      )}
    </div>
  )

  // An unreleased product is deliberately inert: no link, no buttons, and
  // `aria-disabled` so screen readers announce it rather than offering it.
  if (isComingSoon) {
    return (
      <div className="flex flex-col w-full cursor-default" aria-disabled="true">
        {photo}
        {details}
      </div>
    )
  }

  return (
    <div className="flex flex-col group w-full">
      <Link href={`/product/${slug}`} className="flex flex-col cursor-pointer">
        {photo}
        {details}
      </Link>

      {showSizes && (
        <SizeQuickAdd productId={productId!} productName={name} sizes={sizes} />
      )}
    </div>
  )
}

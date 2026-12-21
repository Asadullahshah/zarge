"use client"

import ProductCard from "./product-card"
import { getGridColumnsClass } from "./grid-columns"

interface ProductGridProps {
  products: Array<{
    id: string
    name: string
    slug: string
    price: number
    salePrice?: number
    images?: Array<{ url: string; isPrimary?: boolean; color?: string }>
    shortDesc?: string
    stock?: number
    /** How it is cut, e.g. "Oversized Fit". */
    fit_label?: string
    /** See `ProductCard`: set for the hoodies. */
    showWholePhoto?: boolean
  }>
  columns?: number
}

export function ProductGrid({ products, columns = 4 }: ProductGridProps) {
  return (
    <div className={getGridColumnsClass(columns)}>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          image={product.images?.find(img => img.isPrimary)?.url ?? product.images?.[0]?.url ?? ""}
          name={product.name}
          fit={product.fit_label || "Relaxed Fit"}
          category="Zargé"
          price={product.price}
          salePrice={product.salePrice}
          slug={product.slug}
          showWholePhoto={product.showWholePhoto}
        />
      ))}
    </div>
  )
}
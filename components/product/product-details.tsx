"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { formatPrice } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Package, Ruler, Info, MapPin, Scissors, Plus, Minus, Heart, X } from "lucide-react"
import { safeFetch, formatErrorMessage } from "@/lib/error-handler"
import { useCart, notifyCartUpdated } from "@/context/cart-context"
import { trackAddToCart } from "@/lib/analytics/meta-pixel"
import { createPortal } from "react-dom"
import Image from "next/image";

interface ProductDetailsProps {
  product: {
    id: string
    slug: string
    name: string
    short_desc?: string
    description?: string
    price: number
    sale_price?: number
    stock: number
    sku?: string
    piece_count?: string
    fabric_type?: string
    fabric_material?: string
    care_instructions?: string
    available_sizes?: string[]
    measurements?: Record<string, string>
    country_of_origin?: string
    weight?: number
    tags?: string[]
  }
  sizeChartImage?: string | null
  variants?: Array<{
    id: string
    options: {
      size?: string
      color?: string
      [key: string]: any
    }
    stock: number
  }>
}

/**
 * The most that can be left before the page starts saying how many.
 *
 * Above this, a count tells a customer nothing they can act on — whether
 * fourteen or forty are left, the answer to "can I buy this" is the same, and
 * printing the number only tells them how slowly the piece is selling. At or
 * below it the number is worth saying, because it is the difference between
 * buying now and coming back to find the piece gone.
 */
const LOW_STOCK_THRESHOLD = 5

/** The stock line that sits under the price. */
function describeStock(stock: number): string {
  if (stock <= 0) return "Out of Stock"

  // Plenty left, so the number would be noise — see LOW_STOCK_THRESHOLD.
  if (stock > LOW_STOCK_THRESHOLD) return "In Stock"

  return `In Stock (${stock} available)`
}

export function ProductDetails({ product, sizeChartImage, variants = [] }: ProductDetailsProps) {
  const router = useRouter()
  const { openCart } = useCart()
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(false)
  const [currentStock, setCurrentStock] = useState(product.stock)
  const [error, setError] = useState<string | null>(null)
  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])


  const needsSize = Boolean(product.available_sizes?.length) && !selectedSize

  /** Whether any of this size is left, whatever variants the stock is split across. */
  const isSizeAvailable = (size: string): boolean => {
    if (variants.length === 0) return product.stock > 0

    return variants.some((variant) => {
      const variantSize = variant.options?.size
      return (
        Boolean(variantSize) &&
        String(variantSize).trim().toLowerCase() === size.trim().toLowerCase() &&
        variant.stock > 0
      )
    })
  }

  // The page is served from a stored copy, so the count for a size is asked for
  // fresh when that size is picked.
  useEffect(() => {
    const fetchSizeStock = async () => {
      if (!selectedSize) {
        setCurrentStock(product.stock)
        return
      }

      try {
        const params = new URLSearchParams({ size: selectedSize })
        const response = await fetch(`/api/products/${product.slug}/variant-stock?${params}`)
        if (response.ok) {
          const data = await response.json()
          setCurrentStock(data.stock || 0)
        }
      } catch (err) {
        console.error("Error fetching size stock:", err)
        // Fallback to product stock on error
        setCurrentStock(product.stock)
      }
    }

    fetchSizeStock()
  }, [selectedSize, product.slug, product.stock])

  const showErrorBriefly = (message: string) => {
    setError(message)
    setTimeout(() => setError(null), 5000)
  }

  /** Puts the chosen size and quantity in the cart. Throws if the shop refuses. */
  const addSelectionToCart = async () => {
    const response = await safeFetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // Important for cookies
      body: JSON.stringify({ productId: product.id, quantity, size: selectedSize }),
    })

    const data = await response.json()
    if (!data.success) throw new Error(data.error || "Failed to add to cart")

    trackAddToCart({
      id: product.id,
      name: product.name,
      value: product.sale_price || product.price,
      quantity,
    })
  }

  const handleAddToCart = async () => {
    if (currentStock === 0 || loading || added || needsSize) return

    setLoading(true)
    setError(null)
    try {
      await addSelectionToCart()
      setCurrentStock((stock) => Math.max(0, stock - quantity))
      setAdded(true)
      notifyCartUpdated()
      openCart()

      // Reset after 2 seconds
      setTimeout(() => {
        setAdded(false)
        // Refresh to get updated stock from server
        router.refresh()
      }, 2000)
    } catch (err) {
      console.error("Error adding to cart:", err)
      showErrorBriefly(formatErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  /** Adds to the cart and goes straight to the checkout. */
  const handleBuyNow = async () => {
    if (currentStock === 0 || loading || needsSize) return

    setLoading(true)
    setError(null)
    try {
      await addSelectionToCart()
      notifyCartUpdated()
      router.push("/checkout")
    } catch (err) {
      console.error("Error buying now:", err)
      showErrorBriefly(formatErrorMessage(err))
      setLoading(false)
    }
  }

  // Fall back to the default size chart image so the button always has something to show
  const displaySizeChartImage = sizeChartImage || "/img/Size.jpeg"

  // If sale_price exists and is greater than 0, show sale price as main price
  const hasSale = product.sale_price != null && product.sale_price > 0
  const displayPrice = hasSale ? (product.sale_price ?? product.price) : product.price
  const originalPrice = hasSale ? product.price : null

  return (
    <div className="space-y-6">
      {/* Price */}
      <div>
        {hasSale && (
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xl text-gray-400 line-through">
              {formatPrice(originalPrice!)}
            </span>
            <span className="px-2 py-1 bg-primary/15 text-primary text-sm font-semibold rounded">
              SALE
            </span>
          </div>
        )}
        <div className="text-4xl font-bold text-primary">
          {formatPrice(displayPrice)}
        </div>
        {product.sku && (
          <p className="text-sm text-gray-500 mt-2 font-mono">SKU: {product.sku}</p>
        )}
      </div>

      {/* Stock Status */}
      <div className="flex items-center gap-2">
        <div className={`w-3 h-3 rounded-full ${currentStock > 0 ? "bg-green-500" : "bg-red-500"}`}></div>
        <span className={`font-semibold ${currentStock > 0 ? "text-green-600" : "text-red-600"}`}>
          {describeStock(currentStock)}
        </span>
      </div>

      {/* Size Chart Model */}

      {/*   Black Overley 
            Size Chart White Card    // */}

      {isSizeChartOpen && createPortal (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4"
          onClick={() => setIsSizeChartOpen(false)}
          >
            <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-lg p-6 max-w-2xl max-h-[90vh] overflow-auto relative"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                aria-label="Close size chart"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-black transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
              <h3 className="mb-4 pr-10 text-lg font-semibold">Size Chart</h3>
              <div className="relative w-full aspect-square max-w-[70vh] mx-auto">
              <Image
                src={displaySizeChartImage}
                alt="Size Chart"
                width={1000}
                height={1000}
                className="object-contain"
              />
              </div>
            </div>
        </div>,
        document.body
      )}

      {/* Short Description */}
      {product.short_desc && (
        <p className="text-lg text-gray-600">{product.short_desc}</p>
      )}

      {/* Piece Count (for stitched items) */}
      {product.piece_count && (
        <div className="flex items-center gap-2 text-gray-600">
          <Scissors className="w-5 h-5" />
          <span>
            <strong>Piece Count:</strong> {product.piece_count.replace("_", " ")}
          </span>
        </div>
      )}

      {/* Size Selection */}
      {product.available_sizes && product.available_sizes.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setIsSizeChartOpen(true)}
            className="mb-3 inline-flex items-center gap-2 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:border-primary hover:text-primary transition-colors"
          >
            Size Chart
          </button>
          <label className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Ruler className="w-4 h-4" />
            Select Size <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {product.available_sizes.map((size) => {
              const isAvailable = isSizeAvailable(size)
              const isSelected = selectedSize === size
              
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => {
                    if (isAvailable) {
                      setSelectedSize(size)
                    }
                  }}
                  disabled={!isAvailable}
                  className={`px-4 py-2 rounded border-2 transition-all relative ${
                    isSelected
                      ? "border-primary bg-primary/10 text-primary font-semibold"
                      : !isAvailable
                      ? "border-gray-200 text-gray-400 opacity-60 cursor-not-allowed"
                      : "border-gray-200 hover:border-primary hover:bg-primary/5 text-gray-700"
                  }`}
                >
                  {!isAvailable && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="border-t-2 border-red-500 w-full mx-2"></span>
                    </span>
                  )}
                  {size}
                </button>
              )
            })}
          </div>
          {selectedSize && (
            <p className="text-sm text-gray-500 mt-2">
              Selected: <span className="text-primary font-semibold">{selectedSize}</span>
            </p>
          )}
        </div>
      )}

      {/* Quantity Selector */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          disabled={quantity <= 1}
          className="w-10 h-10 flex items-center justify-center border-2 border-gray-200 rounded hover:border-primary hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Minus className="w-4 h-4" />
        </button>
        <input
          type="number"
          min="1"
          max={currentStock}
          value={quantity}
          onChange={(e) => {
            const value = parseInt(e.target.value) || 1
            setQuantity(Math.max(1, Math.min(value, currentStock)))
          }}
          className="w-16 h-10 text-center border-2 border-gray-200 rounded bg-white text-black focus:border-primary focus:outline-none transition-colors"
        />
        <button
          type="button"
          onClick={() => setQuantity(Math.min(currentStock, quantity + 1))}
          disabled={quantity >= currentStock}
          className="w-10 h-10 flex items-center justify-center border-2 border-gray-200 rounded hover:border-primary hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col gap-3 pt-4">
        <Button
          onClick={handleBuyNow}
          disabled={loading || needsSize || currentStock === 0}
          size="lg"
          className="w-full bg-primary hover:bg-primary/85 text-primary-foreground transition-colors"
        >
          Buy Now
        </Button>
        <Button
          onClick={handleAddToCart}
          disabled={loading || added || needsSize || currentStock === 0}
          size="lg"
          variant="outline"
          className={`w-full border-gray-300 hover:border-primary hover:bg-primary/5 transition-colors ${added ? "bg-green-500 hover:bg-green-600 border-green-500 text-white" : ""}`}
        >
          <Package className="w-5 h-5 mr-2" />
          {added 
            ? "Added to Cart!" 
            : loading 
            ? "Adding..." 
            : "Add to Cart"}
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="hidden border-gray-300 hover:border-primary hover:text-primary hover:bg-primary/5 transition-colors"
        >
          <Heart className="w-5 h-5" />
        </Button>
      </div>

      {/* Detailed Information */}
      <div className="pt-6 border-t border-gray-200 space-y-4">
        {/* Fabric Information */}
        {(product.fabric_type || product.fabric_material) && (
          <div>
            <h3 className="font-semibold mb-2 flex items-center gap-2">
              <Info className="w-4 h-4" />
              Fabric & Material
            </h3>
            <div className="space-y-1 text-sm text-gray-600">
              {product.fabric_type && (
                <p><strong>Type:</strong> {product.fabric_type}</p>
              )}
              {product.fabric_material && (
                <p><strong>Material:</strong> {product.fabric_material}</p>
              )}
            </div>
          </div>
        )}

        {/* Care Instructions */}
        {product.care_instructions && (
          <div>
            <h3 className="font-semibold mb-2">Care Instructions</h3>
            <p className="text-sm text-gray-600">{product.care_instructions}</p>
          </div>
        )}

        {/* Measurements */}
        {product.measurements && Object.keys(product.measurements).length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Measurements</h3>
            <div className="space-y-1 text-sm text-gray-600">
              {Object.entries(product.measurements).map(([key, value]) => (
                <p key={key}>
                  <strong>{key}:</strong> {value}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Additional Info */}
        <div className="space-y-1 text-sm text-gray-600">
          {product.country_of_origin && (
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              <strong>Country of Origin:</strong> {product.country_of_origin}
            </p>
          )}
          {product.weight && (
            <p>
              <strong>Weight:</strong> {product.weight} kg
            </p>
          )}
        </div>

        {/* Tags */}
        {product.tags && product.tags.length > 0 && (
          <div>
            <h3 className="font-semibold mb-2">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-50 rounded-full text-sm border border-gray-200 text-gray-600"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


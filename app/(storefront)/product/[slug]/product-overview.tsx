import { ImageGallery } from "@/components/product/image-gallery"
import { ProductDetails } from "@/components/product/product-details"
import { StarRatingDisplay } from "@/components/product/star-rating-display"

interface ProductOverviewProps {
  images: Array<{
    id: string
    url: string
    alt?: string
    isPrimary?: boolean
    color?: string
  }>
  productName: string
  productData: any
  averageRating?: number
  totalReviews?: number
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
 * The top of a product page: the photographs on the left, the name, price,
 * sizes and buttons on the right.
 *
 * It used to hold the colour a customer had picked, so the photographs could
 * jump to match. Shirts are chosen by size alone now, so it only lays the two
 * halves out.
 */
export function ProductOverview({ 
  images, 
  productName, 
  productData,
  averageRating = 0,
  totalReviews = 0,
  sizeChartImage = null,
  variants = []
}: ProductOverviewProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
      {/* Product Images */}
      <div>
        <ImageGallery
          images={images}
          productName={productName}
        />
      </div>

      {/* Product Info */}
      <div>
        <h1 className="text-4xl font-sans font-bold mb-3">{productName}</h1>
        
        {/* Star Rating Display */}
        {averageRating > 0 && (
          <div className="mb-6">
            <StarRatingDisplay 
              rating={averageRating} 
              totalReviews={totalReviews}
              size="md"
            />
          </div>
        )}
        
        <ProductDetails 
          product={productData} 
          sizeChartImage={sizeChartImage}
          variants={variants}
        />
      </div>
    </div>
  )
}


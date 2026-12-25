import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { TrackProductView } from "@/components/analytics/track-product-view"
import { ImageGallery } from "@/components/product/image-gallery"
import { HoodieCard } from "@/components/hoodies/hoodie-card"
import { HoodieSizeAndCart } from "@/components/hoodies/hoodie-size-and-cart"
import { HoodieSizeChart } from "@/components/hoodies/hoodie-size-chart"
import { BreadcrumbSchema, ProductSchema } from "@/components/seo/schemas"
import { getHoodies } from "@/lib/hoodies/get-hoodies"
import { HOODIE_FIT } from "@/lib/hoodies/hoodie-drop"
import { HOODIES_HREF, hoodieHref } from "@/lib/hoodies/hoodie-filters"
import { ALL_TOPS_HREF } from "@/lib/navigation/navigation-types"
import { formatPrice } from "@/lib/utils"

/**
 * One hoodie's own page.
 *
 * Everything about the piece — price, sizes, stock, photographs, story — is what
 * the admin panel holds. The name in its own script and the meaning of each
 * motif come from `lib/hoodies/hoodie-drop.ts`, which has no field there.
 */

/**
 * Served from a stored copy. The admin panel throws that copy away the moment
 * a product changes, so this timer is only a backstop. The cart checks
 * the stock of a size again when it is added.
 */
export const revalidate = 300

/** Built ahead for every published hoodie; one added later is built when first asked for. */
export async function generateStaticParams() {
  const hoodies = await getHoodies()
  return hoodies.map((hoodie) => ({ slug: hoodie.slug }))
}

async function findPublishedHoodie(slug: string) {
  const hoodies = await getHoodies()
  return hoodies.find((hoodie) => hoodie.slug === slug)
}

/** The small two-column rows of fabric, fit and care. Left out when there is nothing to say. */
function SpecificationRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null

  return (
    <div className="flex gap-4 border-b border-black/10 py-3 last:border-0">
      <dt className="w-32 shrink-0 text-[10px] uppercase tracking-[0.2em] text-gray-500">
        {label}
      </dt>
      <dd className="text-[13px] font-light leading-relaxed text-[#1a1a1a]">{value}</dd>
    </div>
  )
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Promise<Metadata> {
  const hoodie = await findPublishedHoodie(params.slug)
  if (!hoodie) return {}

  return {
    // The root layout appends "| Zargé" through its title template.
    title: hoodie.seoTitle || hoodie.name,
    description: hoodie.seoDescription || `${hoodie.tagline}. ${hoodie.nameStory}`,
    alternates: { canonical: hoodieHref(hoodie.slug) },
    openGraph: {
      title: `${hoodie.name} | Zargé`,
      description: hoodie.tagline,
      // The same photograph as the card: this is the picture that shows up
      // when the page is pasted into a chat.
      images: hoodie.cardPhoto
        ? [{ url: hoodie.cardPhoto.src, alt: hoodie.cardPhoto.alt }]
        : [],
    },
  }
}

export default async function HoodiePage({ params }: { params: { slug: string } }) {
  const hoodies = await getHoodies()
  const hoodie = hoodies.find((candidate) => candidate.slug === params.slug)
  if (!hoodie) notFound()

  const otherHoodies = hoodies.filter((other) => other.slug !== hoodie.slug)
  const nameStoryParagraphs = hoodie.nameStory
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  const hasStory = nameStoryParagraphs.length > 0 || hoodie.motifs.length > 0

  // "460 GSM" and "Fleece" are two fields in the admin panel, read as one here.
  const fabric = [hoodie.fabricMaterial, hoodie.fabricType?.toLowerCase()]
    .filter(Boolean)
    .join(" ")

  const currentPrice = hoodie.salePrice ?? hoodie.price

  return (
    <div className="bg-white">
      <TrackProductView id={hoodie.id} name={hoodie.name} price={currentPrice} />
      <ProductSchema
        product={{
          name: hoodie.name,
          slug: hoodie.slug,
          sku: hoodie.sku,
          short_desc: hoodie.tagline,
          price: hoodie.price,
          sale_price: hoodie.salePrice,
          stock: hoodie.stock,
          images: hoodie.cardPhoto ? [{ url: hoodie.cardPhoto.src }] : [],
        }}
        pagePath={hoodieHref(hoodie.slug)}
      />
      <BreadcrumbSchema
        items={[
          { name: "Home", url: "/" },
          { name: "Tops", url: ALL_TOPS_HREF },
          { name: "Hoodies", url: HOODIES_HREF },
          { name: hoodie.name, url: hoodieHref(hoodie.slug) },
        ]}
      />

      <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8">
        <nav className="mb-6 text-[11px] uppercase tracking-[0.15em] text-gray-500">
          <Link href="/" className="transition-colors hover:text-black">
            Home
          </Link>
          {" / "}
          <Link href={ALL_TOPS_HREF} className="transition-colors hover:text-black">
            Tops
          </Link>
          {" / "}
          <Link href={HOODIES_HREF} className="transition-colors hover:text-black">
            Hoodies
          </Link>
          {" / "}
          <span className="text-[#1a1a1a]">{hoodie.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          {/* The same gallery a shirt's page uses, so the two pages behave
              alike: swipe on a phone, thumbnails and drag on a desktop. Shown
              portrait rather than square because these were shot on a model,
              and a square crop of a person takes the head off. */}
          <ImageGallery
            images={hoodie.photos.map((photo, index) => ({
              id: `${hoodie.slug}-${index}`,
              url: photo.src,
              alt: photo.alt,
            }))}
            productName={hoodie.name}
            aspectClassName="aspect-[3/4]"
          />

          <div>
            <h1 className="font-sans text-3xl font-bold text-[#1a1a1a] md:text-4xl">
              {hoodie.name}
              {/* The name in its own script, at normal letterspacing. `dir`
                  so a right-to-left name and its brackets sit the way its
                  readers write them. */}
              {hoodie.nativeName ? (
                <>
                  {" ("}
                  <span dir="rtl" className="font-normal">
                    {hoodie.nativeName}
                  </span>
                  {")"}
                </>
              ) : null}
            </h1>

            <p className="font-poppins mt-3 text-[13px] font-light leading-relaxed text-gray-600">
              {hoodie.tagline}
            </p>

            <div className="mt-8">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">Price</p>
              <p className="mt-2 text-2xl font-semibold text-[#1a1a1a]">
                {hoodie.salePrice && (
                  <span className="mr-3 text-lg font-normal text-gray-400 line-through">
                    {formatPrice(hoodie.price)}
                  </span>
                )}
                {formatPrice(currentPrice)}
              </p>
            </div>

            <HoodieSizeAndCart
              productId={hoodie.id}
              productName={hoodie.name}
              price={currentPrice}
              sizes={hoodie.sizes}
              variants={hoodie.variants}
            />

            <dl className="mt-12">
              <SpecificationRow label="Fabric" value={fabric} />
              <SpecificationRow label="Fit" value={HOODIE_FIT} />
              <SpecificationRow label="Care" value={hoodie.careInstructions} />
              <SpecificationRow label="Made in" value={hoodie.countryOfOrigin} />
            </dl>

            {/* The measurements, for anyone settling between two sizes. Below
                the button and the details, so those are read straight after the
                sizes instead of under a tall picture. */}
            <div className="mt-12 border-t border-black/10 pt-8">
              <HoodieSizeChart imageUrl={hoodie.sizeChartImage} />
            </div>
          </div>
        </div>

        {/* The story: where the name came from, and — for the embroidered
            pieces — what each part of the scene stands for. */}
        {hasStory && (
          <section className="mt-20 max-w-3xl border-t border-black/10 pt-12 md:mt-28">
            <h2 className="font-sans text-2xl font-bold text-[#1a1a1a]">
              The name
            </h2>
            {nameStoryParagraphs.map((paragraph, index) => (
              <p
                key={index}
                className="font-poppins mt-4 text-[13px] font-light leading-relaxed text-gray-600 md:text-sm"
              >
                {paragraph}
              </p>
            ))}

            {hoodie.motifs.length > 0 && (
              <>
                <h3 className="mt-12 font-poppins text-xs uppercase tracking-[0.3em] text-[#1a1a1a]">
                  What the embroidery carries
                </h3>
                <dl className="mt-6">
                  {hoodie.motifs.map((motif) => (
                    <div
                      key={motif.label}
                      className="flex flex-col gap-1 border-b border-black/10 py-4 last:border-0 sm:flex-row sm:gap-6"
                    >
                      <dt className="w-44 shrink-0 text-[13px] font-semibold text-[#1a1a1a]">
                        {motif.label}
                      </dt>
                      <dd className="text-[13px] font-light leading-relaxed text-gray-600">
                        {motif.meaning}
                      </dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </section>
        )}

        {/* The rest of the drop, which is this page's answer to "Similar
            Products" on a shirt. */}
        {otherHoodies.length > 0 && (
          <section className="mt-20 border-t border-black/10 pt-12 md:mt-28">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-sans text-2xl font-bold text-[#1a1a1a]">
                The rest of the drop
              </h2>
              <Link
                href={HOODIES_HREF}
                className="font-poppins border-b border-black/30 pb-0.5 text-[11px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C]"
              >
                View all
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3">
              {otherHoodies.map((other) => (
                <HoodieCard key={other.slug} hoodie={other} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}

import { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ImageGallery } from "@/components/product/image-gallery"
import { HoodieCard } from "@/components/hoodies/hoodie-card"
import { PreorderOnWhatsappButton } from "@/components/hoodies/preorder-on-whatsapp-button"
import { HoodiePrice } from "@/components/hoodies/hoodie-price"
import { HoodieSizeChart } from "@/components/hoodies/hoodie-size-chart"
import {
  HOODIES,
  HOODIE_PREORDER_NOTE,
  HOODIE_SPECIFICATION,
  findHoodieBySlug,
  preorderMessageForHoodie,
} from "@/lib/hoodies/hoodie-drop"
import { HOODIES_HREF } from "@/lib/hoodies/hoodie-filters"
import { ALL_TOPS_HREF } from "@/lib/navigation/navigation-types"

/**
 * One hoodie's own page.
 *
 * Section for section this follows a shirt's product page — breadcrumbs, the
 * photograph beside the details, the story underneath, then the rest of the
 * collection — so that moving between a shirt and a hoodie does not feel like
 * moving between two shops.
 *
 * Where it differs is the one place it has to. A shirt has a size to pick and
 * an Add to Cart button. This drop has neither yet: it is made to order and
 * sold by conversation. So the sizes are stated rather than offered, and the
 * button opens WhatsApp instead of filling a cart.
 *
 * Every piece is known at build time, so `generateStaticParams` has Next build
 * all four pages ahead rather than rendering them per request.
 */

/**
 * Rebuilt at most every five minutes, because the price depends on the date: a
 * page built once would go on offering the pre-order price after it has ended.
 */
export const revalidate = 300

export function generateStaticParams() {
  return HOODIES.map((hoodie) => ({ slug: hoodie.slug }))
}

/**
 * The four pages above are the only four there are.
 *
 * Without this, Next treats any other name as a page it has not built yet and
 * renders it on demand. The `notFound()` below still shows the right page, but
 * the response carries a 200 and is then cached as though it were real — so a
 * mistyped address would look fine to a search engine and to anything else
 * reading status codes. Saying the list is closed makes an unknown name a
 * plain 404.
 */
export const dynamicParams = false

export function generateMetadata({
  params,
}: {
  params: { slug: string }
}): Metadata {
  const hoodie = findHoodieBySlug(params.slug)
  if (!hoodie) return {}

  return {
    // The root layout appends "| Zargé" through its title template.
    title: hoodie.name,
    description: `${hoodie.tagline}. ${hoodie.nameStory}`,
    openGraph: {
      title: `${hoodie.name} | Zargé`,
      description: hoodie.tagline,
      // The same photograph as the card and the top of this page: this is the
      // picture that shows up when the page is pasted into a chat.
      images: [{ url: hoodie.photos[0].src, alt: hoodie.photos[0].alt }],
    },
  }
}

/** The small two-column rows of fabric, fit and care. */
function SpecificationRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-4 border-b border-black/10 py-3 last:border-0">
      <dt className="w-32 shrink-0 text-[10px] uppercase tracking-[0.2em] text-gray-500">
        {label}
      </dt>
      <dd className="text-[13px] font-light leading-relaxed text-[#1a1a1a]">{value}</dd>
    </div>
  )
}

export default function HoodiePage({ params }: { params: { slug: string } }) {
  const hoodie = findHoodieBySlug(params.slug)
  if (!hoodie) notFound()

  const otherHoodies = HOODIES.filter((other) => other.slug !== hoodie.slug)

  return (
    <div className="bg-white">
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

            {/* How this one is bought, said before the sizes and the price. */}
            <p className="font-poppins mt-8 text-[11px] uppercase tracking-[0.25em] text-[#B8960C]">
              Pre-order
            </p>
            <p className="font-poppins mt-3 max-w-md text-[13px] font-light leading-relaxed text-gray-600">
              {HOODIE_PREORDER_NOTE}
            </p>

            {/* Sizes stated, not offered. There is no variant to add to a
                cart, so a row of buttons here would be three things to press
                that do nothing. */}
            <div className="mt-8">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gray-500">
                Made in sizes
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {HOODIE_SPECIFICATION.sizes.map((size) => (
                  <span
                    key={size}
                    className="border border-gray-300 px-4 py-2 text-[11px] uppercase tracking-[0.15em] text-[#1a1a1a]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-8">
              <HoodiePrice style={hoodie.style} />
            </div>

            <div className="mt-8 max-w-sm">
              <PreorderOnWhatsappButton
                message={preorderMessageForHoodie(hoodie)}
              />
            </div>

            <dl className="mt-12">
              <SpecificationRow label="Fabric" value={HOODIE_SPECIFICATION.fabric} />
              <SpecificationRow label="Fit" value={HOODIE_SPECIFICATION.fit} />
              <SpecificationRow label="Care" value={HOODIE_SPECIFICATION.care} />
              <SpecificationRow
                label="Made in"
                value={HOODIE_SPECIFICATION.countryOfOrigin}
              />
            </dl>

            {/* The measurements, for anyone settling between two sizes before
                they message the shop. Below the button and the details, so
                those are read straight after the sizes instead of under a
                tall picture. */}
            <div className="mt-12 border-t border-black/10 pt-8">
              <HoodieSizeChart />
            </div>
          </div>
        </div>

        {/* The story: where the name came from, and — for the two embroidered
            pieces — what each part of the scene stands for. The plain hoodies
            carry no scene, so they show the first half alone. */}
        <section className="mt-20 max-w-3xl border-t border-black/10 pt-12 md:mt-28">
          <h2 className="font-sans text-2xl font-bold text-[#1a1a1a]">
            The name
          </h2>
          <p className="font-poppins mt-4 text-[13px] font-light leading-relaxed text-gray-600 md:text-sm">
            {hoodie.nameStory}
          </p>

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

        {/* The rest of the drop, which is this page's answer to "Similar
            Products" on a shirt. With four pieces in total it can show every
            other one rather than guessing at a selection. */}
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
      </div>
    </div>
  )
}

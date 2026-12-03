import Link from "next/link"
import { Metadata } from "next"
import Image from "next/image"
import { RotateCcw, Truck } from "lucide-react"
import { OurStorySection } from "@/components/home/our-story-section"
import { DiscoverHero } from "@/components/home/discover-hero"
import { CampaignBannerSection } from "@/components/home/campaign-banner-section"
import { FeaturedTopsSection } from "@/components/home/featured-tops-section"
import { SeasonCollectionSection } from "@/components/home/season-collection-section"
import { EmbroideryFilmSection } from "@/components/home/embroidery-film-section"
import { CategoryListingSection } from "@/components/home/category-listing-section"
import { daysUntilPreorderOpens } from "@/lib/home/preorder-window"
import { getFeaturedTops } from "@/lib/home/get-featured-tops"
import { getSeasonCollectionProducts } from "@/lib/home/season-collection"
import { getOurStory } from "@/lib/store/our-story"

// Force dynamic rendering to show latest products
export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: "Wearable narratives stitched through embroidery | Zargé",
  description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
  keywords: [
    "premium clothing",
    "luxury fashion",
    "home essentials",
    "premium fashion store",
    "formal wear",
    "semi-formal apparel",
    "luxury clothing",
    "premium home textiles",
    "designer fashion",
    "high-end clothing",
    "luxury bedsheets",
    "premium quilts",
    "home essentials online",
    "premium fashion Pakistan",
    "luxury home decor"
  ],
  openGraph: {
    title: "Wearable narratives stitched through embroidery | Zargé",
    description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
    type: "website",
    images: [
      {
        url: "/img/ICON WHT LOGO TRANSPARANT.png",
        width: 1200,
        height: 630,
        alt: "Zargé - Premium Luxury Fashion & Home Essentials",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wearable narratives stitched through embroidery | Zargé",
    description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
  },
}

export default async function HomePage() {
  const ourStoryText = await getOurStory()

  // The two product rows: the newest tops in the grid under the hero, and the
  // season collection in the row under the campaign band. Loaded together
  // rather than one after the other, so the second row's query does not wait
  // on the first one's.
  const [featuredTops, seasonCollection] = await Promise.all([
    getFeaturedTops(),
    getSeasonCollectionProducts(),
  ])

  return (
    <div className="relative min-h-screen">

      {/* Global background image */}
      <div className="fixed inset-0 z-0">
        <Image
          src="/img/Background.jpeg"
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover object-center"
          priority
        />
      </div>

      {/* All content above the background */}
      <div className="relative z-10">

      {/* The page opens on one full-screen photograph with the header floating
          over it, and the pre-order countdown and two doors low on the frame —
          nothing else. */}
      <DiscoverHero daysUntilPreorder={daysUntilPreorderOpens()} />

      {/* Straight out of the photograph: one line about where Zargé came from,
          then the newest tops. */}
      <FeaturedTopsSection products={featuredTops} />

      {/* Then the campaign band: one wide photograph with the season on it
          and two ways into the catalogue. */}
      <CampaignBannerSection />

      {/* Straight under the band, read as the season it just named: the
          collection row — who it is for, the season, and four pieces. */}
      <SeasonCollectionSection products={seasonCollection} />

      {/* Having seen the pieces, how they are made: the embroidery machines
          at work, full width and the only moving thing on the page. */}
      <EmbroideryFilmSection />

      {/* The film is the last thing the visitor is shown rather than offered,
          so the page picks the conversation back up here with its plainest
          question — who are you shopping for — asked with two photographs and
          one word on each. The last invitation before Our Story. */}
      <CategoryListingSection />

      {/* Three sections used to sit here and are all out of the page now, kept
          on disk rather than deleted in case any is ever wanted again:
          the product carousel (components/home/home-product-carousel.tsx);
          the Shop tops two-tile section, which the featured tops grid above
          replaces (components/home/shop-tops-section.tsx, fed by
          lib/home/get-shop-tops-tiles.ts); and the Kite Runner embroidery
          read motif by motif, which the campaign band above replaces
          (components/home/embroidered-drop-section.tsx, fed by
          lib/home/embroidered-drop.ts). None is loaded any more, so the home
          page no longer runs their queries on every request. */}

      {/* Our Story: the first section that asks to be read rather than looked
          at, and the only one whose words sit on paper instead of over a
          photograph. It shows an opening and links to /about, where the whole
          story is told. */}
      <OurStorySection text={ourStoryText} />

      {/* Policies */}
      <section data-theme="light" className="border-t border-black/10 py-16 md:py-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-12 px-6 sm:grid-cols-2">
          <Link
            href="/exchange-policy"
            className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
          >
            <RotateCcw className="mb-4 h-10 w-10 text-[#1a1a1a] group-hover:text-[#B8960C] transition-colors" strokeWidth={2.25} />
            <span className="font-sans text-sm font-bold uppercase tracking-[0.25em] text-[#1a1a1a] group-hover:text-[#B8960C] transition-colors">
              Return &amp; Exchange Policy
            </span>
          </Link>
          <Link
            href="/shipping-policy"
            className="group flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-1"
          >
            <Truck className="mb-4 h-10 w-10 text-[#1a1a1a] group-hover:text-[#B8960C] transition-colors" strokeWidth={2.25} />
            <span className="font-sans text-sm font-bold uppercase tracking-[0.25em] text-[#1a1a1a] group-hover:text-[#B8960C] transition-colors">
              Shipping Policy
            </span>
          </Link>
        </div>
      </section>

      </div>
    </div>
  )
}

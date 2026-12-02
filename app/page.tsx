import Link from "next/link"
import { Metadata } from "next"
import Image from "next/image"
import { RotateCcw, Truck } from "lucide-react"
import { OurStorySection } from "@/components/home/our-story-section"
import { DiscoverHero } from "@/components/home/discover-hero"
import { EmbroideredDropSection } from "@/components/home/embroidered-drop-section"
import { ShopTopsSection } from "@/components/home/shop-tops-section"
import { daysUntilPreorderOpens } from "@/lib/home/preorder-window"
import { getShopTopsTiles } from "@/lib/home/get-shop-tops-tiles"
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

  // ── The two tiles in the Shop tops section: Shirts and Hoodies ──
  const shopTopsTiles = await getShopTopsTiles()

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

      {/* Then the drop itself — the hoodie we are featuring, read motif by
          motif, with the pre-order countdown and the two doors at its foot. */}
      <EmbroideredDropSection daysUntilPreorder={daysUntilPreorderOpens()} />

      {/* The product carousel used to sit here. The approved design goes
          straight from the drop into Shop tops, so it is out of the page
          rather than deleted: the component is still at
          components/home/home-product-carousel.tsx if it is ever wanted
          again. The query that fed it is gone with it, so the home page
          no longer loads every published product on every request. */}
      {/* The two tiles: Shirts and Hoodies, deck slides 5-6 */}
      <ShopTopsSection tiles={shopTopsTiles} />

      {/* Our Story- Zargé */}
      {/* <div data-theme="dark"> */}
      <OurStorySection text={ourStoryText} />
      {/* </div> */}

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

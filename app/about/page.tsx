import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { StoryParagraphs } from "@/components/story/story-paragraphs"
import { getOurStory } from "@/lib/store/our-story"
import { parseStoryParagraphs } from "@/lib/home/our-story-lede"

/**
 * The story page: the whole of Our Story, in one reading column.
 *
 * The home page shows only an opening and links here, so this is where the
 * story is actually told. Both read the same field — the one admins edit at
 * /admin/our-story — so there is one story and nobody keeps two versions of
 * it in step.
 *
 * This page replaced a page of generic copy ("your premier destination for
 * exquisite fashion") that was written in a different voice from the story
 * itself and could not be edited from the admin panel.
 */

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  // The root layout appends "| Zargé" — see the title template in
  // app/layout.tsx — so naming the brand here would say it twice.
  title: "Our Story",
  description:
    "In Pashto, Zargé reflects something close to the heart. Six months in Lahore, embroidery that becomes part of the fabric, and stories worn rather than told.",
}

export default async function AboutPage() {
  const text = await getOurStory()
  const paragraphs = parseStoryParagraphs(text)

  return (
    <div className="site-page">
      {/* The same photograph the home page uses, as a band across the top.
          Short on purpose: the page is here to be read, so the picture sets
          the scene and then gets out of the way. */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0C0B0A] sm:aspect-[21/9] lg:aspect-[32/9]">
        <Image
          src="/img/OurStory.png"
          alt="Embroidered Zargé tees on a rail"
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        {/* The title sits on the picture, so a wash guarantees it stays
            legible if the photograph is ever swapped for a lighter one. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/30"
        />
        <h1 className="font-sans absolute inset-0 flex items-center justify-center px-6 text-center text-3xl font-extralight uppercase leading-none tracking-[0.07em] text-white sm:text-4xl lg:text-5xl">
          Our Story
        </h1>
      </div>

      {/* The story itself. A narrow column on purpose — around 65 characters
          a line is where prose stays comfortable to read. */}
      <div className="mx-auto max-w-2xl px-6 py-14 md:py-20">
        <div className="space-y-6">
          <StoryParagraphs
            paragraphs={paragraphs}
            proseClassName="font-sans text-[15px] font-light leading-[1.95] text-[#2A2724] md:text-base"
            stanzaClassName="border-l border-[#BFA36A] pl-5 font-serif text-lg italic leading-[1.6] text-[#111] md:text-xl"
          />
        </div>

        {/* One way onward, in the same underlined style the home page uses
            for its link here. */}
        <div className="mt-14 border-t border-black/10 pt-8">
          <Link
            href="/contact"
            className="font-sans border-b border-[#1a1a1a] pb-1 text-[10px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C] md:text-[11px]"
          >
            Talk to us
          </Link>
        </div>
      </div>
    </div>
  )
}

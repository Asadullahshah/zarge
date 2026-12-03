import Image from "next/image"
import Link from "next/link"
import { StoryParagraphs, StoryStanza } from "@/components/story/story-paragraphs"
import { selectHomePageLede } from "@/lib/home/our-story-lede"

/**
 * Our Story: the photograph on one side, the opening of the story on the
 * other.
 *
 * It is the first section on the home page that asks to be read rather than
 * looked at. Everything above it — the campaign band, the embroidery film,
 * the two category doors — is a full-width photograph with a few words laid
 * over it, so this one deliberately changes the rhythm: the type sits on
 * white paper at a readable measure instead of on a picture, which is also
 * the only way a paragraph of prose stays legible whatever photograph is
 * dropped in next.
 *
 * The picture takes the left half so the eye lands on it and then moves right
 * into the first line, the direction it is already travelling.
 *
 * Only an opening is shown here, picked by `selectHomePageLede`; the whole
 * story is on /about, behind the link at the foot of the column. The words,
 * including the closing stanza, come from the one field admins edit at
 * /admin/our-story, which is why there is no hard-coded copy in this file —
 * anything written here would be text the admin panel cannot reach.
 *
 * No state and no measuring, so this is a server component and the photograph
 * streams with the rest of the page. The earlier version, which clamped the
 * whole story to a fixed box in the browser and hid the remainder behind a
 * Read More panel, is kept unused at components/home/our-story-clamped-section.tsx.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while
 * this section is the one under it — see components/layout/site-header.tsx.
 */
export function OurStorySection({ text }: { text: string }) {
  const { opening, closingStanza } = selectHomePageLede(text)

  // An empty story field would leave a heading and a link over a photograph
  // and nothing to read, which looks broken rather than minimal.
  if (opening.length === 0 && !closingStanza) return null

  return (
    <section data-theme="light" id="our-story" className="bg-white">
      {/* Stacked on a phone, where half a screen is too narrow for either the
          photograph or the measure; side by side from the medium breakpoint
          up. `items-stretch` lets the photograph take the full height of
          whatever the column beside it comes to. */}
      <div className="grid grid-cols-1 items-stretch md:grid-cols-2">

        {/* ── The photograph ── */}
        <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#0C0B0A] md:aspect-auto md:min-h-[32rem]">
          <Image
            src="/img/OurStory.png"
            alt="Embroidered Zargé tees on a rail"
            fill
            // Half the viewport once the two columns are side by side; the
            // full width below that, where they stack.
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            // The shot is a wide rail of four tees. Held in a tall half-width
            // crop it can only keep two of them, and slightly right of centre
            // is where the two best-lit ones sit.
            style={{ objectPosition: "58% center" }}
          />
        </div>

        {/* ── The words ── */}
        <div className="flex flex-col justify-center gap-5 px-6 py-14 sm:px-10 md:gap-6 md:px-12 md:py-20 lg:px-16">
          {/* Thin, wide-tracked and uppercase rather than the serif heading
              the old section used: at this size it reads as a title without
              shouting, and it is the one thing the section borrows from the
              reference the design came from. */}
          <h2 className="font-sans text-3xl font-extralight uppercase leading-none tracking-[0.07em] text-[#111] sm:text-4xl lg:text-5xl">
            Our Story
          </h2>

          <StoryParagraphs
            paragraphs={opening}
            proseClassName="font-sans max-w-[44ch] text-sm font-light leading-[1.9] text-[#2A2724] md:text-[15px]"
            // Not reachable from here — the home page never shows a stanza
            // inside the opening — but the renderer needs it, and if the
            // admin's first paragraphs ever are stanzas they should still
            // look like stanzas.
            stanzaClassName="font-serif text-lg italic leading-relaxed text-[#111]"
          />

          {/* The closing stanza, set apart by a thin gold rule — the only
              colour in the section, and the brand's own gold. */}
          {closingStanza && (
            <StoryStanza
              stanza={closingStanza}
              className="border-l border-[#BFA36A] pl-5 font-serif text-base italic leading-[1.5] text-[#111] sm:text-lg lg:text-xl"
            />
          )}

          {/* An underlined word rather than a button, matching the campaign
              band: the hero already carries the bordered pair and a third
              button style here would read as a third kind of offer. The
              border sits below the text with a gap, so it clears the
              descenders instead of cutting through them. */}
          <Link
            href="/about"
            className="font-sans self-start border-b border-[#1a1a1a] pb-1 text-[10px] uppercase tracking-[0.2em] text-[#1a1a1a] transition-colors duration-300 hover:border-[#B8960C] hover:text-[#B8960C] md:text-[11px]"
          >
            Read our story
          </Link>
        </div>
      </div>
    </section>
  )
}

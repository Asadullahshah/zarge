import Image from "next/image"
import Link from "next/link"
import { DISCOVER_HERO, type DiscoverHero } from "@/lib/home/discover-hero"
import { preorderCountdownLabel } from "@/lib/home/preorder-window"

/**
 * The first screen of the home page: one photograph, and two ways in.
 *
 * The whole frame is the picture. The header floats over it rather than above
 * it, so the logo and the icons sit on the photograph the way they do on the
 * reference site. The only thing laid over the image is the pre-order
 * countdown with the two doors beneath it, centred and low, so the top two
 * thirds of the photograph stay uninterrupted.
 *
 * There is no state and no interactivity beyond the two links, so this is a
 * server component — the photograph can be streamed with the rest of the page
 * instead of waiting on JavaScript.
 */
export function DiscoverHero({
  hero = DISCOVER_HERO,
  daysUntilPreorder,
}: {
  hero?: DiscoverHero
  /** Worked out on the server, so this section never reads the clock itself. */
  daysUntilPreorder: number
}) {
  return (
    <section
      // Tells the header to switch to its light-on-dark palette while this
      // section is the one behind it.
      data-theme="dark"
      // The section fills the screen and sits *under* the header rather than
      // below it: it pulls itself up by the header's full height, which the
      // header publishes as --site-header-height. Because the content is
      // pinned to the bottom, no top padding is needed to pay that height
      // back — the photograph simply runs up behind the logo.
      //
      // 100svh rather than 100vh so a phone's collapsing address bar cannot
      // push the buttons off the bottom of the screen.
      className="relative flex min-h-[100svh] items-end overflow-hidden mt-[calc(var(--site-header-height)*-1)] bg-[#0C0B0A]"
    >
      <Image
        src={hero.photo.src}
        alt={hero.photo.alt}
        fill
        sizes="100vw"
        className="object-cover"
        // Which part of the photograph survives the crop — see `focalPoint`
        // in lib/home/discover-hero.ts. Falls back to the middle.
        style={{ objectPosition: hero.photo.focalPoint ?? "center" }}
        // The largest thing above the fold, so it is fetched first rather
        // than lazily.
        priority
      />

      {/* Two scrims. The top one keeps the header's white logo and links
          readable whatever the photograph does up there; the bottom one does
          the same for the label and the buttons. The middle of the frame is
          left alone.

          The top scrim is the stronger of the two, and has to be: the
          campaign shot is a near-white studio background, so without it the
          header's white text sits on white and disappears. The middle stop
          is what lets it be that dark at the very top and still be gone by
          the time it reaches the garment — a plain two-stop fade this heavy
          would grey out the whole upper third of the picture. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-black/80 via-black/40 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/55 to-transparent"
      />

      {/* ── The countdown and the two doors ── */}
      <div className="relative mx-auto w-full max-w-6xl px-6 pb-16 text-center md:pb-24">
        <p className="font-sans text-[11px] uppercase tracking-[0.2em] text-white/90 sm:tracking-[0.35em] md:text-xs">
          {preorderCountdownLabel(daysUntilPreorder)}
        </p>

        {/* Square corners and a hairline border, as on the reference. They sit
            side by side even on the narrowest phone — stacking them would lose
            the paired look the design depends on.

            `items-stretch` rather than `items-center`: the two labels are
            different lengths, so on a very narrow screen the longer one wraps
            to a second line. Stretching makes the shorter button grow to match
            it, which reads as a deliberate pair rather than two boxes of
            different heights. */}
        <div className="mt-5 flex items-stretch justify-center gap-3 sm:gap-4">
          {hero.doors.map((door) => (
            <Link
              key={door.href}
              href={door.href}
              className="font-sans inline-flex min-w-[7rem] items-center justify-center border border-white/80 px-6 py-3 text-center text-[11px] uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-white hover:text-black sm:px-7 md:min-w-[8rem] md:text-xs"
            >
              {door.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

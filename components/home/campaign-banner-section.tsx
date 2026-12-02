import Image from "next/image"
import Link from "next/link"
import {
  SEASON_CAMPAIGN_BANNER,
  type SeasonCampaignBanner,
} from "@/lib/home/campaign-banner"

/**
 * The seasonal campaign band: one wide photograph, and two ways in.
 *
 * It runs the full width of the page and is deliberately short, so it reads as
 * a band between two sections rather than a second hero. The only things on
 * the picture are the season line and the two links beneath it, centred and
 * low, which leaves the upper part of the frame — where the garment usually is
 * — uninterrupted.
 *
 * No state and no interactivity beyond the two links, so this is a server
 * component: the photograph streams with the rest of the page instead of
 * waiting on JavaScript.
 */
export function CampaignBannerSection({
  banner = SEASON_CAMPAIGN_BANNER,
}: {
  banner?: SeasonCampaignBanner
}) {
  return (
    <section
      // Everything laid over the photograph is white, so the header switches
      // to its light-on-dark palette while this section is behind it.
      data-theme="dark"
      // The aspect ratio opens out as the screen widens. A phone held upright
      // is about as wide as this band is tall at 16/9, and the near-4:1 strip
      // the design asks for would be a letterbox slit there; by desktop the
      // screen is wide enough for the full strip to work.
      className="relative w-full overflow-hidden bg-[#0C0B0A] aspect-[16/9] sm:aspect-[21/9] lg:aspect-[32/9]"
    >
      <Image
        src={banner.photo.src}
        alt={banner.photo.alt}
        fill
        sizes="100vw"
        className="object-cover"
        // Which part of the shot survives the crop — see `focalPoint` in
        // lib/home/campaign-banner.ts. Falls back to the middle.
        style={{ objectPosition: banner.photo.focalPoint ?? "center" }}
      />

      {/* The reference sets white type straight onto a pale studio backdrop
          and just about gets away with it. This band has to hold whatever
          campaign shot is dropped in next, so a fade at the foot guarantees
          the season line and the links stay legible. It covers only the lower
          third, which is the only part the text sits on. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent"
      />

      {/* ── The season, and the two doors ── */}
      <div className="absolute inset-x-0 bottom-0 px-6 pb-8 text-center sm:pb-10 md:pb-12">
        <p className="font-sans text-[10px] uppercase tracking-[0.35em] text-white/90 sm:text-[11px] md:text-xs">
          {banner.seasonLabel}
        </p>

        {/* Underlined words rather than buttons, as on the reference — the
            hero above already carries the bordered pair, and repeating it
            here would read as the same offer twice. The underline is a border
            with a gap under the text, so it sits clear of the letters'
            descenders instead of cutting through them. */}
        <div className="mt-3 flex items-center justify-center gap-7 sm:mt-4 sm:gap-9">
          {banner.doors.map((door) => (
            <Link
              key={door.label}
              href={door.href}
              className="font-sans border-b border-white/70 pb-1 text-[10px] uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:border-white hover:text-white/70 sm:text-[11px] md:text-xs"
            >
              {door.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

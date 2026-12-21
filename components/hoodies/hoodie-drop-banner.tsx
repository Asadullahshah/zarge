import Image from "next/image"
import { HOODIE_DROP_HEADING, HOODIE_DROP_INTRO } from "@/lib/hoodies/hoodie-drop"
import type { HoodiePhoto } from "@/lib/hoodies/get-hoodies"

/**
 * The band across the top of the hoodies page: the drop named in the middle,
 * with a photograph either side of it.
 *
 * Each photograph is shown whole, in the 3:4 shape it was shot in. The band
 * used to stretch the pair across the full width instead, which on a wide
 * screen left only a strip of each and cut every hoodie off above its hem.
 *
 * A phone has no room for three columns, so it shows the first photograph
 * alone — still whole — with the words over it.
 *
 * Draws nothing unless it is given two photographs, since half a band would
 * look broken. The page still has a heading of its own in that case.
 */
export function HoodieDropBanner({ photos }: { photos: HoodiePhoto[] }) {
  const [leftPhoto, rightPhoto] = photos
  if (!leftPhoto || !rightPhoto) return null

  return (
    <section className="relative grid bg-[#1a1a1a] md:grid-cols-[1fr_1.3fr_1fr] md:items-center">
      <div className="relative aspect-[3/4] w-full">
        <Image
          src={leftPhoto.src}
          alt={leftPhoto.alt}
          fill
          sizes="(max-width: 768px) 100vw, 30vw"
          className="object-cover"
          priority
        />
        {/* On a phone the words sit on the photograph, so it is darkened for
            them. Beside it, on a wider screen, they need no help. */}
        <div className="absolute inset-0 bg-black/55 md:hidden" aria-hidden="true" />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center md:static md:px-10">
        <h1 className="font-poppins text-sm font-normal uppercase tracking-[0.3em] text-white md:text-base">
          {HOODIE_DROP_HEADING}
        </h1>

        <p className="font-poppins mt-6 max-w-xl text-[13px] font-light leading-relaxed text-white/80 md:text-sm">
          {HOODIE_DROP_INTRO}
        </p>
      </div>

      <div className="relative hidden aspect-[3/4] w-full md:block">
        <Image
          src={rightPhoto.src}
          alt={rightPhoto.alt}
          fill
          sizes="30vw"
          className="object-cover"
        />
      </div>
    </section>
  )
}

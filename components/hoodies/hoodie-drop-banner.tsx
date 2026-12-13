import Image from "next/image"
import {
  HOODIE_DROP_HEADING,
  HOODIE_DROP_INTRO,
  HOODIES,
  bannerPhotoOf,
} from "@/lib/hoodies/hoodie-drop"

/**
 * The band across the top of the hoodies page: the two embroidered shots side
 * by side, with the drop named over them.
 *
 * The photographs are the two embroidered pieces rather than a separate
 * campaign shot, because those are the two the drop is really about and there
 * is no sense commissioning a banner image for four products. On a phone only
 * the first is shown — two half-width portraits side by side on a 375px screen
 * are too small to read as anything.
 *
 * A server component, and entirely static.
 */
export function HoodieDropBanner() {
  const embroideredHoodies = HOODIES.filter((hoodie) => hoodie.motifs.length > 0).map(
    (hoodie) => ({ slug: hoodie.slug, photo: bannerPhotoOf(hoodie) })
  )

  return (
    <section className="relative isolate overflow-hidden bg-[#1a1a1a]">
      <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-2">
        {embroideredHoodies.map(({ slug, photo }, index) => (
          <div
            key={slug}
            // Only the first photograph is shown on a phone; the second joins
            // it once there is room for both.
            className={index === 0 ? "relative" : "relative hidden md:block"}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              // These are portraits of a person, so a wide band cut from the
              // middle can take the head off. Each photograph names the part
              // to keep — see `bannerFocalPoint` in
              // lib/hoodies/hoodie-drop.ts. Falls back to the top.
              style={{ objectPosition: photo.bannerFocalPoint ?? "top" }}
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      {/* The photographs are dark already, but not evenly, so the words get a
          wash of their own rather than relying on the shot underneath. */}
      <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-[380px] w-full max-w-3xl flex-col items-center justify-center px-4 py-20 text-center md:min-h-[460px]">
        <h1 className="font-poppins text-sm font-normal uppercase tracking-[0.3em] text-white md:text-base">
          {HOODIE_DROP_HEADING}
        </h1>

        <p className="font-poppins mt-6 max-w-xl text-[13px] font-light leading-relaxed text-white/80 md:text-sm">
          {HOODIE_DROP_INTRO}
        </p>
      </div>
    </section>
  )
}

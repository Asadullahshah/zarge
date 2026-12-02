"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import {
  FEATURED_EMBROIDERED_DROP,
  type EmbroideredDrop,
} from "@/lib/home/embroidered-drop"
import { preorderCountdownLabel } from "@/lib/home/preorder-window"

/**
 * The first thing on the home page: one embroidery, read motif by motif.
 *
 * The photo on the left carries a dot on each motif. The list on the right
 * carries the same motifs as rows. Pointing at either one — the dot or the row
 * — lights up both, so the shopper can go at it from whichever side they
 * prefer. On a phone there is no hover, so a tap selects.
 *
 * This opens the page rather than sitting under a film, which is how the
 * approved design has it: the drop is the headline, not the backdrop. The
 * pre-order countdown and the two doors sit at the foot of the text column,
 * where they used to sit at the foot of the film.
 */
export function EmbroideredDropSection({
  drop = FEATURED_EMBROIDERED_DROP,
  daysUntilPreorder,
}: {
  drop?: EmbroideredDrop
  /** Worked out on the server, so this section never reads the clock itself. */
  daysUntilPreorder: number
}) {
  // The first motif is lit on arrival, so the idea of the section is obvious
  // before anyone touches anything.
  const [activeStitchId, setActiveStitchId] = useState(drop.stitches[0]?.id ?? "")

  return (
    <section
      data-theme="dark"
      // The section sits *under* the header, not below it, so it pulls itself
      // up by the header's full height and then pays that height back as top
      // padding. The header is transparent, and without this it would sit on
      // the page's light background with its own white logo and icons on top —
      // unreadable. The height comes from the header itself as
      // --site-header-height, which keeps this right on one row, on two, and
      // with the promo banner switched on.
      //
      // The foot carries more padding than the head so the fade below happens
      // under the buttons rather than across them.
      className="relative overflow-hidden mt-[calc(var(--site-header-height)*-1)] pt-[calc(var(--site-header-height)+4rem)] pb-32 md:pt-[calc(var(--site-header-height)+6rem)] md:pb-40"
      // Not a flat black band: the top matches the dark foot of the hero film
      // exactly, and the last 120px dissolve so the page's own background grows
      // back in underneath. Without this the section ends on a hard line against
      // the light photo of the section below it. The fade is a fixed height
      // rather than a percentage because the section is roughly twice as tall
      // on a phone, and a percentage there would start fading over the content.
      style={{
        background:
          "linear-gradient(to bottom, #0C0B0A calc(100% - 120px), rgba(12,11,10,0) 100%)",
      }}
    >
      {/* A soft gold glow behind the photo, so the section warms up out of the
          hero's darkness instead of starting as a flat black band. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-32 top-1/4 h-[520px] w-[520px] rounded-full opacity-[0.07] blur-3xl"
        style={{ background: "radial-gradient(circle, #B8960C 0%, transparent 70%)" }}
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-16">

        {/* ── The embroidery, with a dot on every motif ── */}
        <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden lg:max-w-none">
          <Image
            src={drop.photo.src}
            alt={drop.photo.alt}
            fill
            sizes="(max-width: 1024px) 90vw, 420px"
            className="object-cover object-center"
          />

          {drop.stitches.map((stitch) => {
            const isActive = stitch.id === activeStitchId
            return (
              <button
                key={stitch.id}
                type="button"
                aria-label={`${stitch.label} — ${stitch.meaning}`}
                aria-pressed={isActive}
                onClick={() => setActiveStitchId(stitch.id)}
                onMouseEnter={() => setActiveStitchId(stitch.id)}
                onFocus={() => setActiveStitchId(stitch.id)}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2 outline-none"
                style={{
                  left: `${stitch.position.leftPercent}%`,
                  top: `${stitch.position.topPercent}%`,
                }}
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? "h-4 w-4 ring-4 ring-[#B8960C]/70"
                      : "h-3 w-3 ring-2 ring-white/40 hover:ring-white/70"
                  }`}
                  style={{ backgroundColor: stitch.dotColor }}
                />
              </button>
            )
          })}
        </div>

        {/* ── The story, and the way through to the product ── */}
        <div className="max-w-xl">
          <p className="font-sans text-xs uppercase tracking-[0.25em] text-[#B8960C]">
            {drop.eyebrow}
          </p>

          <h2 className="font-serif mt-4 text-4xl font-light leading-[1.05] text-white sm:text-5xl md:text-6xl">
            {drop.title}
          </h2>

          <p className="font-sans mt-5 max-w-md text-sm leading-7 text-white/60">
            {drop.intro}
          </p>

          {/* The same motifs as rows — the written half of the photo. */}
          <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {drop.stitches.map((stitch) => {
              const isActive = stitch.id === activeStitchId
              return (
                <li key={stitch.id}>
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveStitchId(stitch.id)}
                    onMouseEnter={() => setActiveStitchId(stitch.id)}
                    onFocus={() => setActiveStitchId(stitch.id)}
                    className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 px-3 py-3.5 text-left transition-colors duration-300 sm:grid-cols-[auto_minmax(0,9rem)_minmax(0,1fr)] ${
                      isActive ? "bg-white/[0.06]" : "hover:bg-white/[0.03]"
                    }`}
                  >
                    <span
                      className={`h-2.5 w-2.5 shrink-0 rounded-full transition-transform duration-300 ${
                        isActive ? "scale-125" : "scale-100"
                      }`}
                      style={{ backgroundColor: stitch.dotColor }}
                    />
                    <span className="font-sans text-sm font-medium text-white">
                      {stitch.label}
                    </span>
                    <span
                      className={`font-sans col-start-2 text-sm transition-colors duration-300 sm:col-start-3 ${
                        isActive ? "text-[#D9A94A]" : "text-white/50"
                      }`}
                    >
                      {stitch.meaning}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* ── The countdown, then the two doors ── */}

          {/* The countdown is framed by a hairline on each side, so it reads as
              a caption on the buttons underneath rather than another heading. */}
          <div className="mt-9 flex items-center gap-4">
            <span className="hidden h-px w-10 bg-white/25 sm:block" />
            <span className="font-sans text-[11px] uppercase tracking-[0.35em] text-white/85 md:text-xs">
              {preorderCountdownLabel(daysUntilPreorder)}
            </span>
            <span className="h-px flex-1 bg-white/25" />
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            <Link
              href={drop.primaryAction.href}
              className="font-sans inline-flex items-center justify-center rounded-full bg-[#D9A94A] px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-[#1a1a1a] transition-colors duration-300 hover:bg-[#B8960C] hover:text-white"
            >
              {drop.primaryAction.label}
            </Link>
            <Link
              href={drop.secondaryAction.href}
              className="font-sans inline-flex items-center justify-center rounded-full border border-white/50 px-8 py-3.5 text-xs uppercase tracking-[0.15em] text-white transition-colors duration-300 hover:bg-white hover:text-black"
            >
              {drop.secondaryAction.label}
            </Link>
          </div>

          {/* The deep link to this one hoodie. Quiet on purpose — the two
              buttons above are the client's named doors, and this is the way
              through for someone the embroidery has already convinced. */}
          <Link
            href={drop.productHref}
            className="font-sans mt-6 inline-block border-b border-white/40 pb-1 text-[11px] uppercase tracking-[0.25em] text-white/70 transition-colors duration-300 hover:border-white hover:text-white"
          >
            View the hoodie
          </Link>
        </div>
      </div>
    </section>
  )
}

import Image from "next/image"
import Link from "next/link"
import {
  CATEGORY_LISTING,
  type CategoryListing,
  type CategoryTile,
} from "@/lib/home/category-listing"

/**
 * The category listing: a quiet line, and two photographed doors under it.
 *
 * It is placed straight after the embroidery film on purpose. The film is the
 * last thing the visitor is shown rather than offered, so this is the page
 * picking the conversation back up with its plainest question — who are you
 * shopping for — and it is the last chance to ask it before the page turns to
 * Our Story and the policies.
 *
 * The words, the pictures and the links all come from
 * lib/home/category-listing.ts; nothing here is written twice.
 *
 * A server component: two links and no state, so the photographs stream with
 * the rest of the page instead of waiting on JavaScript.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while this
 * section is the one under it — see `components/layout/site-header.tsx`. The
 * white type in this section sits on the photographs, not on the page, so the
 * section itself is still a light one.
 */

function CategoryTileLink({ tile }: { tile: CategoryTile }) {
  return (
    <Link
      href={tile.href}
      // The whole tile is the link, as in the reference — there is no separate
      // button to aim at. `group` lets the picture answer a hover anywhere on
      // it, including on the name underneath.
      className="group block w-full"
    >
      {/* Every tile is now a close crop of the stitching that fills the frame
          edge to edge, so this colour is only what sits behind the picture
          while it loads. It stays the off-white the product cards and the
          product gallery stand their shots on (#f0f0ed) rather than black,
          which would flash dark on a white page — and it is still the right
          backdrop if a cut-out photograph is ever put back in here. */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f0f0ed]">
        <Image
          src={tile.photo.src}
          alt={tile.photo.alt}
          fill
          // Two tiles side by side from the small breakpoint up, so each one
          // is about half the viewport there; below that they stack and each
          // one is the full width.
          sizes="(max-width: 640px) 100vw, 50vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          // Which part of the shot survives the crop — see `focalPoint` in
          // lib/home/category-listing.ts. Falls back to the middle.
          style={{ objectPosition: tile.photo.focalPoint ?? "center" }}
        />
      </div>

      {/* The collection name, under the picture rather than laid across it.
          The reference can set white type over its photographs because they
          are dark edge to edge; on a pale panel there is no one colour that
          reads over both the off-white around the figure and the near-black
          garment in the middle of it. Set in the same letterspaced caps as
          the line above the tiles, so the section reads as one piece. */}
      <span className="font-sans mt-4 block text-center text-[10px] uppercase leading-relaxed tracking-[0.3em] text-[#1a1a1a] transition-opacity duration-300 group-hover:opacity-60 sm:text-[11px] md:text-xs">
        {tile.label}
        {/* The name in its own script, at normal letterspacing — see
            `nativeLabel` in lib/home/category-listing.ts. `dir="rtl"` so a
            right-to-left name and its brackets sit the way its readers write
            them. */}
        {tile.nativeLabel ? (
          <>
            {" ("}
            <span dir="rtl" className="tracking-normal">
              {tile.nativeLabel}
            </span>
            {")"}
          </>
        ) : null}
      </span>
    </Link>
  )
}

export function CategoryListingSection({
  listing = CATEGORY_LISTING,
}: {
  listing?: CategoryListing
}) {
  // A heading with nothing under it reads as a broken page, so an empty list
  // means no section at all and the film runs straight into Our Story.
  if (listing.tiles.length === 0) return null

  return (
    <section data-theme="light" className="bg-white py-16 md:py-24">
      {/* Wider than the rest of the page on purpose. The other sections are
          held to max-w-7xl, but those put two or three cards in a row; four
          portrait tiles inside the same width come out narrow enough that the
          embroidery stops reading, so this one runs closer to the edges of a
          large screen and keeps the tiles the size they were when there were
          only two of them. */}
      <div className="mx-auto w-full max-w-[1600px] px-6 md:px-10">
        {/* The line above the tiles. A heading rather than a paragraph: it
            names the section, so it belongs in the page's outline. */}
        <h2 className="font-sans text-center text-[10px] uppercase tracking-[0.35em] text-[#1a1a1a] sm:text-[11px] md:text-xs">
          {listing.eyebrow}
        </h2>

        {/* One row of tiles on a wide screen, so the whole collection is read
            at a glance rather than scrolled past. It folds as the screen
            narrows: four across from the large breakpoint, two to a row in
            between, and stacked on a phone, where a portrait tile at a
            quarter of the width would be too narrow for the figure to read.
            The gutter stays the generous one the reference keeps. */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:mt-12 md:gap-6 lg:grid-cols-4">
          {listing.tiles.map((tile) => (
            <CategoryTileLink key={tile.label} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  )
}

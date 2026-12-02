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
      // The whole photograph is the link, as in the reference — there is no
      // separate button to aim at. `group` lets the picture answer a hover on
      // any part of the tile.
      className="group relative block aspect-[3/4] w-full overflow-hidden bg-[#0C0B0A]"
    >
      <Image
        src={tile.photo.src}
        alt={tile.photo.alt}
        fill
        // Two tiles side by side from the small breakpoint up, so each one is
        // about half the viewport there; below that they stack and each one
        // is the full width.
        sizes="(max-width: 640px) 100vw, 50vw"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        // Which part of the shot survives the crop — see `focalPoint` in
        // lib/home/category-listing.ts. Falls back to the middle.
        style={{ objectPosition: tile.photo.focalPoint ?? "center" }}
      />

      {/* The reference lays white type straight onto the photograph and just
          about gets away with it, because both of its shots happen to be dark
          in the middle. These tiles have to hold whatever campaign shot is
          dropped in next, so a wash across the middle of the frame guarantees
          the word stays legible. It is faint enough to read as light on the
          picture rather than as a panel over it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-transparent"
      />

      {/* The collection name, centred on the frame as the reference sets it.
          Padded in from the edges so a name long enough to wrap breaks onto a
          second line well inside the picture rather than running to the very
          edge of the tile. */}
      <span className="font-sans absolute inset-0 flex items-center justify-center px-6 text-center text-[11px] uppercase leading-relaxed tracking-[0.3em] text-white drop-shadow-sm sm:text-xs md:text-sm">
        {tile.label}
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
      <div className="mx-auto w-full max-w-6xl px-6 md:px-8">
        {/* The line above the tiles. A heading rather than a paragraph: it
            names the section, so it belongs in the page's outline. */}
        <h2 className="font-sans text-center text-[10px] uppercase tracking-[0.35em] text-[#1a1a1a] sm:text-[11px] md:text-xs">
          {listing.eyebrow}
        </h2>

        {/* Stacked on a phone, where two portrait tiles side by side would
            each be too narrow for the figure to read; side by side from the
            small breakpoint up, with the generous gutter the reference keeps
            between them. */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 md:mt-12 md:gap-6">
          {listing.tiles.map((tile) => (
            <CategoryTileLink key={tile.label} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  )
}

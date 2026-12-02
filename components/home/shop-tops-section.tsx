import Image from "next/image"
import Link from "next/link"
import type { ShopTopsTile } from "@/lib/home/get-shop-tops-tiles"

/**
 * "Shop tops": the two doors on the home page — Shirts and Hoodies (deck
 * slides 5–6).
 *
 * Built to the approved prototype: a light section with the heading set left,
 * and two wide, short tiles. Each tile is a photo with the category name and
 * its collections written across the bottom left, and a pill button on the
 * bottom right. No product counts and no Bottoms entry — Bottoms is already a
 * "Coming soon" pill in the header, and repeating it here would give an empty
 * category the same weight as the drop.
 *
 * This replaced a block that looped over every top-level category, which meant
 * it rendered Tops and Bottoms: one door onto everything, and one onto a
 * collection with nothing to sell.
 *
 * A server component on purpose. The photo growing on hover is pure CSS, so
 * there is no reason to ship any JavaScript for this section.
 *
 * `data-theme="light"` is how the header knows to paint itself dark while this
 * section is the one under it — see `components/layout/site-header.tsx`.
 */

/** The pill button, which has to read against whatever is behind it. */
function ShopTopsTileButton({ tile }: { tile: ShopTopsTile }) {
  // On a photo the pill is white with black text; on the beige placeholder it
  // is the other way round. Either way it is only painted to look like a
  // button — the whole tile is the link, so a real <button> or <a> here would
  // nest one interactive element inside another.
  const pillColors =
    tile.tone === "onPhoto"
      ? "bg-white text-black group-hover:bg-[#B8960C] group-hover:text-white"
      : "bg-[#1a1a1a] text-white group-hover:bg-[#B8960C]"

  return (
    <span
      className={`font-sans inline-flex shrink-0 items-center justify-center rounded-full px-7 py-3 text-sm transition-colors duration-300 ${pillColors}`}
    >
      {tile.actionLabel}
    </span>
  )
}

function ShopTopsTileLink({ tile }: { tile: ShopTopsTile }) {
  const isOnPhoto = tile.tone === "onPhoto"

  return (
    <Link
      href={tile.href}
      // `group` lets the photo and the pill react to a hover anywhere on the
      // tile, rather than only where the pointer actually is.
      className="group relative flex min-h-[240px] flex-col justify-end overflow-hidden rounded-sm md:min-h-[250px]"
    >
      {tile.photo ? (
        <>
          {/* Two crops of the same photo, one per shape of screen. Each is
              hidden at the other's width, so only one ever downloads. */}
          <Image
            src={tile.photo.desktopSrc}
            alt={tile.photo.alt}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="hidden object-cover object-center transition-transform duration-700 group-hover:scale-105 md:block"
          />
          <Image
            src={tile.photo.mobileSrc}
            alt={tile.photo.alt}
            fill
            sizes="100vw"
            className="object-cover object-center transition-transform duration-700 group-hover:scale-105 md:hidden"
          />
          {/* Darkest along the bottom, where the words sit, and clear at the
              top so the garment is still the first thing you see. */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        </>
      ) : (
        /* No photo yet. Rather than a grey box, this is the placeholder the
           design uses, saying which photo the tile is waiting for. It is the
           one state a developer should expect to see disappear on its own, as
           soon as the category or its products have an image. */
        <div className="absolute inset-0 flex items-center justify-center bg-[#EDE8E0] px-6">
          <p className="font-sans text-center text-xs text-black/40">
            {tile.awaitedPhotoDescription}
          </p>
        </div>
      )}

      {/* The words and the pill: stacked on a phone, shoulder to shoulder from
          the tablet up, with the pill pushed to the far edge. */}
      <div className="relative flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between md:p-8">
        <div>
          <h3
            className={`font-serif text-2xl font-light md:text-3xl ${
              isOnPhoto ? "text-white" : "text-[#1a1a1a]"
            }`}
          >
            {tile.name}
          </h3>
          <p
            className={`font-sans mt-1.5 text-[13px] font-light ${
              isOnPhoto ? "text-white/75" : "text-black/55"
            }`}
          >
            {tile.subtitle}
          </p>
        </div>

        <ShopTopsTileButton tile={tile} />
      </div>
    </Link>
  )
}

export function ShopTopsSection({ tiles }: { tiles: ShopTopsTile[] }) {
  return (
    <section data-theme="light" className="bg-white py-16 md:py-20">
      <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
        <h2 className="font-serif text-3xl font-light text-[#1a1a1a] md:text-4xl">
          Shop tops
        </h2>

        {/* Side by side from the tablet up, stacked on a phone. */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:mt-8 md:grid-cols-2">
          {tiles.map((tile) => (
            <ShopTopsTileLink key={tile.id} tile={tile} />
          ))}
        </div>
      </div>
    </section>
  )
}

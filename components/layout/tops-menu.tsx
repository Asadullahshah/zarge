"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import {
  ALL_TOPS_HREF,
  NAVIGATION_CATEGORY_SLUGS,
  type NavigationProduct,
  type NavigationTree,
} from "@/lib/navigation/navigation-types"
import { groupHoodiesByStyle } from "@/lib/hoodies/hoodie-drop"
import { HOODIES_HREF, hoodieHref } from "@/lib/hoodies/hoodie-filters"

/**
 * The Tops mega menu and the Bottoms "coming soon" entry (deck slide 7, and
 * slide 4 markers 1–2).
 *
 * Everything in the store is meant to be one click away from here, so the panel
 * lists individual products, not just categories.
 *
 * Three components are exported: `TopsMenu` (the desktop hover panel),
 * `BottomsLink` (shared by both layouts) and `TopsMenuMobile` (the accordion).
 */

const ZARGE_GOLD = "#B8960C"

/** How long the panel stays open after the pointer leaves, in milliseconds. */
const PANEL_CLOSE_DELAY_MS = 150

/**
 * One product line inside the panel.
 *
 * An unreleased product renders as a `<span>`, not a disabled link, so there is
 * nothing to click, tab into, or open in a new tab.
 */
function MenuProductItem({
  product,
  isNewest,
}: {
  product: NavigationProduct
  isNewest?: boolean
}) {
  if (product.isComingSoon) {
    return (
      <li>
        <span
          aria-disabled="true"
          className="flex cursor-default items-center gap-2 py-1.5 text-sm text-black/35"
        >
          {product.name}
          <span className="text-[10px] uppercase tracking-[0.2em] text-black/30">Coming soon</span>
        </span>
      </li>
    )
  }

  return (
    <li>
      <Link
        href={`/product/${product.slug}`}
        className="flex items-center gap-2 py-1.5 text-sm text-black/70 transition-colors hover:text-black"
      >
        {product.name}
        {isNewest && (
          <span className="text-[10px] uppercase tracking-[0.2em]" style={{ color: ZARGE_GOLD }}>
            New
          </span>
        )}
      </Link>
    </li>
  )
}

/**
 * A column heading inside the panel — "Shirts" or "Hoodies".
 *
 * Becomes a link only once that category page exists, so the menu never offers
 * a route that would 404.
 */
function MenuSectionHeading({ label, href }: { label: string; href?: string }) {
  const headingClassName = "text-xs font-bold uppercase tracking-[0.25em] text-black"

  return href ? (
    <Link href={href} className={`${headingClassName} transition-opacity hover:opacity-60`}>
      {label}
    </Link>
  ) : (
    <span className={headingClassName}>{label}</span>
  )
}

/** The Shirts and Hoodies columns, shared by the desktop panel and the mobile accordion. */
function TopsMenuSections({ navigationTree }: { navigationTree: NavigationTree }) {
  // Only the shirts are read from the catalogue. The hoodies column is served
  // from the drop file — see the comment over that column below.
  const { shirtCollections, hasShirtsCategory } = navigationTree

  // Split into Embroidered and Plain so the hoodies column reads the way the
  // shirts column does — a heading per collection, its pieces beneath it —
  // rather than as one flat run of four names.
  const hoodieStyleGroups = groupHoodiesByStyle()

  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
      {/* SHIRTS — split into its two collections, each listing its own shirts */}
      {shirtCollections.length > 0 && (
        <div className="min-w-[200px]">
          <MenuSectionHeading
            label="Shirts"
            href={hasShirtsCategory ? `/category/${NAVIGATION_CATEGORY_SLUGS.SHIRTS}` : undefined}
          />
          <div className="mt-4 flex flex-col gap-5">
            {shirtCollections.map((collection) => (
              <div key={collection.slug}>
                <Link
                  href={`/category/${collection.slug}`}
                  className="text-[11px] uppercase tracking-[0.2em] text-black/50 transition-colors hover:text-black"
                >
                  {collection.name}
                </Link>
                {collection.products.length > 0 && (
                  <ul className="mt-1">
                    {collection.products.map((product) => (
                      <MenuProductItem key={product.slug} product={product} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOODIES
          Listed from `lib/hoodies/hoodie-drop.ts` rather than from the
          navigation tree, because that is where the hoodie pages themselves
          read from: the drop is sold on pre-order and is not in the catalogue,
          so a menu built from the catalogue would either be empty — which is
          what it was, reading "the winter drop lands soon" — or link to
          `/product/<slug>` pages that do not exist. When the drop is entered
          in the admin panel, this column and those pages move back to the
          catalogue together. */}
      <div className="min-w-[200px]">
        <MenuSectionHeading label="Hoodies" href={HOODIES_HREF} />
        <div className="mt-4 flex flex-col gap-5">
          {hoodieStyleGroups.map((group) => (
            <div key={group.style}>
              {/* The style's own heading, set and spaced exactly like a shirt
                  collection's, and linking to the listing page already
                  filtered to it. */}
              <Link
                href={group.href}
                className="text-[11px] uppercase tracking-[0.2em] text-black/50 transition-colors hover:text-black"
              >
                {group.label}
              </Link>
              <ul className="mt-1">
                {group.hoodies.map((hoodie) => (
                  <li key={hoodie.slug}>
                    <Link
                      href={hoodieHref(hoodie.slug)}
                      className="flex items-center gap-2 py-1.5 text-sm text-black/70 transition-colors hover:text-black"
                    >
                      {hoodie.name}
                      <span
                        className="text-[10px] uppercase tracking-[0.2em]"
                        style={{ color: ZARGE_GOLD }}
                      >
                        Pre-order
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/** The "view all tops" link that closes both layouts of the menu (slide 7, marker 5). */
function ViewAllTopsLink() {
  return (
    <Link
      href={ALL_TOPS_HREF}
      className="text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-60"
      style={{ color: ZARGE_GOLD }}
    >
      View all tops
    </Link>
  )
}

/* ------------------------------------------------------------------ desktop */

export function TopsMenu({
  navigationTree,
  triggerClassName = "",
}: {
  navigationTree: NavigationTree
  triggerClassName?: string
}) {
  const [isPanelOpen, setIsPanelOpen] = useState(false)
  const closePanelTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  // Hover and keyboard focus both open the panel on their own, so the click or
  // Enter that follows must not close it again — the menu would flash open and
  // shut under the pointer, and Enter would appear to do nothing.
  const wasOpenedWithoutClicking = useRef(false)

  const openPanel = (withoutClicking = false) => {
    if (closePanelTimer.current) {
      clearTimeout(closePanelTimer.current)
      closePanelTimer.current = null
    }
    wasOpenedWithoutClicking.current = withoutClicking
    setIsPanelOpen(true)
  }

  /** Small delay so crossing the gap between the trigger and the panel doesn't close it. */
  const schedulePanelClose = () => {
    if (closePanelTimer.current) clearTimeout(closePanelTimer.current)
    closePanelTimer.current = setTimeout(() => setIsPanelOpen(false), PANEL_CLOSE_DELAY_MS)
  }

  const handleTriggerClick = () => {
    if (isPanelOpen && wasOpenedWithoutClicking.current) {
      // Swallow the first click or Enter after hover/focus; a second one closes.
      wasOpenedWithoutClicking.current = false
      return
    }
    setIsPanelOpen((wasOpen) => !wasOpen)
  }

  const handleFocusLeavingMenu = (event: React.FocusEvent<HTMLDivElement>) => {
    // Close once focus has left the trigger *and* the panel.
    const focusMovedOutside = !menuRef.current?.contains(event.relatedTarget as Node | null)
    if (focusMovedOutside) setIsPanelOpen(false)
  }

  return (
    <div
      ref={menuRef}
      className="relative"
      onMouseEnter={() => openPanel(true)}
      onMouseLeave={schedulePanelClose}
      onFocus={() => openPanel(true)}
      onBlur={handleFocusLeavingMenu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isPanelOpen) setIsPanelOpen(false)
      }}
    >
      <button
        type="button"
        aria-expanded={isPanelOpen}
        aria-haspopup="true"
        onClick={handleTriggerClick}
        className={`flex items-center gap-1 transition-colors duration-300 ${triggerClassName}`}
      >
        Tops
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${isPanelOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isPanelOpen && (
        <div className="absolute left-1/2 top-full -translate-x-1/2 pt-4">
          <div className="bg-white px-8 py-8 shadow-lg">
            <TopsMenuSections navigationTree={navigationTree} />
            <div className="mt-8 border-t border-black/10 pt-4">
              <ViewAllTopsLink />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

/** Bottoms: visible, so customers know it is coming, but not a link (slide 4, marker 2). */
export function BottomsLink({ className = "" }: { className?: string }) {
  return (
    <span
      aria-disabled="true"
      className={`flex cursor-default items-center gap-2 opacity-60 ${className}`}
    >
      Bottoms
      <span className="text-[10px] uppercase tracking-[0.2em]">Coming soon</span>
    </span>
  )
}

/* ------------------------------------------------------------------- mobile */

export function TopsMenuMobile({
  navigationTree,
  onProductSelected,
}: {
  navigationTree: NavigationTree
  /** Closes the whole mobile menu once a link inside the accordion is tapped. */
  onProductSelected: () => void
}) {
  const [isAccordionOpen, setIsAccordionOpen] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        aria-expanded={isAccordionOpen}
        onClick={() => setIsAccordionOpen((wasOpen) => !wasOpen)}
        className="flex items-center gap-2 text-left text-2xl font-light uppercase tracking-widest"
        style={{ color: "#1a1a1a" }}
      >
        Tops
        <ChevronDown
          className={`h-5 w-5 transition-transform duration-200 ${
            isAccordionOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isAccordionOpen && (
        <div
          className="flex flex-col gap-6 border-l-2 pl-4"
          style={{ borderColor: "#d4d4d4" }}
          onClick={(event) => {
            const aLinkWasTapped = Boolean((event.target as HTMLElement).closest("a"))
            if (aLinkWasTapped) onProductSelected()
          }}
        >
          <TopsMenuSections navigationTree={navigationTree} />
          <ViewAllTopsLink />
        </div>
      )}
    </div>
  )
}

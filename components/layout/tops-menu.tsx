"use client"

import Link from "next/link"
import { useRef, useState } from "react"
import { ChevronDown } from "lucide-react"
import { ALL_TOPS_HREF, NAV_CATEGORY_SLUGS, type NavProduct, type NavTree } from "@/lib/navigation"

/**
 * The Tops mega menu and the Bottoms "coming soon" entry (deck slide 7, and
 * slide 4 markers 1–2).
 *
 * Everything in the store is meant to be one click away from here, so the panel
 * lists products, not just categories.
 */

const GOLD = "#B8960C"

/** A product line inside the panel. Unreleased items are not links. */
function ProductLine({ product, isNew }: { product: NavProduct; isNew?: boolean }) {
  if (product.comingSoon) {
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
        {isNew && (
          <span
            className="text-[10px] uppercase tracking-[0.2em]"
            style={{ color: GOLD }}
          >
            New
          </span>
        )}
      </Link>
    </li>
  )
}

function PanelHeading({
  label,
  href,
}: {
  label: string
  href?: string
}) {
  const className = "text-xs font-bold uppercase tracking-[0.25em] text-black"
  // Only link when the category page actually exists, so the menu never offers a 404.
  return href ? (
    <Link href={href} className={`${className} transition-opacity hover:opacity-60`}>
      {label}
    </Link>
  ) : (
    <span className={className}>{label}</span>
  )
}

/** The panel body, shared by desktop and mobile. */
function TopsPanelContent({ tree }: { tree: NavTree }) {
  const { shirtCollections, hoodies, hasShirtsCategory, hasHoodiesCategory } = tree

  // The newest live hoodie carries the "New" badge (slide 7, marker 3).
  // `hoodies` arrives newest-first.
  const newestLiveHoodieSlug = hoodies.find((h) => !h.comingSoon)?.slug

  return (
    <div className="flex flex-col gap-8 sm:flex-row sm:gap-12">
      {/* SHIRTS — split into its two collections, each listing its own shirts */}
      {shirtCollections.length > 0 && (
        <div className="min-w-[200px]">
          <PanelHeading
            label="Shirts"
            href={hasShirtsCategory ? `/category/${NAV_CATEGORY_SLUGS.SHIRTS}` : undefined}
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
                      <ProductLine key={product.slug} product={product} />
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* HOODIES */}
      <div className="min-w-[200px]">
        <PanelHeading
          label="Hoodies"
          href={hasHoodiesCategory ? `/category/${NAV_CATEGORY_SLUGS.HOODIES}` : undefined}
        />
        {hoodies.length > 0 ? (
          <ul className="mt-4">
            {hoodies.map((product) => (
              <ProductLine
                key={product.slug}
                product={product}
                isNew={product.slug === newestLiveHoodieSlug}
              />
            ))}
          </ul>
        ) : (
          // Deliberate empty state: the hoodie drop has no products yet.
          <p className="mt-4 max-w-[180px] text-sm leading-6 text-black/40">
            The winter drop lands soon.
          </p>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ desktop */

export function TopsMenu({
  tree,
  triggerClassName = "",
}: {
  tree: NavTree
  triggerClassName?: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  // Hover and keyboard focus both open the panel on their own, so the click or
  // Enter that follows must not close it again — the menu would flash open and
  // shut under the pointer, and Enter would appear to do nothing.
  const openedPassively = useRef(false)

  const open = (passively = false) => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    openedPassively.current = passively
    setIsOpen(true)
  }

  const handleTriggerClick = () => {
    if (isOpen && openedPassively.current) {
      // Swallow the first click after hover or focus; a second one closes.
      openedPassively.current = false
      return
    }
    setIsOpen((wasOpen) => !wasOpen)
  }

  // Small delay so crossing the gap between trigger and panel doesn't close it.
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setIsOpen(false), 150)
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => open(true)}
      onMouseLeave={scheduleClose}
      onFocus={() => open(true)}
      onBlur={(event) => {
        // Close once focus leaves the trigger *and* the panel.
        if (!containerRef.current?.contains(event.relatedTarget as Node | null)) {
          setIsOpen(false)
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isOpen) {
          setIsOpen(false)
        }
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-haspopup="true"
        onClick={handleTriggerClick}
        className={`flex items-center gap-1 transition-colors duration-300 ${triggerClassName}`}
      >
        Tops
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div className="absolute left-1/2 top-full -translate-x-1/2 pt-4">
          <div className="bg-white px-8 py-8 shadow-lg">
            <TopsPanelContent tree={tree} />
            <div className="mt-8 border-t border-black/10 pt-4">
              <Link
                href={ALL_TOPS_HREF}
                className="text-xs uppercase tracking-[0.25em] transition-opacity hover:opacity-60"
                style={{ color: GOLD }}
              >
                View all tops
              </Link>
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
  tree,
  onNavigate,
}: {
  tree: NavTree
  onNavigate: () => void
}) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 text-left text-2xl font-light uppercase tracking-widest"
        style={{ color: "#1a1a1a" }}
      >
        Tops
        <ChevronDown
          className={`h-5 w-5 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isOpen && (
        <div
          className="flex flex-col gap-6 border-l-2 pl-4"
          style={{ borderColor: "#d4d4d4" }}
          onClick={(event) => {
            // Close the whole mobile menu when a real link is tapped.
            if ((event.target as HTMLElement).closest("a")) onNavigate()
          }}
        >
          <TopsPanelContent tree={tree} />
          <Link
            href={ALL_TOPS_HREF}
            className="text-xs uppercase tracking-[0.25em]"
            style={{ color: GOLD }}
          >
            View all tops
          </Link>
        </div>
      )}
    </div>
  )
}

"use client"

import Link from "next/link"
import Image from "next/image"
import { Menu, X, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartButton } from "@/components/cart/cart-button"
import { SearchModal } from "@/components/search/search-modal"
import { useState, useEffect, useRef } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import { PromoBanner } from "./promo-banner"
import { TopsMenu, BottomsLink, TopsMenuMobile } from "./tops-menu"
import { EMPTY_NAVIGATION_TREE, type NavigationTree } from "@/lib/navigation/navigation-types"
import { headerFloatsOverHero } from "@/lib/navigation/header-overlay-routes"

/**
 * Search is hidden for now.
 *
 * The icon, its modal and the state behind them are all still here and still
 * wired up — only the rendering is gated — so bringing search back is a change
 * to this one flag rather than rebuilding the feature.
 */
const SEARCH_ENABLED = false

/**
 * The site header, in two rows.
 *
 * The top row is search on the left (while SEARCH_ENABLED), the logo centred,
 * and the cart on the right. The nav links sit on their own row underneath, centred — which is what
 * gives the brand its space, since a logo squeezed between links reads like a
 * utility bar rather than a shopfront.
 *
 * On phones the second row is dropped and the links move into the full-screen
 * menu behind the hamburger: six centred links do not survive a 375px screen.
 */

export function SiteHeader({
  bannerEnabled = false,
  bannerMessage = "",
  navigationTree = EMPTY_NAVIGATION_TREE,
}: {
  bannerEnabled?: boolean
  bannerMessage?: string
  navigationTree?: NavigationTree
}) {
  const pathname = usePathname()
  // Some pages open with a full-bleed photograph that runs up behind this
  // header rather than starting below it — the home page and the story page.
  // On those the header goes transparent and reads the section underneath it
  // to decide whether to wear light or dark text.
  const overHero = headerFloatsOverHero(pathname)
  const isCheckoutPage = pathname.startsWith("/checkout")

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(overHero)
  const headerRef = useRef<HTMLElement>(null)
  const stickyHeaderRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  /**
   * Publish the header's real height as --site-header-height.
   *
   * The home page hero sits under the header rather than below it, and pulls
   * itself up by this much. Measuring beats hard-coding: the header is one row
   * on phones and two from md up, and it grows again when the promo banner is
   * switched on — a number written into the hero's styles would be wrong after
   * any of that. `offsetHeight` is used rather than the bounding box because
   * the header slides out of view on scroll, and a transform would skew the
   * measurement.
   */
  useEffect(() => {
    const stickyHeader = stickyHeaderRef.current
    if (!stickyHeader) return

    const publishHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--site-header-height",
        `${stickyHeader.offsetHeight}px`
      )
    }

    publishHeaderHeight()

    const observer = new ResizeObserver(publishHeaderHeight)
    observer.observe(stickyHeader)
    return () => observer.disconnect()
  }, [bannerEnabled])

  // Scroll — slide the header away going down, bring it back coming up.
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY
      if (currentScrollY < 10) {
        setVisible(true)
      } else if (currentScrollY < lastScrollY) {
        setVisible(true)
      } else {
        setVisible(false)
      }
      setLastScrollY(currentScrollY)
    }
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [lastScrollY])

  // Scroll — where the header sits over the content it reads the section
  // underneath and flips between light and dark text.
  useEffect(() => {
    if (!overHero) {
      setIsDark(false)
      return
    }

    const matchSectionTheme = () => {
      // Measured rather than hard-coded: this header is two rows tall on
      // desktop and one on mobile, and it grows again with the promo banner.
      const headerBottom = headerRef.current?.getBoundingClientRect().bottom ?? 64
      const sections = document.querySelectorAll("[data-theme]")
      let currentTheme = "dark"

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= headerBottom && rect.bottom >= headerBottom) {
          currentTheme = section.getAttribute("data-theme") || "dark"
        }
      })

      setIsDark(currentTheme === "dark")
    }

    window.addEventListener("scroll", matchSectionTheme, { passive: true })
    matchSectionTheme()

    return () => window.removeEventListener("scroll", matchSectionTheme)
  }, [overHero])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "unset"
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [mobileMenuOpen])

  // Colour tokens — light text over the hero, dark text over pale sections.
  const textColor = isDark ? "text-[#F5F5F0]" : "text-black"
  const hoverColor = isDark ? "hover:text-white" : "hover:text-black/60"
  const dropShadow = isDark ? "drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" : ""
  const logoClass = isDark ? "brightness-0 invert" : "brightness-0"
  const iconClass = isDark
    ? "text-[#F5F5F0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] hover:bg-white/10 hover:text-white"
    : "text-black hover:bg-black/10 hover:text-black"
  const cartClass = isDark
    ? "[&_button]:text-[#F5F5F0] [&_button]:drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] [&_button]:hover:bg-white/10 [&_button]:hover:text-white"
    : "[&_button]:text-black [&_button]:hover:bg-black/10 [&_button]:hover:text-black"

  const headerBg = overHero ? "bg-transparent" : "bg-white"

  /** Every link on the nav row shares this: small, spaced-out capitals. */
  const navLinkClass = `text-xs uppercase tracking-[0.2em] transition-colors duration-300 ${textColor} ${hoverColor} ${dropShadow}`

  return (
    <>
      <div
        ref={stickyHeaderRef}
        className={`sticky top-0 z-[60] transition-transform duration-300 ${
          visible ? "translate-y-0" : "-translate-y-full"
        }`}
      >
        {bannerEnabled && <PromoBanner message={bannerMessage} />}

        <header ref={headerRef} className={headerBg}>
          {/* ── Row one: search · logo · cart ── */}
          <div className="w-full px-4">
            <div className="relative flex h-20 items-center justify-between">

              {/* Left: search, plus the hamburger on phones */}
              <div className="flex items-center gap-1">
                {SEARCH_ENABLED && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Search products"
                    onClick={() => setSearchOpen(true)}
                    className={`transition-colors duration-300 ${iconClass}`}
                  >
                    <Search className="h-5 w-5" />
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                  className={`md:hidden transition-colors duration-300 ${iconClass}`}
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
              </div>

              {/* Centre: the logo, centred on the row rather than squeezed beside links */}
              <Link
                href="/"
                className="absolute left-1/2 -translate-x-1/2 transition-opacity hover:opacity-90"
              >
                <Image
                  src="/img/Zarge.png"
                  alt="Zargé Logo"
                  width={168}
                  height={48}
                  // Smaller on phones, where the search and menu icons crowd it.
                  className={`h-auto w-[118px] object-contain transition-all duration-300 sm:w-[152px] md:w-[172px] ${logoClass}`}
                  priority
                />
              </Link>

              {/* Right: cart */}
              <div className="relative z-[61] flex items-center">
                {!isCheckoutPage && (
                  <div className={`transition-colors duration-300 ${cartClass}`}>
                    <CartButton />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Row two: the nav links, desktop only ──
              Six links of wide-tracked capitals crowd a laptop width at
              gap-10, so the row starts tighter and opens up on wide screens. */}
          <nav className="hidden w-full justify-center gap-8 pb-4 md:flex lg:gap-10">
            <TopsMenu
              navigationTree={navigationTree}
              triggerClassName={navLinkClass}
            />
            <BottomsLink className={`text-xs uppercase tracking-[0.2em] ${textColor} ${dropShadow}`} />
            <Link href="/#our-story" className={navLinkClass}>
              Brand
            </Link>
            <Link href="/contact" className={navLinkClass}>
              Contact
            </Link>
            {/* The two policies used to sit in a band at the foot of the home
                page, where a visitor only met them after scrolling the whole
                page — and never at all from a product page. Here they follow
                the visitor everywhere. Shortened from the pages' own titles
                because a nav link is read at a glance. */}
            <Link href="/exchange-policy" className={navLinkClass}>
              Returns &amp; Exchange
            </Link>
            <Link href="/shipping-policy" className={navLinkClass}>
              Shipping
            </Link>
          </nav>
        </header>
      </div>

      {SEARCH_ENABLED && (
        <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      )}

      {/* ── Mobile menu ── */}
      {mounted && mobileMenuOpen && createPortal(
        <div
          className="fixed inset-0 z-[70] overflow-y-auto md:hidden"
          style={{
            backgroundColor: "rgba(245, 242, 238, 0.95)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          <div className="flex justify-end px-4 pt-5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: "#1a1a1a" }}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="flex min-h-[80vh] flex-col justify-center px-10 py-6">
            <nav className="flex flex-col gap-8">
              <TopsMenuMobile
                navigationTree={navigationTree}
                onProductSelected={() => setMobileMenuOpen(false)}
              />

              <BottomsLink className="text-2xl font-light uppercase tracking-widest" />

              <Link
                href="/#our-story"
                className="text-2xl font-light uppercase tracking-widest"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Brand
              </Link>

              <Link
                href="/contact"
                className="text-2xl font-light uppercase tracking-widest"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>

              <Link
                href="/exchange-policy"
                className="text-2xl font-light uppercase tracking-widest"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Returns &amp; Exchange
              </Link>

              <Link
                href="/shipping-policy"
                className="text-2xl font-light uppercase tracking-widest"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Shipping
              </Link>
            </nav>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}

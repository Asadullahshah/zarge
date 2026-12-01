"use client"

import Link from "next/link"
import Image from "next/image"
import { Menu, X, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { CartButton } from "@/components/cart/cart-button"
import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"
import { PromoBanner } from "./promo-banner"
import { TopsMenu, BottomsLink, TopsMenuMobile } from "./tops-menu"
import { EMPTY_NAVIGATION_TREE, type NavigationTree } from "@/lib/navigation/navigation-types"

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
  const isHomePage = pathname === "/"
  const isCategoryPage = pathname.startsWith("/category/")
  const isCheckoutPage = pathname.startsWith("/checkout")

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [visible, setVisible] = useState(true)
  const [lastScrollY, setLastScrollY] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [isDark, setIsDark] = useState(isHomePage)

  useEffect(() => {
    setMounted(true)
  }, [])

  // Scroll — show/hide navbar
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

  // Scroll — detect which section the navbar is over (home page only)
  useEffect(() => {
    if (!isHomePage) {
      setIsDark(false)
      return
    }

    const getSectionTheme = () => {
      const navbarBottom = 64
      const sections = document.querySelectorAll("[data-theme]")
      let currentTheme = "dark" // default

      sections.forEach((section) => {
        const rect = section.getBoundingClientRect()
        if (rect.top <= navbarBottom && rect.bottom >= navbarBottom) {
          currentTheme = section.getAttribute("data-theme") || "dark"
        }
      })

      setIsDark(currentTheme === "dark")
    }

    window.addEventListener("scroll", getSectionTheme, { passive: true })
    // Run once on mount
    getSectionTheme()

    return () => window.removeEventListener("scroll", getSectionTheme)
  }, [isHomePage])

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "unset"
    return () => {
      document.body.style.overflow = "unset"
    }
  }, [mobileMenuOpen])

  // Color tokens
  const textColor = isDark ? "text-[#F5F5F0]" : "text-black"
  const hoverColor = isDark ? "hover:text-white" : "hover:text-black/60"
  const dropShadow = isDark ? "drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]" : ""
  const logoClass = isDark
    ? "brightness-0 invert"
    : "brightness-0"
  const iconClass = isDark
    ? "text-[#F5F5F0] drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] hover:bg-white/10 hover:text-white"
    : "text-black hover:bg-black/10 hover:text-black"
  const cartClass = isDark
    ? "[&_button]:text-[#F5F5F0] [&_button]:drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] [&_button]:hover:bg-white/10 [&_button]:hover:text-white"
    : "[&_button]:text-black [&_button]:hover:bg-black/10 [&_button]:hover:text-black"

  const headerBg = isHomePage ? "bg-transparent" : "bg-white"

  return (
    <>
      <div className={`sticky top-0 z-[60] transition-transform duration-300 ${
        visible ? "translate-y-0" : "-translate-y-full"
      }`}>
        {bannerEnabled && <PromoBanner message={bannerMessage} />}
        <header className={headerBg}>
        <div className="w-full px-4">
          <div className="relative flex h-16 items-center justify-between">

            {/* LOGO */}
            <Link href="/" className="shrink-0 transition-opacity hover:opacity-90">
              <Image
                src="/img/Zarge.png"
                alt="Zargé Logo"
                width={168}
                height={48}
                className={`mt-4 h-auto w-[140px] object-contain sm:w-[152px] md:w-[160px] transition-all duration-300 ${logoClass}`}
                priority
              />
            </Link>

            {/* NAV LINKS — desktop */}
            <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex">
              {/* The two doors: Tops opens the mega menu, Bottoms is coming soon */}
              <TopsMenu
                navigationTree={navigationTree}
                triggerClassName={`${textColor} ${hoverColor} ${dropShadow}`}
              />
              <BottomsLink className={`${textColor} ${dropShadow}`} />
              <Link
                href="/#our-story"
                className={`${textColor} ${hoverColor} ${dropShadow} transition-colors duration-300`}
              >
                Brand
              </Link>
              <Link
                href="/contact"
                className={`${textColor} ${hoverColor} ${dropShadow} transition-colors duration-300`}
              >
                Contact
              </Link>
            </nav>

            {/* RIGHT SIDE ACTIONS */}
            <div className="flex items-center gap-2 relative z-[61]">
              {!isCheckoutPage && (
                <div className={`transition-colors duration-300 ${cartClass}`}>
                  <CartButton />
                </div>
              )}
              <Button
                variant="ghost"
                size="icon"
                className={`md:hidden transition-colors duration-300 ${iconClass}`}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>

          </div>
        </div>
        </header>
      </div>

      {/* MOBILE MENU */}
      {mounted && mobileMenuOpen && createPortal(
        <div
          className="fixed inset-0 z-[70] overflow-y-auto md:hidden"
          style={{
            backgroundColor: "rgba(245, 242, 238, 0.95)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          {/* Close Button */}
          <div className="flex justify-end px-4 pt-5">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(false)}
              style={{ color: "#1a1a1a" }}
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
          
          <div className="flex flex-col justify-center min-h-[80vh] px-10 py-6">
            <nav className="flex flex-col gap-8">

              {/* The two doors, as an accordion rather than a hover panel */}
              <TopsMenuMobile
                navigationTree={navigationTree}
                onProductSelected={() => setMobileMenuOpen(false)}
              />

              <BottomsLink
                className="text-2xl uppercase tracking-widest font-light"
              />

              <Link
                href="/#our-story"
                className="text-2xl uppercase tracking-widest font-light"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Brand
              </Link>

              <Link
                href="/contact"
                className="text-2xl uppercase tracking-widest font-light"
                style={{ color: "#1a1a1a" }}
                onClick={() => setMobileMenuOpen(false)}
              >
                Contact
              </Link>

            </nav>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
import { SiteHeader } from "@/components/layout/site-header"
import { SiteFooter } from "@/components/layout/site-footer"
import { MiniCart } from "@/components/cart/mini-cart"
import { ScrollToHash } from "@/components/system/scroll-to-hash"
import { SmoothScroll } from "@/components/providers/smooth-scroll"
import { getPromoBanner } from "@/lib/store/get-promo-banner"
import { getCachedNavigationTree } from "@/lib/navigation/get-cached-navigation-tree"

/**
 * The chrome every shop page wears: the header with its mega menu, the footer,
 * the mini cart and smooth scrolling.
 *
 * This lives in a route group rather than in the root layout so that the admin
 * panel, which sits outside the group, simply never receives any of it. The
 * root layout used to work this out by reading the request's pathname, which
 * forced every page on the site to be rendered per request and made caching
 * impossible. Where a page sits in the folder tree answers the same question
 * for free.
 *
 * Both loads below are remembered between requests and thrown away by the
 * admin panel when they change. That matters more here than anywhere else on
 * the site: this layout wraps every shop page, so an uncached query here is a
 * query paid by every visitor to every page.
 */
export default async function StorefrontLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const [promoBanner, navigationTree] = await Promise.all([
    getPromoBanner(),
    getCachedNavigationTree(),
  ])

  return (
    <>
      <SiteHeader
        bannerEnabled={promoBanner.enabled}
        bannerMessage={promoBanner.message}
        navigationTree={navigationTree}
      />
      <ScrollToHash />
      <SmoothScroll enabled>
        <main className="flex flex-1 flex-col bg-white">{children}</main>
      </SmoothScroll>
      <SiteFooter />
      <MiniCart />
    </>
  )
}

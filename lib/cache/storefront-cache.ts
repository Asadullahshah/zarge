import { revalidatePath, revalidateTag } from "next/cache"

/**
 * Throwing away stored shop pages when the admin panel makes them wrong.
 *
 * Every shop page is now kept as a built copy and served from it. That is the
 * whole reason the site is quick, and it is also the whole risk: a stored copy
 * is a promise that nothing has changed since it was made. These functions are
 * how that promise gets broken on purpose.
 *
 * The rule for anyone adding an admin route: if it writes something a visitor
 * can see, it must call one of these before it returns. A write without a call
 * leaves the shop showing yesterday's answer, and nothing will warn you.
 *
 * Each call costs the next visitor to those pages one slow load while a fresh
 * copy is built. Everyone after them is served the new copy.
 */

/** Labels on the shared data the layout loads for every single page. */
export const STOREFRONT_CACHE_TAGS = {
  /** The Tops mega menu and the footer's collection links. */
  navigation: "storefront:navigation",

  /** The promo bar, which renders inside the layout on every page. */
  promoBanner: "storefront:promo-banner",

  /** Anything built from products: listings, product pages, the home page. */
  catalogue: "storefront:catalogue",
} as const

/**
 * The pages built from the catalogue.
 *
 * Listed as route patterns rather than real URLs so that one call covers every
 * product and every category, however many there are.
 */
const CATALOGUE_PAGES = [
  "/",
  "/tops",
  "/products",
  "/sale",
  "/category/[slug]",
  "/product/[slug]",
  "/tops/hoodies",
  "/tops/hoodies/[slug]",
] as const

/** A product, price, sale, stock flag or review changed. */
export function revalidateCatalogue() {
  revalidateTag(STOREFRONT_CACHE_TAGS.catalogue)
  for (const page of CATALOGUE_PAGES) {
    revalidatePath(page, "page")
  }
}

/**
 * Categories were added, renamed, reordered or removed.
 *
 * The menu is part of the layout, so this reaches further than the catalogue:
 * every stored page on the site carries a copy of it.
 */
export function revalidateNavigation() {
  revalidateTag(STOREFRONT_CACHE_TAGS.navigation)
  revalidatePath("/", "layout")
}

/**
 * The promo bar was switched on or off, or its wording changed.
 *
 * Same reach as the menu, and for the same reason.
 */
export function revalidatePromoBanner() {
  revalidateTag(STOREFRONT_CACHE_TAGS.promoBanner)
  revalidatePath("/", "layout")
}

/** The policy pages, the story text, or anything else written in the admin. */
export function revalidateSiteContent() {
  revalidatePath("/about", "page")
  revalidatePath("/exchange-policy", "page")
  revalidatePath("/shipping-policy", "page")
  revalidatePath("/", "page")
}

/**
 * Throw away every stored page on the site.
 *
 * For changes broad enough that working out the blast radius is not worth the
 * risk of getting it wrong.
 */
export function revalidateEntireStorefront() {
  revalidateTag(STOREFRONT_CACHE_TAGS.navigation)
  revalidateTag(STOREFRONT_CACHE_TAGS.promoBanner)
  revalidateTag(STOREFRONT_CACHE_TAGS.catalogue)
  revalidatePath("/", "layout")
}

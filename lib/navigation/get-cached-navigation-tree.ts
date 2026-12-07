import { unstable_cache } from "next/cache"
import { getNavigationTree } from "@/lib/navigation/get-navigation-tree"
import { STOREFRONT_CACHE_TAGS } from "@/lib/cache/storefront-cache"

/**
 * The navigation tree, remembered between requests.
 *
 * The menu renders in the header, which is on every page, and building it
 * costs three queries. Without this, every visitor to every page pays for all
 * three to rebuild a menu that changes a handful of times a year.
 *
 * It is thrown away whenever the admin panel touches a category or a product,
 * since those are the only things that appear in it.
 */
export const getCachedNavigationTree = unstable_cache(
  getNavigationTree,
  ["navigation-tree"],
  { tags: [STOREFRONT_CACHE_TAGS.navigation, STOREFRONT_CACHE_TAGS.catalogue] },
)

import { unstable_cache } from "next/cache"
import { sqlCacheable as sql } from "@/lib/db"
import { STOREFRONT_CACHE_TAGS } from "@/lib/cache/storefront-cache"

export type PromoBanner = {
  enabled: boolean
  message: string
}

const NO_BANNER: PromoBanner = { enabled: false, message: "" }

/**
 * The promo bar's current state, read straight from the database.
 *
 * Never throws: a database hiccup hides the bar rather than taking down every
 * page on the site, since this runs inside the layout.
 */
async function readPromoBanner(): Promise<PromoBanner> {
  try {
    const rows = await sql`SELECT enabled, message FROM site_settings WHERE key = 'promo_banner'`
    return {
      enabled: rows[0]?.enabled ?? false,
      message: rows[0]?.message ?? "",
    }
  } catch {
    return NO_BANNER
  }
}

/**
 * The same thing, remembered between requests.
 *
 * The bar renders inside the storefront layout, so without this every visitor
 * to every page would pay for this query. It is thrown away when the admin
 * panel changes the bar, which is the only thing that can make it wrong.
 */
export const getPromoBanner = unstable_cache(readPromoBanner, ["promo-banner"], {
  tags: [STOREFRONT_CACHE_TAGS.promoBanner],
})

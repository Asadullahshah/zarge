/**
 * Which pages let the site header float over their opening picture.
 *
 * Most pages start below the header: a white bar, then the content. A few
 * start with a full-bleed photograph that runs up *behind* the header
 * instead, so the logo and the links sit on the picture. Those pages are
 * listed here.
 *
 * Two things have to agree for that to work, and keeping the list in one
 * place is what keeps them in step:
 *
 *   1. The header reads this to drop its white background and to start
 *      watching the section behind it, so its text can flip between light
 *      and dark (see components/layout/site-header.tsx).
 *   2. The page's opening section pulls itself up by --site-header-height
 *      and tags itself with data-theme, so the header knows which palette
 *      to wear while that section is behind it.
 *
 * A page added here without step 2 gets a transparent header over a white
 * page — white text on white. The pairing is the whole point of the name.
 */
const ROUTES_WITH_HERO_UNDER_HEADER = ["/", "/about"] as const

export function headerFloatsOverHero(pathname: string): boolean {
  return (ROUTES_WITH_HERO_UNDER_HEADER as readonly string[]).includes(pathname)
}

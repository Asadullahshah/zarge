"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { trackPageView } from "@/lib/analytics/meta-pixel"

/**
 * Sends Meta one PageView for the page a visitor lands on and one for each page
 * they move to. Nothing else on the site sends PageView.
 *
 * Only the path counts as a page: changing a filter or a sort rewrites the
 * query string without going anywhere. The admin panel is left out, so staff
 * are not counted as shoppers.
 *
 * It must come before the page itself in the root layout. React runs effects in
 * that order, which puts PageView ahead of the page's own events.
 */
export function PixelTracker() {
  const pathname = usePathname()
  const lastTrackedPath = useRef<string | null>(null)

  useEffect(() => {
    if (lastTrackedPath.current === pathname) return
    lastTrackedPath.current = pathname

    const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/")
    if (!isAdminPage) trackPageView()
  }, [pathname])

  return null
}

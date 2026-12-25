import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "@/lib/auth"
import {
  CARD_CHECKOUT_COOKIE,
  CARD_CHECKOUT_MAX_AGE,
  isOrderNumber,
  ORDER_COOKIE_OPTIONS,
  ORDER_KEY_MAX_AGE,
  orderKeyCookieName,
} from "@/lib/orders/order-access-cookies"

/**
 * Takes the secret half of an order link out of the address and keeps it in a
 * cookie, then sends the browser on to the clean address. Left in the address,
 * it would be handed to every tracker and outside link on the page.
 *
 * Nothing is checked here. The pages check the cookie before showing an order.
 */
function moveOrderSecretToCookie(request: NextRequest): NextResponse | null {
  const url = request.nextUrl.clone()
  let cookie: { name: string; value: string; maxAge: number } | null = null

  const key = url.searchParams.get("key")
  const orderNumber = url.pathname.match(/^\/orders\/([^/]+)\/?$/)?.[1]
  if (key && orderNumber && isOrderNumber(orderNumber)) {
    url.searchParams.delete("key")
    cookie = { name: orderKeyCookieName(orderNumber), value: key, maxAge: ORDER_KEY_MAX_AGE }
  }

  const cardCheckoutId = url.searchParams.get("session_id")
  if (cardCheckoutId && url.pathname === "/checkout/success") {
    url.searchParams.delete("session_id")
    cookie = { name: CARD_CHECKOUT_COOKIE, value: cardCheckoutId, maxAge: CARD_CHECKOUT_MAX_AGE }
  }

  if (!cookie) return null
  const response = NextResponse.redirect(url)
  response.cookies.set(cookie.name, cookie.value, { ...ORDER_COOKIE_OPTIONS, maxAge: cookie.maxAge })
  return response
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Allow public API routes (non-admin)
  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/admin")) {
    return NextResponse.next()
  }

  const cleanOrderAddress = moveOrderSecretToCookie(request)
  if (cleanOrderAddress) return cleanOrderAddress

  // Allow access to login page
  if (pathname === "/admin/login") {
    return NextResponse.next()
  }

  // Protect all /admin routes (including /admin API routes)
  if (pathname.startsWith("/admin") || pathname.startsWith("/api/admin")) {
    const session = await auth()

    // If no session, redirect to login (for pages) or return 401 (for API)
    if (!session) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Unauthorized" },
          { status: 401 }
        )
      }
      const loginUrl = new URL("/admin/login", request.url)
      loginUrl.searchParams.set("callbackUrl", pathname)
      return NextResponse.redirect(loginUrl)
    }

    // If user is not an admin, redirect to home (for pages) or return 403 (for API)
    if (session.user?.role !== "ADMIN") {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Forbidden - Admin access required" },
          { status: 403 }
        )
      }
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
}

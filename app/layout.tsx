import type { Metadata } from "next"
import { Playfair_Display, Montserrat, Poppins } from "next/font/google"
// @ts-ignore
import "./globals.css"
import"./globals.css"
import { AuthProvider } from "@/components/providers/session-provider"
import { CartProvider } from "@/context/cart-context"
import { ErrorBoundaryWrapper } from "@/components/system/error-boundary-wrapper"
import { NetworkStatus } from "@/components/system/network-status"
import { PixelTracker } from "@/components/analytics/pixel-tracker"
import { IS_META_PIXEL_ENABLED, META_PIXEL_NOSCRIPT_HTML } from "@/lib/analytics/meta-pixel"
import { OrganizationSchema } from "@/components/seo/organization-schema"
import NextTopLoader from "nextjs-toploader"

const playfair = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
})

// The brand's own typeface, from the Zargé font sheet, and now the text face
// of the whole shop: Tailwind's `sans` resolves to it, so the body, every
// `font-sans` class and every unstyled run of text are set in it.
//
// It used to dress the home page's newest sections alone while the rest of the
// shop read in Inter. That is what made a shirt's page look like a different
// shop from the page that sent you to it.
//
// The weights are the ones the pages actually ask for — 200 for the extralight
// heading in Our Story, 700 for the bold product names — because a weight that
// is not loaded is one the browser smears on by hand.
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
})

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zargeofficial.com'),
  title: {
    default: "Wearable narratives stitched through embroidery | Zargé",
    template: "%s | Zargé"
  },
  description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
  verification: {
    google: "ICVw-HpAd12AmMTObkYGGwC8YnQ_YMCHCZLN0myCGyk",
  },
  keywords: [
    "premium clothing",
    "luxury fashion",
    "home essentials",
    "premium fashion",
    "formal wear",
    "semi-formal apparel",
    "premium home textiles",
    "luxury bedsheets",
    "premium quilts",
    "designer clothing",
    "high-end fashion",
    "premium home decor",
    "luxury clothing Pakistan",
    "premium fashion store",
    "home essentials store"
  ],
  authors: [{ name: "Zargé" }],
  creator: "Zargé",
  publisher: "Zargé",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zargeofficial.com',
    siteName: "Zargé",
    title: "Wearable narratives stitched through embroidery | Zargé",
    description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
    images: [
      {
        url: "/img/ICON WHT LOGO TRANSPARANT.png",
        width: 1200,
        height: 630,
        alt: "Zargé - Embroidered essentials",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wearable narratives stitched through embroidery | Zargé",
    description: "Zargé is embroidered essentials, not fast fashion. Oversized silhouettes in premium French Cotton Terry, where every stitch carries a story worn, not told.",
    images: ["/img/ICON WHT LOGO TRANSPARANT.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/favicon/favicon.ico", sizes: "any" },
    ],
    apple: [
      { url: "/favicon/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "manifest",
        url: "/favicon/site.webmanifest",
      },
    ],
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_SITE_URL || 'https://www.zargeofficial.com',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // Deliberately free of request-time APIs. Reading headers() here would opt
  // every route in the app into per-request rendering, because this layout
  // wraps all of them. Who gets the site chrome is decided by which route
  // group a page lives in, not by inspecting the URL.
  return (
    <html lang="en" className={`${playfair.variable} ${montserrat.variable} ${poppins.variable}`}>
      <body className={`${poppins.className} bg-white`}>
        {/* Before the page itself, so PageView is sent ahead of its events. */}
        <PixelTracker />
        {IS_META_PIXEL_ENABLED && (
          <noscript dangerouslySetInnerHTML={{ __html: META_PIXEL_NOSCRIPT_HTML }} />
        )}

        <NextTopLoader
          color="#B8960C"
          height={3}
          showSpinner={false}
          shadow="0 0 10px #B8960C,0 0 5px #B8960C"
          zIndex={1600}
        />

        <div className="relative z-10 flex min-h-screen flex-col">
          <OrganizationSchema />
          <ErrorBoundaryWrapper>
            <AuthProvider>
              <CartProvider>
                <NetworkStatus />
                {children}
              </CartProvider>
            </AuthProvider>
          </ErrorBoundaryWrapper>
        </div>

      </body>
    </html>
  )
}

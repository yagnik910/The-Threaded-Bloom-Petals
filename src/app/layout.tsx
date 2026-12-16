import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { BRAND } from "@/config/brand";
import { StoreProvider } from "@/context/StoreContext";
import { LenisProvider } from "@/components/providers/LenisProvider";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { FloatingWhatsApp } from "@/components/layout/FloatingWhatsApp";
import { QuickViewModal } from "@/components/ui/QuickViewModal";
import { FirstVisitWelcomeModal } from "@/components/ui/FirstVisitWelcomeModal";
import { PreloaderIntro } from "@/components/animations/PreloaderIntro";
import { CustomCursor } from "@/components/animations/CustomCursor";
import { FlyToCartOverlay } from "@/components/animations/FlyToCartOverlay";
import { RouteTransition } from "@/components/animations/RouteTransition";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} | Handcrafted Soy Candles & Fresh Flower Bouquets in ${BRAND.shortCity}`,
    template: `%s | ${BRAND.name}`,
  },
  description: `Light up every moment with small-batch soy wax candles and bouquets delivered across India, plus custom table decor in ${BRAND.tableDecorCity}.`,
  keywords: [
    "handcrafted soy candles India",
    "flower bouquet delivery all India",
    "scented candles gift box",
    "table decor Surat",
    "candle and flower combo",
    BRAND.name,
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: BRAND.name,
    title: `${BRAND.name} · Candles & Bouquets for Every Moment`,
    description: `Warm candlelight meets fresh blooms in ${BRAND.city}. Same-day delivery & bespoke gifting.`,
    images: [{ url: "/images/hero-real.jpg", width: 1200, height: 630, alt: BRAND.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} · Handcrafted Candles & Bouquets`,
    description: `Small-batch soy candles & farm-fresh flower bouquets delivered across ${BRAND.shortCity}.`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "Florist",
    name: BRAND.name,
    description:
      "Handcrafted 100% soy wax candles and fresh flower bouquets studio with same-day local delivery.",
    url: siteUrl,
    telephone: BRAND.phoneDisplayPrimary,
    address: {
      "@type": "PostalAddress",
      streetAddress: BRAND.stores[0].address,
      addressLocality: BRAND.shortCity,
      addressRegion: "Gujarat",
      postalCode: "395007",
      addressCountry: "IN",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: String(BRAND.rating),
      reviewCount: String(BRAND.happyCustomersCount),
    },
    priceRange: "₹299 - ₹3,999",
  };

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${playfair.variable} ${dmSans.variable}`}
    >
      <body className="min-h-screen bg-cream-100 text-charcoal-900 antialiased selection:bg-blush-200">
        <Script id="vp-refresh-guard" strategy="beforeInteractive">
          {`(function(){try{if("scrollRestoration"in window.history){window.history.scrollRestoration="manual";}window.scrollTo(0,0);var nav=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];var navType=nav?nav.type:"";var isBack=navType==="back_forward";var legacyReload=typeof performance.navigation!=="undefined"&&performance.navigation.type===1;var pending=false;try{pending=sessionStorage.getItem("vp_pending_reload")==="1";sessionStorage.removeItem("vp_pending_reload");}catch(e){}var isReload=navType==="reload"||legacyReload||(pending&&!isBack);var p=window.location.pathname||"/";var isAdmin=p.indexOf("/admin")===0;var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(isReload&&!isAdmin){try{sessionStorage.setItem("vp_force_intro_once","1");}catch(e){}if(p!=="/"){if(!reduced){document.documentElement.setAttribute("data-vp-preloading","1");}window.location.replace("/");return;}}if(!isAdmin&&!reduced&&(isReload||sessionStorage.getItem("vp_intro_seen")!=="1"||sessionStorage.getItem("vp_force_intro_once")==="1")){document.documentElement.setAttribute("data-vp-preloading","1");setTimeout(function(){document.documentElement.removeAttribute("data-vp-preloading");},1200);}if(isReload&&window.location.hash){window.history.replaceState(null,"",window.location.pathname+window.location.search);}window.scrollTo(0,0);}catch(e){}})();`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
        />
        <StoreProvider>
          <LenisProvider>
            <div className="grain-overlay pointer-events-none fixed inset-0 z-[5] opacity-60" />
            <PreloaderIntro />
            <CustomCursor />
            <FlyToCartOverlay />
            <Header />
            <main className="relative z-10 min-h-screen">
              <RouteTransition>{children}</RouteTransition>
            </main>
            <Footer />
            <CartDrawer />
            <QuickViewModal />
            <FirstVisitWelcomeModal />
            <FloatingWhatsApp />
          </LenisProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

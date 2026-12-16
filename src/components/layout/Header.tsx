"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  Flame,
  Flower2,
  Home,
  Menu,
  MessageCircle,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";
import { useStore } from "@/context/StoreContext";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/candles", label: "Candles" },
  { href: "/bouquets", label: "Bouquets" },
  { href: "/table-decor", label: "Table Decor" },
  { href: "/occasions", label: "Occasions" },
  { href: "/combos", label: "Gift Combos" },
  { href: "/our-story", label: "Our Story" },
  { href: "/stores", label: "Stores" },
];

export function Header() {
  const pathname = usePathname();
  const { cartCount, openCart, cartBounceKey } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 26,
    restDelta: 0.001,
  });

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (y > 140 && y > lastY + 8) {
        setHidden(true);
      } else if (y < lastY - 6 || y < 80) {
        setHidden(false);
      }
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setHidden(false);
  }, [pathname]);

  const isHomeHeroTop = pathname === "/" && !scrolled;

  return (
    <>
      {/* Thin scroll-progress bar at top */}
      <motion.div
        style={{ scaleX }}
        className="fixed left-0 right-0 top-0 z-[75] h-[3px] origin-left bg-gradient-to-r from-rose-dusty via-gold-400 to-rose-deep"
      />

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-[65] transition-all duration-300 ease-out",
          hidden && !mobileOpen ? "-translate-y-full" : "translate-y-0",
          isHomeHeroTop
            ? "bg-transparent py-5 text-cream-50"
            : "border-b border-charcoal-900/10 bg-cream-100/90 py-3 text-charcoal-900 shadow-sm backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Single Combined Circular Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="h-10 w-10 shrink-0 rounded-full border border-gold-400/50 object-cover shadow-sm transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
            />
            <div className="leading-none">
              <span className="font-serif text-base font-semibold tracking-wide sm:text-lg xl:text-xl">
                {BRAND.name}
              </span>
              <span
                className={cn(
                  "mt-0.5 block text-[9px] uppercase tracking-[0.22em] sm:text-[10px]",
                  isHomeHeroTop ? "text-cream-200/80" : "text-charcoal-500"
                )}
              >
                {BRAND.shortCity} · All-India Delivery
              </span>
            </div>
          </Link>

          {/* Desktop Navigation (xl+ for full inline links; lg tablets use clean hamburger to avoid crowding) */}
          <nav className="hidden items-center gap-5 xl:flex 2xl:gap-7" aria-label="Primary">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative py-1 text-sm font-medium transition-colors",
                    isHomeHeroTop
                      ? "text-cream-50/90 hover:text-white"
                      : "text-charcoal-700 hover:text-charcoal-900",
                    active && (isHomeHeroTop ? "text-white" : "text-rose-deep")
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 h-[1.5px] w-full origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100",
                      isHomeHeroTop ? "bg-gold-400" : "bg-rose-deep",
                      active && "scale-x-100"
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/custom-orders"
              className={cn(
                "hidden rounded-full border px-4 py-2 text-xs font-medium tracking-wide transition sm:inline-flex items-center gap-1.5",
                isHomeHeroTop
                  ? "border-cream-50/35 text-cream-50 hover:bg-cream-50/15"
                  : "border-charcoal-900/15 text-charcoal-800 hover:border-rose-dusty hover:text-rose-deep"
              )}
            >
              <Sparkles className="h-3.5 w-3.5 text-gold-400" />
              Custom Order
            </Link>

            <motion.button
              key={cartBounceKey}
              animate={cartBounceKey > 0 ? { scale: [1, 1.18, 0.94, 1] } : undefined}
              transition={{ duration: 0.4 }}
              type="button"
              data-cart-target="true"
              onClick={openCart}
              aria-label={`Open cart (${cartCount} items)`}
              className={cn(
                "relative flex h-10 w-10 items-center justify-center rounded-full border transition",
                isHomeHeroTop
                  ? "border-cream-50/30 bg-cream-50/10 text-cream-50 hover:bg-cream-50/20"
                  : "border-charcoal-900/15 bg-cream-50 text-charcoal-900 hover:border-rose-dusty"
              )}
            >
              <ShoppingBag className="h-4 w-4" />
              <AnimatePresence>
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-deep px-1 text-[10px] font-bold text-white shadow"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            <Link
              href="/candles"
              className={cn(
                "hidden rounded-full px-4 py-2 text-xs font-medium tracking-wide shadow-sm transition md:inline-flex",
                isHomeHeroTop
                  ? "bg-cream-50 text-charcoal-900 hover:bg-blush-100"
                  : "bg-charcoal-900 text-cream-50 hover:bg-rose-deep"
              )}
            >
              Order now
            </Link>

            {/* Mobile & Tablet Hamburger */}
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border xl:hidden",
                isHomeHeroTop
                  ? "border-cream-50/30 bg-cream-50/10 text-cream-50"
                  : "border-charcoal-900/15 bg-cream-50 text-charcoal-900"
              )}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-screen Overlay Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[60] flex flex-col justify-between overflow-y-auto bg-cream-100 px-6 pb-24 pt-24 xl:hidden"
          >
            <div className="space-y-4">
              {[...NAV_LINKS, { href: "/custom-orders", label: "Custom Orders" }, { href: "/orders", label: "Track My Order" }].map(
                (link, idx) => (
                  <motion.div
                    key={link.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.055, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="block border-b border-charcoal-900/10 pb-3 font-serif text-3xl text-charcoal-900 hover:text-rose-deep"
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                )
              )}
            </div>

            <div className="space-y-3 rounded-2xl bg-cream-200/60 p-4">
              <p className="text-xs uppercase tracking-widest text-charcoal-500">
                Instant Assistance · {BRAND.shortCity}
              </p>
              <a
                href={buildWhatsAppLink(
                  `Hi ${BRAND.name}! I'd like help picking a candle or bouquet.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-sage-600 px-5 py-3 text-sm font-medium text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Sticky Bar */}
      <nav
        aria-label="Mobile Quick Bar"
        className="fixed bottom-0 inset-x-0 z-[58] grid grid-cols-4 border-t border-charcoal-900/10 bg-cream-100/95 px-2 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
      >
        <Link
          href="/"
          className={cn(
            "flex flex-col items-center justify-center py-1 text-[11px]",
            pathname === "/" ? "font-semibold text-rose-deep" : "text-charcoal-700"
          )}
        >
          <Home className="mb-0.5 h-4 w-4" />
          Home
        </Link>
        <Link
          href="/candles"
          className={cn(
            "flex flex-col items-center justify-center py-1 text-[11px]",
            pathname.startsWith("/candles") || pathname.startsWith("/bouquets")
              ? "font-semibold text-rose-deep"
              : "text-charcoal-700"
          )}
        >
          {pathname.startsWith("/bouquets") ? (
            <Flower2 className="mb-0.5 h-4 w-4" />
          ) : (
            <Flame className="mb-0.5 h-4 w-4" />
          )}
          Shop
        </Link>
        <button
          type="button"
          onClick={openCart}
          className="relative flex flex-col items-center justify-center py-1 text-[11px] text-charcoal-700"
        >
          <ShoppingBag className="mb-0.5 h-4 w-4" />
          Cart {cartCount > 0 ? `(${cartCount})` : ""}
        </button>
        <a
          href={buildWhatsAppLink(`Hi ${BRAND.name}! I'd love to place an order.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center py-1 text-[11px] text-sage-700"
        >
          <MessageCircle className="mb-0.5 h-4 w-4" />
          WhatsApp
        </a>
      </nav>
    </>
  );
}

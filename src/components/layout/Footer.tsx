"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, Instagram, Lock, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";

export function Footer() {
  const [scrollRatio, setScrollRatio] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setScrollRatio(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - scrollRatio);

  return (
    <footer className="relative overflow-hidden border-t border-charcoal-900/10 bg-charcoal-900 pb-24 pt-16 text-cream-100 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {/* Brand Summary */}
          <div className="col-span-2 md:col-span-1">
            <div className="mb-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={BRAND.logo}
                alt={BRAND.name}
                className="h-14 w-14 rounded-full border border-gold-400/45 object-cover shadow-md"
              />
            </div>
            <p className="font-serif text-xl font-semibold text-cream-50">{BRAND.name}</p>
            <p className="mt-2 text-xs leading-relaxed text-cream-200/75">
              Handmade Candles &amp; Heartfelt Glow (@thethreadedbloom_) · Handmade
              Bouquets &amp; Table Decor (@thethreadedpetals_) from {BRAND.city}.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {BRAND.instagramAccounts.map((acc) => (
                <a
                  key={acc.handle}
                  href={acc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Instagram @${acc.handle}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-cream-50/15 px-3 py-1.5 text-[11px] text-cream-100 transition hover:border-gold-400 hover:text-gold-400"
                >
                  <Instagram className="h-3.5 w-3.5" />@{acc.handle}
                </a>
              ))}
              <a
                href={buildWhatsAppLink(`Hi ${BRAND.name}!`)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-cream-50/15 text-cream-100 transition hover:border-sage-400 hover:text-sage-400"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link href="/candles" className="hover:text-white transition">
                  Signature Candles
                </Link>
              </li>
              <li>
                <Link href="/bouquets" className="hover:text-white transition">
                  Fresh Bouquets
                </Link>
              </li>
              <li>
                <Link href="/combos" className="hover:text-white transition">
                  Gift Combos
                </Link>
              </li>
              <li>
                <Link href="/table-decor" className="hover:text-white transition">
                  Table Decor &amp; Styling
                </Link>
              </li>
              <li>
                <Link href="/custom-orders" className="hover:text-white transition">
                  Custom Orders
                </Link>
              </li>
              <li>
                <Link href="/occasions" className="hover:text-white transition">
                  Shop by Occasion
                </Link>
              </li>
            </ul>
          </div>

          {/* Help */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Help
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link href="/our-story" className="hover:text-white transition">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/stores" className="hover:text-white transition">
                  Delivery & Outlets
                </Link>
              </li>
              <li>
                <Link href="/orders" className="hover:text-white transition">
                  Track My Order
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white transition">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-cream-200/80">
              <li>
                <Link href="/legal/privacy" className="hover:text-white transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/terms" className="hover:text-white transition">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/legal/refund" className="hover:text-white transition">
                  Refund & Cancellation
                </Link>
              </li>
              <li>
                <Link href="/legal/shipping" className="hover:text-white transition">
                  Shipping & Delivery
                </Link>
              </li>
              <li>
                <Link href="/legal/payment" className="hover:text-white transition">
                  Payment Policy
                </Link>
              </li>
              <li>
                <Link href="/legal/cookies" className="hover:text-white transition">
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Visit Us & Security */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
              Visit Us
            </h3>
            <div className="mt-4 space-y-3 text-xs leading-relaxed text-cream-200/80">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-dusty" />
                <span>{BRAND.stores[0].address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-rose-dusty" />
                <span>{BRAND.phoneDisplayPrimary}</span>
              </p>
              <div className="mt-4 rounded-xl border border-cream-50/15 bg-white/5 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-cream-50">
                  <ShieldCheck className="h-4 w-4 text-sage-400" />
                  100% Secure Checkout
                </p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-cream-200/70">
                  <Lock className="h-3 w-3" />
                  256-bit SSL · Razorpay UPI & Cards
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright + Back to top with progress ring */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-cream-50/10 pt-6 text-xs text-cream-200/60 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {BRAND.name}. Handcrafted with love in {BRAND.city}.
            <Link href="/admin" className="ml-3 underline hover:text-cream-50">
              Studio Admin
            </Link>
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group flex items-center gap-2.5 text-xs font-medium text-cream-100 hover:text-gold-400"
          >
            <span>Back to top</span>
            <span className="relative flex h-12 w-12 items-center justify-center">
              <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="2"
                  fill="none"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={radius}
                  stroke="#D4A359"
                  strokeWidth="2"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <ArrowUp className="absolute h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
            </span>
          </button>
        </div>

        {/* Giant Brand Name Reveal on Scroll */}
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.94 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 select-none overflow-hidden text-center"
        >
          <p className="font-display text-[7.4vw] font-semibold leading-[0.95] tracking-tight text-cream-50/[0.08] sm:text-[6.6vw]">
            {BRAND.name.toUpperCase()}
          </p>
        </motion.div>
      </div>
    </footer>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDown, Flame, Flower2, Star } from "lucide-react";
import { BRAND } from "@/config/brand";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { PincodeCheckerWidget } from "@/components/ui/PincodeCheckerWidget";
import {
  CornerLilyIllustration,
  CornerRoseIllustration,
} from "@/components/ui/FloralOrnaments";

const OCCASION_CHIPS = [
  { label: "Birthday", href: "/occasions/birthdays" },
  { label: "Anniversary", href: "/occasions/anniversaries" },
  { label: "Wedding", href: "/occasions/weddings" },
  { label: "Just Because", href: "/occasions/just-because" },
];

const GLOW_PARTICLES = [
  { left: "14%", top: "24%", delay: 0 },
  { left: "32%", top: "68%", delay: 1.2 },
  { left: "58%", top: "30%", delay: 0.6 },
  { left: "76%", top: "55%", delay: 1.8 },
  { left: "86%", top: "22%", delay: 0.9 },
];

export function HeroSection() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth - 0.5) * 24;
    const y = (e.clientY / innerHeight - 0.5) * 18;
    setMouseOffset({ x, y });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-charcoal-900 pt-24 pb-16 text-cream-50"
    >
      {/* Background still with slow Ken Burns zoom */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-real.jpg"
          alt={`${BRAND.name} handcrafted candle and fresh flower bouquet`}
          className="h-full w-full object-cover opacity-85 animate-ken-burns"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/90 via-charcoal-900/65 to-charcoal-900/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900 via-transparent to-charcoal-900/40" />
      </div>

      {/* Left & Right Parallax Floral Illustrations */}
      <div
        style={{
          transform: `translate3d(${mouseOffset.x * -0.8}px, ${mouseOffset.y * -0.8}px, 0)`,
        }}
        className="pointer-events-none absolute -left-8 bottom-10 hidden w-48 opacity-45 transition-transform duration-300 ease-out md:block lg:w-64"
      >
        <CornerRoseIllustration className="animate-pulse" />
      </div>
      <div
        style={{
          transform: `translate3d(${mouseOffset.x * 0.9}px, ${mouseOffset.y * 0.9}px, 0)`,
        }}
        className="pointer-events-none absolute -right-6 top-20 hidden w-48 opacity-40 transition-transform duration-300 ease-out md:block lg:w-64"
      >
        <CornerLilyIllustration />
      </div>

      {/* Floating Glowing Flame Particles (Desktop only) */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        {GLOW_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            style={{ left: p.left, top: p.top }}
            animate={{
              y: [-10, 14, -10],
              opacity: [0.25, 0.85, 0.25],
              scale: [0.9, 1.25, 0.9],
            }}
            transition={{
              duration: 4.5 + idx * 0.5,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute h-2.5 w-2.5 rounded-full bg-gold-400 shadow-[0_0_16px_4px_rgba(212,163,89,0.55)]"
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-charcoal-900/45 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-gold-200 backdrop-blur-sm"
          >
            <Flame className="h-3.5 w-3.5 text-gold-400 animate-flicker" />
            Light up every moment · Handcrafted in {BRAND.shortCity}
          </motion.p>

          {/* Line-by-line Masked Headline */}
          <h1 className="heading-hero mt-5 text-cream-50">
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="block"
              >
                Candles &amp; Bouquets
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.8, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="block italic text-blush-200"
              >
                for Every Moment
              </motion.span>
            </span>
          </h1>

          {/* Subtext */}
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 max-w-xl text-base leading-relaxed text-cream-200/90 sm:text-lg"
          >
            Small-batch 100% soy candles poured in warm vessels, paired with fresh &amp;
            threaded blooms. Pan-India delivery for candles &amp; bouquets, plus on-site
            table decor in {BRAND.tableDecorCity}.
          </motion.p>

          {/* Two Magnetic CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <Link href="/candles">
              <MagneticButton className="inline-flex items-center gap-2 rounded-full bg-cream-50 px-7 py-3.5 text-sm font-medium text-charcoal-900 shadow-lg hover:bg-blush-100">
                <Flame className="h-4 w-4 text-gold-500" />
                Shop Candles
              </MagneticButton>
            </Link>
            <Link href="/bouquets">
              <MagneticButton className="inline-flex items-center gap-2 rounded-full border border-cream-50/35 bg-cream-50/10 px-7 py-3.5 text-sm font-medium text-cream-50 backdrop-blur-sm hover:bg-cream-50/20">
                <Flower2 className="h-4 w-4 text-blush-300" />
                Shop Bouquets
              </MagneticButton>
            </Link>
          </motion.div>

          {/* Shop by occasion chips */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 flex flex-wrap items-center gap-2"
          >
            <span className="mr-1 text-xs uppercase tracking-widest text-cream-200/70">
              Shop by occasion:
            </span>
            {OCCASION_CHIPS.map((chip) => (
              <Link
                key={chip.href}
                href={chip.href}
                className="rounded-full border border-cream-50/20 bg-charcoal-900/40 px-3.5 py-1 text-xs text-cream-100 backdrop-blur-sm transition hover:border-gold-400 hover:bg-gold-400/20"
              >
                {chip.label}
              </Link>
            ))}
          </motion.div>

          {/* Rating badge + Check delivery area pincode input */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-12 sm:items-start"
          >
            <div className="sm:col-span-5 flex items-center gap-2.5 rounded-2xl border border-cream-50/15 bg-charcoal-900/50 px-4 py-2.5 backdrop-blur-md">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-400/20 text-gold-400">
                <Star className="h-4 w-4 fill-gold-400" />
              </div>
              <div className="text-xs leading-tight">
                <p className="font-semibold text-cream-50">
                  {BRAND.rating}/5 Rating
                </p>
                <p className="text-cream-200/75">
                  Loved by {BRAND.happyCustomersCount.toLocaleString("en-IN")}+ customers
                </p>
              </div>
            </div>

            <div className="sm:col-span-7">
              <PincodeCheckerWidget variant="dark" />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <motion.a
        href="#trust-strip"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[11px] uppercase tracking-[0.25em] text-cream-200/70 hover:text-cream-50 md:flex"
      >
        <span>Scroll</span>
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        >
          <ArrowDown className="h-4 w-4 text-gold-400" />
        </motion.span>
      </motion.a>
    </section>
  );
}

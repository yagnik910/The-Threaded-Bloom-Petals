"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Flame, Sparkles } from "lucide-react";
import { formatINR } from "@/config/brand";
import { ProductCard } from "@/components/ui/ProductCard";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { CornerRoseIllustration } from "@/components/ui/FloralOrnaments";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

const CANDLE_FILTERS = [
  "All",
  "Scented",
  "Soy Wax",
  "Jar",
  "Pillar",
  "Floating",
  "Gift Sets",
  "Festive",
] as const;

export function SignatureCandlesSection({ candles }: { candles: Product[] }) {
  const [activeTab, setActiveTab] = useState<string>("All");
  const [lightCandleMode, setLightCandleMode] = useState(false);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  const horizontalOuterRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: horizontalOuterRef,
    offset: ["start start", "end end"],
  });
  const trackX = useTransform(scrollYProgress, [0, 1], ["0%", "-42%"]);

  const filtered = useMemo(() => {
    if (activeTab === "All") return candles;
    return candles.filter(
      (c) => c.category === activeTab || c.tags.includes(activeTab)
    );
  }, [candles, activeTab]);

  const spotlightItems = useMemo(() => candles.slice(0, 5), [candles]);
  const spotlightActive = spotlightItems[spotlightIdx] || spotlightItems[0];

  return (
    <section
      id="signature-candles"
      className={cn(
        "relative py-20 transition-colors duration-700 sm:py-24",
        lightCandleMode
          ? "bg-[#1D1512] text-cream-50"
          : "bg-cream-100 text-charcoal-900"
      )}
    >
      {/* Pulsing candle background glow */}
      <motion.div
        animate={{ opacity: lightCandleMode ? [0.45, 0.7, 0.5] : [0.22, 0.36, 0.24] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-24 h-[460px] w-[640px] -translate-x-1/2 rounded-full bg-gold-400/25 blur-[110px]"
      />
      <CornerRoseIllustration className="pointer-events-none absolute right-0 top-0 w-44 opacity-30" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Light the candle toggle */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p
              className={cn(
                "text-xs font-medium uppercase tracking-[0.26em]",
                lightCandleMode ? "text-gold-400" : "text-rose-deep"
              )}
            >
              Small-Batch Soy Apothecary
            </p>
            <MaskRevealHeading className="heading-section mt-2">
              Signature Candles
            </MaskRevealHeading>
            <p
              className={cn(
                "mt-2 max-w-xl text-sm sm:text-base",
                lightCandleMode ? "text-cream-200/80" : "text-charcoal-700"
              )}
            >
              Hand-poured 100% soy wax infused with Kannauj botanicals &amp; crackling
              wicks. From ₹299.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setLightCandleMode((v) => !v)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all",
                lightCandleMode
                  ? "border-gold-400 bg-gold-400 text-charcoal-900 shadow-candle"
                  : "border-charcoal-900/15 bg-cream-50 text-charcoal-900 hover:border-gold-400"
              )}
            >
              <Flame className={cn("h-4 w-4", lightCandleMode && "animate-flicker")} />
              {lightCandleMode ? "Blow out candle" : "Light the candle"}
            </button>

            <Link
              href="/candles"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition",
                lightCandleMode
                  ? "border-cream-50/25 text-cream-50 hover:bg-cream-50/10"
                  : "border-charcoal-900/15 text-charcoal-800 hover:border-rose-dusty"
              )}
            >
              View All 12
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Signature Collection Spotlight (01 / 05 live counter with blurred side items) */}
        {spotlightItems.length >= 3 && (
          <div
            className={cn(
              "mt-10 rounded-3xl border p-5 sm:p-7 transition-colors",
              lightCandleMode
                ? "border-gold-400/20 bg-white/5"
                : "border-charcoal-900/10 bg-cream-50/75"
            )}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-gold-500">
                <Sparkles className="h-3.5 w-3.5" />
                Atelier Spotlight
              </span>
              <span className="font-mono text-xs tracking-widest opacity-80">
                {String(spotlightIdx + 1).padStart(2, "0")} /{" "}
                {String(spotlightItems.length).padStart(2, "0")}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
              <div className="hidden md:col-span-3 md:flex justify-center">
                <div className="w-40 scale-90 opacity-50 blur-[2px] transition duration-500">
                  <SmartImage
                    src={
                      spotlightItems[
                        (spotlightIdx - 1 + spotlightItems.length) %
                          spotlightItems.length
                      ].images[0]
                    }
                    alt=""
                    className="aspect-[4/5] w-full rounded-2xl"
                  />
                </div>
              </div>

              <motion.div
                key={spotlightActive.id}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="md:col-span-6 flex flex-col items-center gap-5 sm:flex-row"
              >
                <div className="relative h-56 w-48 shrink-0 overflow-hidden rounded-2xl shadow-card">
                  <SmartImage
                    src={spotlightActive.images[0]}
                    alt={spotlightActive.name}
                    className="h-full w-full"
                  />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-semibold sm:text-3xl">
                    {spotlightActive.name}
                  </h3>
                  <p className="mt-1.5 text-sm opacity-80">
                    {spotlightActive.shortDescription}
                  </p>
                  <p className="mt-3 font-serif text-xl font-semibold text-gold-500">
                    from {formatINR(spotlightActive.basePrice)}
                  </p>
                  <div className="mt-4 flex items-center gap-2.5">
                    <button
                      type="button"
                      aria-label="Previous spotlight candle"
                      onClick={() =>
                        setSpotlightIdx(
                          (i) => (i - 1 + spotlightItems.length) % spotlightItems.length
                        )
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-current/20 hover:border-gold-400"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next spotlight candle"
                      onClick={() =>
                        setSpotlightIdx((i) => (i + 1) % spotlightItems.length)
                      }
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-current/20 hover:border-gold-400"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <Link
                      href={`/candles/${spotlightActive.slug}`}
                      className="ml-2 rounded-full bg-rose-deep px-5 py-2 text-xs font-medium text-white hover:bg-rose-dusty"
                    >
                      Explore Pour
                    </Link>
                  </div>
                </div>
              </motion.div>

              <div className="hidden md:col-span-3 md:flex justify-center">
                <div className="w-40 scale-90 opacity-50 blur-[2px] transition duration-500">
                  <SmartImage
                    src={
                      spotlightItems[(spotlightIdx + 1) % spotlightItems.length]
                        .images[0]
                    }
                    alt=""
                    className="aspect-[4/5] w-full rounded-2xl"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="mt-10 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {CANDLE_FILTERS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors",
                  active
                    ? lightCandleMode
                      ? "text-charcoal-900"
                      : "text-cream-50"
                    : lightCandleMode
                    ? "text-cream-200/80 hover:text-white"
                    : "text-charcoal-700 hover:text-charcoal-900"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="candleFilterPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className={cn(
                      "absolute inset-0 -z-10 rounded-full",
                      lightCandleMode ? "bg-gold-400" : "bg-charcoal-900"
                    )}
                  />
                )}
                {tab}
              </button>
            );
          })}
        </div>

        {/* Sticky Horizontal Scroll on Desktop (CSS sticky + Framer useTransform, DOM-safe) & Swipe Carousel on Mobile */}
        {activeTab === "All" ? (
          <>
            {/* Mobile / Tablet swipe carousel */}
            <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:hidden">
              {filtered.slice(0, 8).map((candle, idx) => (
                <div key={candle.id} className="w-[78vw] shrink-0 snap-start sm:w-[46vw]">
                  <ProductCard
                    product={candle}
                    index={idx}
                    darkGlowMode={lightCandleMode}
                  />
                </div>
              ))}
            </div>

            {/* Desktop sticky horizontal track */}
            <div
              ref={horizontalOuterRef}
              className="relative mt-8 hidden lg:block lg:h-[175vh]"
            >
              <div className="sticky top-24 overflow-hidden py-4">
                <motion.div style={{ x: trackX }} className="flex gap-6">
                  {filtered.slice(0, 8).map((candle, idx) => (
                    <div key={candle.id} className="w-[295px] shrink-0">
                      <ProductCard
                        product={candle}
                        index={idx}
                        darkGlowMode={lightCandleMode}
                      />
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </>
        ) : (
          <motion.div
            layout
            className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {filtered.map((candle, idx) => (
              <ProductCard
                key={candle.id}
                product={candle}
                index={idx}
                darkGlowMode={lightCandleMode}
              />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

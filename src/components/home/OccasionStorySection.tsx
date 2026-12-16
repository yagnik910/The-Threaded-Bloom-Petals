"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { formatINR } from "@/config/brand";
import { SEED_OCCASIONS } from "@/data/seed";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";

export function OccasionStorySection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = SEED_OCCASIONS[activeIdx];

  return (
    <section id="occasions" className="relative bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Curated by Feeling
          </p>
          <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
            Shop by Occasion
          </MaskRevealHeading>
          <p className="mt-2 text-sm text-charcoal-700 sm:text-base">
            Whether it&apos;s a milestone anniversary or an unannounced Tuesday surprise,
            every pairing is dressed for the moment.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:mt-12 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Mobile & Tablet Active Occasion Visual (shown above list below lg) */}
          <div className="lg:hidden">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-gold-400/25 bg-cream-200 shadow-card">
              <SmartImage
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/85 via-charcoal-900/40 to-transparent p-5 text-cream-50">
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold-200">
                  Starting from {formatINR(current.startingPrice)}
                </span>
                <h4 className="mt-0.5 font-serif text-2xl font-semibold">
                  {current.title}
                </h4>
              </div>
            </div>
          </div>

          {/* Left Occasion List */}
          <div className="space-y-3 lg:col-span-6">
            {SEED_OCCASIONS.map((occ, idx) => {
              const active = idx === activeIdx;
              return (
                <motion.div
                  key={occ.slug}
                  onViewportEnter={() => setActiveIdx(idx)}
                  viewport={{ amount: 0.7 }}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "group cursor-pointer rounded-2xl border p-5 transition-all duration-300",
                    active
                      ? "border-rose-dusty/45 bg-cream-50 shadow-card"
                      : "border-charcoal-900/10 bg-cream-50/45 hover:bg-cream-50/80"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-widest text-rose-deep">
                        0{idx + 1}
                      </span>
                      <h3 className="mt-0.5 font-serif text-2xl font-semibold text-charcoal-900 sm:text-3xl">
                        {occ.title}
                      </h3>
                      <p className="mt-1 text-sm text-charcoal-700">{occ.subtitle}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className="block text-[11px] uppercase tracking-wider text-charcoal-500">
                        from
                      </span>
                      <span className="font-serif text-lg font-semibold text-charcoal-900">
                        {formatINR(occ.startingPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <Link
                      href={`/occasions/${occ.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-charcoal-900 px-4 py-1.5 text-xs font-medium text-cream-50 transition group-hover:bg-rose-deep"
                    >
                      Order now
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right Sticky Changing Image (Desktop) */}
          <div className="hidden lg:block lg:sticky lg:top-28 lg:col-span-6">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-gold-400/25 bg-cream-200 shadow-card">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.slug}
                  initial={{ opacity: 0, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <SmartImage
                    src={current.image}
                    alt={current.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal-900/85 via-charcoal-900/40 to-transparent p-7 text-cream-50">
                    <span className="text-xs uppercase tracking-[0.22em] text-gold-200">
                      Starting from {formatINR(current.startingPrice)}
                    </span>
                    <h4 className="mt-1 font-serif text-3xl font-semibold">
                      {current.title}
                    </h4>
                    <p className="mt-1.5 text-sm text-cream-200/90">
                      {current.description}
                    </p>
                    <Link
                      href={`/occasions/${current.slug}`}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-cream-50 px-5 py-2.5 text-xs font-medium text-charcoal-900 hover:bg-blush-100"
                    >
                      Explore {current.title}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

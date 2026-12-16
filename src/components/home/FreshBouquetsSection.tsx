"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { BloomLettersHeading } from "@/components/animations/ScrollReveal";
import { CornerLilyIllustration } from "@/components/ui/FloralOrnaments";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

const BOUQUET_FILTERS = [
  "All",
  "Roses",
  "Mixed",
  "Lilies",
  "Tulips",
  "Premium",
  "Budget",
  "Wedding",
] as const;

const DRIFTING_PETALS = [
  { left: "10%", delay: 0.1 },
  { left: "28%", delay: 0.6 },
  { left: "52%", delay: 0.3 },
  { left: "74%", delay: 0.8 },
  { left: "90%", delay: 0.4 },
];

export function FreshBouquetsSection({ bouquets }: { bouquets: Product[] }) {
  const [activeTab, setActiveTab] = useState<string>("All");

  const filtered = useMemo(() => {
    const list =
      activeTab === "All"
        ? bouquets
        : bouquets.filter(
            (b) => b.category === activeTab || b.tags.includes(activeTab)
          );
    return list.slice(0, 8);
  }, [bouquets, activeTab]);

  return (
    <section
      id="fresh-bouquets"
      className="relative overflow-hidden bg-blush-100/55 py-20 sm:py-24"
    >
      {/* Corner floral illustration */}
      <CornerLilyIllustration className="absolute -left-10 top-6 w-56 opacity-40" />

      {/* Drifting petals on desktop */}
      <div className="pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true">
        {DRIFTING_PETALS.map((p, idx) => (
          <motion.span
            key={idx}
            initial={{ y: -20, x: 0, opacity: 0, rotate: 0 }}
            whileInView={{
              y: 520,
              x: idx % 2 === 0 ? 45 : -45,
              opacity: [0, 0.7, 0],
              rotate: 220,
            }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{
              duration: 5.2,
              delay: p.delay,
              ease: "easeOut",
            }}
            style={{ left: p.left }}
            className="absolute top-0 h-3.5 w-2.5 rounded-full bg-rose-dusty/45"
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              5:30 AM Farm-Direct Harvest
            </p>
            <BloomLettersHeading
              text="Fresh Bouquets"
              className="heading-section mt-2 text-charcoal-900"
            />
            <p className="mt-2 max-w-xl text-sm text-charcoal-700 sm:text-base">
              Flowers that say it for you. Available in Small, Medium &amp; Large wraps
              with chocolates, greeting cards &amp; keepsake vases.
            </p>
          </div>

          <Link
            href="/bouquets"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-charcoal-900/15 bg-cream-50 px-5 py-2.5 text-xs font-medium text-charcoal-900 transition hover:border-rose-dusty hover:text-rose-deep"
          >
            Explore All 12 Bouquets
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="mt-8 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {BOUQUET_FILTERS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "relative shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-colors",
                  active
                    ? "text-cream-50"
                    : "text-charcoal-700 hover:text-charcoal-900"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bouquetFilterPill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-full bg-rose-deep"
                  />
                )}
                {tab}
              </button>
            );
          })}
        </div>

        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filtered.map((bouquet, idx) => (
            <ProductCard key={bouquet.id} product={bouquet} index={idx} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

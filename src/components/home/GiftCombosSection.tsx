"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import type { Product } from "@/types";

export function GiftCombosSection({ combos }: { combos: Product[] }) {
  return (
    <section
      id="gift-combos"
      className="relative overflow-hidden bg-gradient-to-b from-cream-200/60 to-cream-100 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              <Gift className="h-3.5 w-3.5" />
              Save up to ₹600 on Curated Sets
            </p>
            <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
              Signature Gift Combos
            </MaskRevealHeading>
            <p className="mt-2 max-w-xl text-sm text-charcoal-700 sm:text-base">
              Our most-loved candle + fresh bouquet pairings, nestled in linen keepsake
              boxes with complimentary wax-sealed cards.
            </p>
          </div>

          <Link
            href="/combos"
            className="inline-flex w-fit items-center gap-1.5 rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-medium text-cream-50 transition hover:bg-rose-deep"
          >
            View All Combos
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {combos.map((combo, idx) => (
            <ProductCard
              key={combo.id}
              product={combo}
              index={idx}
              showRibbon={true}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

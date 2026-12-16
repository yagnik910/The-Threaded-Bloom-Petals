"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, UtensilsCrossed } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { CornerLilyIllustration } from "@/components/ui/FloralOrnaments";
import type { Product } from "@/types";

export function TableDecorSection({ packages }: { packages: Product[] }) {
  return (
    <section
      id="table-decor"
      className="relative overflow-hidden bg-cream-200/55 py-20 sm:py-24"
    >
      <CornerLilyIllustration className="pointer-events-none absolute -right-8 top-4 w-52 opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              <UtensilsCrossed className="h-3.5 w-3.5" />
              Surat Exclusive · On-Site Tablescape &amp; Styling Orders
            </p>
            <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
              Table Decor &amp; Candlelit Styling
            </MaskRevealHeading>
            <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
              Available exclusively in <strong>Surat</strong>: we decorate your dining
              table, terrace dinner, anniversary setup, or festive brunch with floral
              runners, soy candles &amp; place cards as seen on{" "}
              <span className="font-medium text-rose-deep">@thethreadedpetals_</span>{" "}
              &amp; <span className="font-medium text-rose-deep">@thethreadedbloom_</span>.
            </p>
          </div>

          <Link
            href="/table-decor"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50 transition hover:bg-rose-deep"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-400" />
            Book Table Decor
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {packages.map((pkg, idx) => (
            <ProductCard key={pkg.id} product={pkg} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}

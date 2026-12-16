"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BRAND } from "@/config/brand";
import {
  AnimatedCounter,
  ClipRevealBox,
  MaskRevealHeading,
} from "@/components/animations/ScrollReveal";
import { SmartImage } from "@/components/ui/SmartImage";

export function BrandStorySection() {
  return (
    <section className="relative overflow-hidden bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ClipRevealBox className="aspect-[5/6] rounded-3xl border border-gold-400/25 bg-cream-200 shadow-card">
              <SmartImage
                src="/images/instagram/petals-12.jpg"
                alt={`${BRAND.founderName}, founder of ${BRAND.name}`}
                className="h-full w-full"
              />
            </ClipRevealBox>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              Born in {BRAND.shortCity} · Since {BRAND.foundedYear}
            </p>
            <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
              Poured by Hand, Wrapped with Emotion
            </MaskRevealHeading>
            <p className="mt-5 text-base leading-relaxed text-charcoal-700">
              {BRAND.name} began in a sunlit {BRAND.shortCity} studio when{" "}
              {BRAND.founderName} started pairing clean soy candles with artisanal blooms
              and intimate table setups for friends&apos; milestones. Today we ship
              candles &amp; bouquets across India while styling private tables across Surat.
            </p>

            {/* Animated Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-y border-charcoal-900/10 py-6">
              <div>
                <p className="font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
                  <AnimatedCounter target={BRAND.happyCustomersCount} suffix="+" />
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-500">
                  Happy Customers
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
                  <AnimatedCounter target={BRAND.designsCount} suffix="+" />
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-500">
                  Curated Designs
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-rose-deep sm:text-4xl">
                  <AnimatedCounter target={BRAND.rating} decimals={1} />
                  /5
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-charcoal-500">
                  Average Rating
                </p>
              </div>
            </div>

            <Link
              href="/our-story"
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-charcoal-900/20 bg-cream-50 px-6 py-3 text-xs font-medium text-charcoal-900 transition hover:border-rose-dusty hover:bg-rose-deep hover:text-white"
            >
              Know our story
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

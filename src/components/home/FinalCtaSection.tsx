"use client";

import React from "react";
import Link from "next/link";
import { Calendar, MessageCircle, ShoppingBag } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";

export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden bg-charcoal-900 py-24 text-cream-50">
      {/* Warm radial glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-deep/20 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-white/5 px-4 py-1.5 text-xs uppercase tracking-[0.22em] text-gold-200">
          <Calendar className="h-3.5 w-3.5 text-gold-400" />
          Same-day before 4 PM · Pre-book 45 days ahead
        </p>

        <MaskRevealHeading className="heading-section mt-5 text-cream-50">
          Order today, or pre-book for your date
        </MaskRevealHeading>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream-200/80 sm:text-base">
          Reserve your exact flower palette and candle pour in advance so nothing
          is left to chance on the big day.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link href="/combos">
            <MagneticButton className="inline-flex items-center gap-2 rounded-full bg-cream-50 px-8 py-4 text-sm font-medium text-charcoal-900 shadow-lg hover:bg-blush-100">
              <ShoppingBag className="h-4 w-4 text-rose-deep" />
              Order Now
            </MagneticButton>
          </Link>
          <a
            href={buildWhatsAppLink(
              `Hi ${BRAND.name}! I'd like to pre-book a candle & bouquet delivery.`
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MagneticButton className="inline-flex items-center gap-2 rounded-full border border-sage-400/50 bg-sage-600/90 px-8 py-4 text-sm font-medium text-white hover:bg-sage-600">
              <MessageCircle className="h-4 w-4" />
              Order on WhatsApp
            </MagneticButton>
          </a>
        </div>
      </div>
    </section>
  );
}

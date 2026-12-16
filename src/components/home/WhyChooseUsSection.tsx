"use client";

import React from "react";
import { motion } from "framer-motion";
import { Clock, Flame, Flower2, Leaf, PenTool, Recycle } from "lucide-react";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { CornerLilyIllustration } from "@/components/ui/FloralOrnaments";

const PILLARS = [
  {
    icon: Flame,
    title: "Hand-Poured in Small Batches",
    desc: "Every jar is poured by hand in micro-batches of 18 to guarantee rich scent throw and smooth wax tops.",
  },
  {
    icon: Leaf,
    title: "100% Natural Soy Wax",
    desc: "Zero paraffin, zero parabens, and lead-free cotton wicks—clean-burning and safe around kids and pets.",
  },
  {
    icon: Clock,
    title: "Long, Even Burn Time",
    desc: "Slow-burning botanical wax formulas delivering up to 70 hours of golden ambient glow.",
  },
  {
    icon: Flower2,
    title: "Fresh Flowers Sourced Daily",
    desc: "Picked at dawn from local Karnataka growers at 5:30 AM so petals stay crisp for 5–9 days.",
  },
  {
    icon: Recycle,
    title: "Plastic-Free Eco Packaging",
    desc: "Breathable Korean linen wraps, recyclable kraft sleeves, and hydration vials instead of single-use plastic.",
  },
  {
    icon: PenTool,
    title: "Personalised Message Cards",
    desc: "Every gift includes your note hand-written on cotton cardstock and sealed with a warm wax stamp.",
  },
];

export function WhyChooseUsSection() {
  return (
    <section className="relative overflow-hidden bg-cream-200/45 py-20 sm:py-24">
      <CornerLilyIllustration className="absolute -right-8 -top-8 w-52 opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            The Atelier Promise
          </p>
          <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
            Why Choose Us
          </MaskRevealHeading>
          <p className="mt-2 text-sm text-charcoal-700 sm:text-base">
            Handcrafted with love—from the first wick trim to the final satin knot.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.65,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="rounded-3xl border border-charcoal-900/10 bg-cream-50/90 p-6 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush-100 text-rose-deep">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-serif text-2xl font-semibold text-charcoal-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                  {item.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

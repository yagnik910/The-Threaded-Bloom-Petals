"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, Sparkles } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { CornerRoseIllustration } from "@/components/ui/FloralOrnaments";

const SCENTS = [
  "Madagascar Vanilla Bean",
  "Kannauj Damask Rose",
  "French Lavender Calm",
  "Mysore Sandalwood & Saffron",
  "Chikmagalur Espresso",
];

const COLORS = ["Warm Ivory", "Blush Pink", "Dusty Rose", "Sage Mist", "Amber Glow"];
const JARS = ["Amber Apothecary Jar", "Fluted Pillar", "Frosted Sage Glass", "Hammered Brass Urli"];
const FLOWERS = ["Crimson Roses", "Blush Peonies", "White Oriental Lilies", "Pastel Garden Mix", "Sunflowers"];

export function CustomBuilderSection() {
  const [scent, setScent] = useState(SCENTS[0]);
  const [color, setColor] = useState(COLORS[1]);
  const [jar, setJar] = useState(JARS[0]);
  const [flowers, setFlowers] = useState(FLOWERS[0]);
  const [labelText, setLabelText] = useState("For Someone Special");

  const prefilledMsg = `Hi ${BRAND.name}! I'd like to create a custom order:\n• Scent: ${scent}\n• Wax/Wrap Colour: ${color}\n• Vessel/Jar: ${jar}\n• Custom Jar Label: "${labelText}"\n• Bouquet Flowers: ${flowers}\nPlease share pricing & availability!`;

  return (
    <section
      id="custom-builder"
      className="relative overflow-hidden bg-cream-100 py-20 sm:py-24"
    >
      <CornerRoseIllustration className="absolute -bottom-8 -left-10 w-56 opacity-35" />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 rounded-3xl border border-gold-400/30 bg-cream-50 p-6 shadow-card sm:p-10 lg:grid-cols-12">
          {/* Left Preview + Copy */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-medium text-rose-deep">
                <Sparkles className="h-3.5 w-3.5" />
                Create Your Own
              </span>
              <MaskRevealHeading className="heading-section mt-3 text-charcoal-900">
                Bespoke Candles &amp; Custom Bouquets
              </MaskRevealHeading>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-700">
                Pick your fragrance note, wax tint, jar silhouette, custom foil label
                text, and fresh stems—we hand-pour and wrap your one-of-a-kind gift in{" "}
                {BRAND.shortCity}.
              </p>
            </div>

            {/* Live Label Preview Card */}
            <div className="mt-8 rounded-2xl border border-gold-400/35 bg-cream-100 p-6 text-center shadow-inner">
              <p className="text-[10px] uppercase tracking-[0.28em] text-gold-600">
                Live Custom Label Preview
              </p>
              <div className="mx-auto mt-3 max-w-xs rounded-xl border border-gold-400/45 bg-cream-50 px-5 py-6 shadow-sm">
                <p className="text-[10px] uppercase tracking-[0.26em] text-charcoal-500">
                  {BRAND.name}
                </p>
                <p className="mt-2 font-serif text-2xl font-semibold italic text-charcoal-900">
                  &ldquo;{labelText || "Your Custom Message"}&rdquo;
                </p>
                <p className="mt-2 text-xs text-rose-deep">
                  {scent} · {jar}
                </p>
                <p className="mt-1 text-[11px] text-charcoal-500">
                  Paired with {flowers} ({color})
                </p>
              </div>
            </div>
          </div>

          {/* Right Configurator */}
          <div className="space-y-5 lg:col-span-7">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                1. Choose Candle Scent
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {SCENTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setScent(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                      scent === s
                        ? "border-charcoal-900 bg-charcoal-900 text-cream-50"
                        : "border-charcoal-900/15 bg-cream-100 text-charcoal-700 hover:border-rose-dusty"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  2. Wax / Wrap Palette
                </label>
                <select
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm focus:border-rose-dusty focus:outline-none"
                >
                  {COLORS.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  3. Vessel / Jar Style
                </label>
                <select
                  value={jar}
                  onChange={(e) => setJar(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm focus:border-rose-dusty focus:outline-none"
                >
                  {JARS.map((j) => (
                    <option key={j}>{j}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  4. Custom Jar Label Text
                </label>
                <input
                  type="text"
                  maxLength={36}
                  value={labelText}
                  onChange={(e) => setLabelText(e.target.value)}
                  placeholder="e.g. Happy Anniversary Rhea"
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm focus:border-rose-dusty focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  5. Pair with Fresh Flowers
                </label>
                <select
                  value={flowers}
                  onChange={(e) => setFlowers(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm focus:border-rose-dusty focus:outline-none"
                >
                  {FLOWERS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Single Studio WhatsApp Button + Full Form Link */}
            <div className="pt-2 space-y-3">
              <a
                href={buildWhatsAppLink(prefilledMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-sage-600 px-6 py-3.5 text-xs font-medium text-white shadow transition hover:bg-sage-700"
              >
                <MessageCircle className="h-4 w-4" />
                Order Custom Brief on WhatsApp ({BRAND.phoneDisplayPrimary})
              </a>

              <div className="text-center sm:text-left">
                <Link
                  href="/custom-orders"
                  className="text-xs font-medium text-charcoal-700 underline underline-offset-4 hover:text-rose-deep"
                >
                  Need wedding bulk favours or want to upload a reference photo? Open full
                  custom brief →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

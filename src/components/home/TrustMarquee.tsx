"use client";

import React, { useEffect, useState } from "react";
import { BRAND } from "@/config/brand";

const TRUST_ITEMS = [
  `Handcrafted in ${BRAND.shortCity}`,
  "All-India delivery for Candles & Bouquets",
  "Table Decor available in Surat only",
  "Soy wax & non-toxic candles",
  "Pre-book for your date",
  "Gift wrapping included",
];

const SECONDARY_ITEMS = [
  "HANDCRAFTED WITH LOVE",
  "FRESH FLOWERS",
  "HAND-POURED CANDLES",
  "WAX-SEALED NOTES",
  "ECO PACKAGING",
];

export function TrustMarquee() {
  const [paused, setPaused] = useState(false);
  const [scrollingFast, setScrollingFast] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      setScrollingFast(true);
      clearTimeout(timer);
      timer = setTimeout(() => setScrollingFast(false), 260);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);

  const durationTop = paused ? "72s" : scrollingFast ? "18s" : "34s";
  const durationBottom = paused ? "76s" : scrollingFast ? "20s" : "38s";

  return (
    <section
      id="trust-strip"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative overflow-hidden border-y border-charcoal-900/10 bg-cream-200/75 py-4 select-none"
    >
      {/* Top marquee (left) */}
      <div className="flex whitespace-nowrap">
        <div
          style={{ animationDuration: durationTop }}
          className="flex shrink-0 items-center gap-8 animate-marquee-left pr-8"
        >
          {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-800 sm:text-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-deep" />
              {item}
            </span>
          ))}
        </div>
        <div
          aria-hidden="true"
          style={{ animationDuration: durationTop }}
          className="flex shrink-0 items-center gap-8 animate-marquee-left pr-8"
        >
          {[...TRUST_ITEMS, ...TRUST_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-charcoal-800 sm:text-sm"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-deep" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Bottom marquee (right, opposite direction) */}
      <div className="mt-2.5 flex whitespace-nowrap opacity-75">
        <div
          style={{ animationDuration: durationBottom }}
          className="flex shrink-0 items-center gap-8 animate-marquee-right pr-8"
        >
          {[...SECONDARY_ITEMS, ...SECONDARY_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 font-serif text-sm italic tracking-[0.18em] text-rose-deep"
            >
              ✦ {item}
            </span>
          ))}
        </div>
        <div
          aria-hidden="true"
          style={{ animationDuration: durationBottom }}
          className="flex shrink-0 items-center gap-8 animate-marquee-right pr-8"
        >
          {[...SECONDARY_ITEMS, ...SECONDARY_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 font-serif text-sm italic tracking-[0.18em] text-rose-deep"
            >
              ✦ {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

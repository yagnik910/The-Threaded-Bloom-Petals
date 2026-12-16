"use client";

import React from "react";
import { MessageCircle } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";

export function FloatingWhatsApp() {
  return (
    <a
      href={buildWhatsAppLink(
        `Hi ${BRAND.name}! I'd like to order handcrafted candles & fresh bouquets in ${BRAND.shortCity}.`
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order or chat on WhatsApp"
      className="fixed bottom-20 right-4 z-[55] hidden md:flex h-14 w-14 items-center justify-center rounded-full bg-sage-600 text-white shadow-xl transition-transform duration-300 hover:scale-105 hover:bg-sage-700"
    >
      <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-sage-400 animate-pulse-ring" />
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}

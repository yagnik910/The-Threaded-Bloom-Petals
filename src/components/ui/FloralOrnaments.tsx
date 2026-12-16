import React from "react";
import { cn } from "@/lib/utils";

export function CornerRoseIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M18 196 C54 150, 88 122, 134 94"
        stroke="#8DA28E"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.55"
      />
      <ellipse
        cx="72"
        cy="146"
        rx="22"
        ry="9"
        transform="rotate(-35 72 146)"
        fill="#8DA28E"
        opacity="0.28"
      />
      <ellipse
        cx="106"
        cy="126"
        rx="20"
        ry="8"
        transform="rotate(24 106 126)"
        fill="#8DA28E"
        opacity="0.25"
      />
      <circle cx="136" cy="92" r="28" fill="#F6D9DB" opacity="0.65" />
      <circle cx="136" cy="92" r="18" fill="#C97A7E" opacity="0.55" />
      <circle cx="136" cy="92" r="8" fill="#A8595E" opacity="0.5" />
      <circle cx="166" cy="64" r="14" fill="#F4E8D6" opacity="0.8" />
      <circle cx="166" cy="64" r="7" fill="#D4A359" opacity="0.45" />
    </svg>
  );
}

export function CornerLilyIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      <path
        d="M198 198 C154 154, 128 118, 92 78"
        stroke="#8DA28E"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M92 78 C66 42, 34 52, 54 88 C68 96, 86 92, 92 78 Z"
        fill="#FCEEEF"
        stroke="#C97A7E"
        strokeOpacity="0.35"
      />
      <path
        d="M92 78 C118 38, 146 56, 122 88 C110 96, 98 90, 92 78 Z"
        fill="#F6D9DB"
        stroke="#C97A7E"
        strokeOpacity="0.35"
      />
      <path
        d="M92 78 C84 36, 110 20, 110 60 C110 72, 100 78, 92 78 Z"
        fill="#FDF9F3"
        stroke="#D4A359"
        strokeOpacity="0.4"
      />
      <circle cx="92" cy="76" r="4" fill="#D4A359" />
      <ellipse
        cx="148"
        cy="144"
        rx="24"
        ry="9"
        transform="rotate(35 148 144)"
        fill="#8DA28E"
        opacity="0.28"
      />
    </svg>
  );
}

export function CandleLogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M20 4 C24 10 23.5 15.5 20 17.5 C16.5 15.5 16 10 20 4 Z"
        fill="#D4A359"
      />
      <ellipse cx="20" cy="13.5" rx="1.6" ry="3" fill="#FFF7D6" />
      <rect
        x="12"
        y="19"
        width="16"
        height="16"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path
        d="M15 24 C17 22 23 22 25 24"
        stroke="#C97A7E"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

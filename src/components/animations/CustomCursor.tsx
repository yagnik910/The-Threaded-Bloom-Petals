"use client";

import React, { useEffect, useState } from "react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [mode, setMode] = useState<"default" | "link" | "view">("default");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setVisible(true);
      setPos({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-cursor="view"]')) {
        setMode("view");
      } else if (target.closest("a, button, [role='button'], input, select, textarea")) {
        setMode("link");
      } else {
        setMode("default");
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  if (!enabled || !visible) return null;

  return (
    <>
      {/* Inner dot */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${pos.x - 4}px, ${pos.y - 4}px, 0)`,
        }}
        className="pointer-events-none fixed left-0 top-0 z-[95] h-2 w-2 rounded-full bg-rose-deep transition-opacity duration-200"
      />
      {/* Outer soft ring */}
      <div
        aria-hidden="true"
        style={{
          transform: `translate3d(${pos.x - (mode === "view" ? 28 : mode === "link" ? 22 : 16)}px, ${
            pos.y - (mode === "view" ? 28 : mode === "link" ? 22 : 16)
          }px, 0)`,
        }}
        className={`pointer-events-none fixed left-0 top-0 z-[94] flex items-center justify-center rounded-full border transition-all duration-150 ease-out ${
          mode === "view"
            ? "h-14 w-14 border-cream-50/70 bg-charcoal-900/75 text-[10px] font-medium uppercase tracking-widest text-cream-50 backdrop-blur-sm"
            : mode === "link"
            ? "h-11 w-11 border-rose-dusty/70 bg-blush-200/25"
            : "h-8 w-8 border-charcoal-900/25 bg-transparent"
        }`}
      >
        {mode === "view" ? "View" : null}
      </div>
    </>
  );
}

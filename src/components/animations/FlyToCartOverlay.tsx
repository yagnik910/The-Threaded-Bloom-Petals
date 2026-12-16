"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "@/context/StoreContext";
import { getOptimisedImageUrl } from "@/lib/cloudinary";

export function FlyToCartOverlay() {
  const { flyingItems, petalBursts } = useStore();
  const [targetPos, setTargetPos] = useState({ x: 0, y: 24 });

  useEffect(() => {
    const updateTarget = () => {
      const el = document.querySelector('[data-cart-target="true"]');
      if (el) {
        const r = el.getBoundingClientRect();
        setTargetPos({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      } else {
        setTargetPos({ x: window.innerWidth - 48, y: 28 });
      }
    };
    updateTarget();
    window.addEventListener("resize", updateTarget);
    return () => window.removeEventListener("resize", updateTarget);
  }, [flyingItems.length]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[98] overflow-hidden">
      <AnimatePresence>
        {flyingItems.map((item) => (
          <motion.img
            key={item.id}
            src={getOptimisedImageUrl(item.image)}
            alt=""
            initial={{
              x: item.x - 28,
              y: item.y - 28,
              width: 56,
              height: 56,
              opacity: 1,
              scale: 1,
              borderRadius: "16px",
            }}
            animate={{
              x: targetPos.x - 14,
              y: targetPos.y - 14,
              width: 24,
              height: 24,
              opacity: 0.2,
              scale: 0.45,
              borderRadius: "999px",
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
            className="fixed left-0 top-0 object-cover shadow-lg ring-2 ring-gold-400/50"
          />
        ))}
      </AnimatePresence>

      {/* Bouquet Add-to-Cart Petal Burst */}
      <AnimatePresence>
        {petalBursts.map((burst) => (
          <div
            key={burst.id}
            style={{ left: burst.x, top: burst.y }}
            className="fixed h-0 w-0"
          >
            {Array.from({ length: 10 }).map((_, idx) => {
              const angle = (idx / 10) * Math.PI * 2;
              const dist = 42 + (idx % 3) * 18;
              return (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 1, rotate: 0 }}
                  animate={{
                    x: Math.cos(angle) * dist,
                    y: Math.sin(angle) * dist - 14,
                    scale: 1,
                    opacity: 0,
                    rotate: idx * 45,
                  }}
                  transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute block h-3 w-2 rounded-full ${
                    idx % 2 === 0 ? "bg-blush-400" : "bg-rose-dusty"
                  }`}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

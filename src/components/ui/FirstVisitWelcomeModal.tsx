"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Gift, Sparkles, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { useStore } from "@/context/StoreContext";

const WELCOME_SEEN_KEY = "vp_welcome_seen_v1";

const WELCOME_COUPON = {
  code: "FIRSTGLOW",
  discountType: "percent" as const,
  value: 15,
  minOrder: 999,
  description: "15% welcome treat on your first order (min ₹999)",
  active: true,
};

export function FirstVisitWelcomeModal() {
  const { setAppliedCoupon } = useStore();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [scopeKey, setScopeKey] = useState<string>(WELCOME_SEEN_KEY);

  useEffect(() => {
    // Only show for brand-new users (persistent across sessions via HttpOnly visitor cookie + scoped localStorage)
    let timer: ReturnType<typeof setTimeout>;
    fetch("/api/visitor/state", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        const scopedSeenKey = data.clientScope
          ? `vp_welcome_seen_${data.clientScope}`
          : WELCOME_SEEN_KEY;
        setScopeKey(scopedSeenKey);

        try {
          localStorage.removeItem(WELCOME_SEEN_KEY);
        } catch {
          // ignore
        }

        let alreadySeen = false;
        try {
          alreadySeen =
            localStorage.getItem(scopedSeenKey) === "1" ||
            Boolean(data.state?.welcomeSeen);
        } catch {
          alreadySeen = Boolean(data.state?.welcomeSeen);
        }

        if (data.isNewVisitor && !alreadySeen) {
          // Wait until opening candle preloader finishes (~3.0s)
          const waitMs =
            sessionStorage.getItem("vp_intro_seen") === "1" ? 900 : 3100;
          timer = setTimeout(() => {
            setOpen(true);
            try {
              localStorage.setItem(scopedSeenKey, "1");
            } catch {
              // ignore
            }
            fetch("/api/visitor/state", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ welcomeSeen: true }),
            }).catch(() => {});
          }, waitMs);
        } else {
          try {
            localStorage.setItem(scopedSeenKey, "1");
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {});

    return () => clearTimeout(timer);
  }, []);

  const handleCopy = () => {
    navigator.clipboard?.writeText(WELCOME_COUPON.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClaim = () => {
    setAppliedCoupon(WELCOME_COUPON);
    setClaimed(true);
    setTimeout(() => setOpen(false), 950);
  };

  const handleClose = () => {
    try {
      localStorage.setItem(scopeKey, "1");
    } catch {
      // ignore
    }
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-[88] flex items-center justify-center bg-charcoal-900/55 p-4 backdrop-blur-sm"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="New visitor welcome gift code"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-3xl border border-gold-400/35 bg-cream-100 p-7 text-center shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close welcome offer"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream-50 text-charcoal-700 shadow-sm hover:text-charcoal-900"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blush-100 text-rose-deep shadow-inner">
              <Gift className="h-6 w-6" />
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-rose-deep">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              First-Time Visitor Treat
            </p>

            <h2 className="mt-2 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              Welcome to {BRAND.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
              Enjoy <strong>15% OFF</strong> your first handcrafted candle or bouquet
              order (min ₹999). Your bag &amp; gift code stay safely saved when you
              return.
            </p>

            {/* Coupon Pill */}
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-dashed border-gold-500/60 bg-cream-50 px-4 py-3">
              <div className="text-left">
                <span className="block text-[10px] uppercase tracking-widest text-charcoal-500">
                  Exclusive Code
                </span>
                <span className="font-mono text-lg font-bold tracking-widest text-rose-deep">
                  {WELCOME_COUPON.code}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/15 bg-cream-100 px-3.5 py-1.5 text-xs font-medium text-charcoal-900 hover:border-rose-dusty"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-sage-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={handleClaim}
                className="w-full rounded-full bg-charcoal-900 py-3.5 text-xs font-medium uppercase tracking-wider text-cream-50 transition hover:bg-rose-deep"
              >
                {claimed
                  ? "Applied to Your Bag ✓"
                  : "Apply 15% Off & Start Shopping"}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="text-xs text-charcoal-500 hover:text-charcoal-900"
              >
                No thanks, continue browsing
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

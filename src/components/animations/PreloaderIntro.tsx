"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BRAND } from "@/config/brand";

const PHRASES = [
  "Handmade Candles · Heartfelt Glow",
  "Handmade Bouquets · Blooms From The Heart",
];

const FLOATING_PETALS = [
  { left: "10%", delay: 0.05, size: 10, color: "bg-blush-300/75" },
  { left: "24%", delay: 0.25, size: 8, color: "bg-gold-200/80" },
  { left: "42%", delay: 0.15, size: 11, color: "bg-rose-muted/60" },
  { left: "61%", delay: 0.35, size: 9, color: "bg-blush-200/85" },
  { left: "78%", delay: 0.1, size: 10, color: "bg-gold-200/75" },
  { left: "90%", delay: 0.3, size: 8, color: "bg-blush-300/70" },
];

export function PreloaderIntro() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    const p = window.location.pathname || "/";
    const isAdmin = p.startsWith("/admin");
    const navEntries = performance.getEntriesByType?.("navigation") as
      | PerformanceNavigationTiming[]
      | undefined;
    const isReload = navEntries?.[0]?.type === "reload";

    let forceReloadIntro = false;
    try {
      forceReloadIntro = sessionStorage.getItem("vp_force_intro_once") === "1";
      if (forceReloadIntro) {
        sessionStorage.removeItem("vp_force_intro_once");
      }
    } catch {
      // ignore
    }

    // Fallback safety net: if browser reloaded on a subpage, redirect to "/" starting screen
    if (!isAdmin && p !== "/" && (isReload || forceReloadIntro)) {
      try {
        sessionStorage.setItem("vp_force_intro_once", "1");
      } catch {
        // ignore
      }
      window.location.replace("/");
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("vp_intro_seen");
    if (reduced || isAdmin || (seen === "1" && !forceReloadIntro && !isReload)) {
      document.documentElement.removeAttribute("data-vp-preloading");
      return;
    }

    window.scrollTo(0, 0);
    setVisible(true);
    document.documentElement.removeAttribute("data-vp-preloading");

    const start = performance.now();
    const fillDuration = 2050;
    let rafId = 0;
    let finished = false;

    const finishIntro = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      setTimeout(() => setLifting(true), 180);
      setTimeout(() => {
        sessionStorage.setItem("vp_intro_seen", "1");
        setVisible(false);
      }, 920);
    };

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / fillDuration);
      const eased = 1 - Math.pow(1 - t, 2.5);
      setProgress(Math.min(100, Math.round(eased * 100)));

      if (elapsed >= fillDuration) {
        finishIntro();
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const phraseTimer = setTimeout(() => {
      setPhraseIdx(1);
    }, 1020);

    const hardCap = setTimeout(finishIntro, 2100);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(phraseTimer);
      clearTimeout(hardCap);
    };
  }, []);

  const handleSkip = () => {
    sessionStorage.setItem("vp_intro_seen", "1");
    setLifting(true);
    setTimeout(() => setVisible(false), 550);
  };

  if (!visible) return null;

  return (
    <motion.div
      aria-label="Opening animation"
      initial={{ y: "0%" }}
      animate={{ y: lifting ? "-104%" : "0%" }}
      transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-cream-100 px-6 text-center text-charcoal-900 shadow-[0_30px_90px_rgba(36,27,24,0.35)] select-none"
    >
      {/* Ambient blush & warm gold light washes */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(246,217,219,0.55),transparent_52%),radial-gradient(circle_at_72%_75%,rgba(212,163,89,0.22),transparent_50%)]" />

      {/* Gentle rising petals / silk motes */}
      {FLOATING_PETALS.map((p, idx) => (
        <motion.span
          key={idx}
          style={{ left: p.left, width: p.size, height: p.size * 1.35 }}
          initial={{ y: "105vh", opacity: 0, rotate: 0 }}
          animate={{
            y: "-15vh",
            opacity: [0, 0.75, 0],
            rotate: idx % 2 === 0 ? 180 : -180,
          }}
          transition={{
            duration: 3.1,
            delay: p.delay,
            repeat: Infinity,
            ease: "easeOut",
          }}
          className={`pointer-events-none absolute top-0 rounded-full blur-[0.4px] ${p.color}`}
        />
      ))}

      {/* Center Stage */}
      <div className="relative z-10 flex w-full max-w-xl flex-col items-center">
        {/* Continuous Golden Thread Flourish SVG */}
        <svg
          viewBox="0 0 360 70"
          className="mb-3 h-12 w-72 overflow-visible sm:h-14 sm:w-80"
          aria-hidden="true"
        >
          <motion.path
            d="M 15 45 C 75 5, 130 65, 180 35 C 230 5, 285 65, 345 25"
            fill="none"
            stroke="url(#threadGrad)"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
          />
          <defs>
            <linearGradient id="threadGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#D4A359" stopOpacity="0.2" />
              <stop offset="50%" stopColor="#C97A7E" />
              <stop offset="100%" stopColor="#D4A359" stopOpacity="0.25" />
            </linearGradient>
          </defs>
        </svg>

        {/* Single Combined Circular Brand Medallion */}
        <div className="relative flex items-center justify-center">
          <motion.div
            animate={{ scale: [0.95, 1.12, 0.95], opacity: [0.45, 0.85, 0.45] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute h-36 w-36 rounded-full bg-blush-200/75 blur-2xl"
          />

          <motion.div
            initial={{ scale: 0.7, opacity: 0, rotate: -6 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BRAND.logo}
              alt={BRAND.name}
              className="h-28 w-28 rounded-full border-2 border-gold-400/70 object-cover shadow-card sm:h-32 sm:w-32"
            />
          </motion.div>
        </div>

        {/* Masked Editorial Brand Title */}
        <div className="mt-6 overflow-hidden">
          <motion.h1
            initial={{ y: "100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-3xl font-semibold tracking-tight text-charcoal-900 sm:text-5xl"
          >
            {BRAND.name}
          </motion.h1>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45, duration: 0.6 }}
          className="mt-2 text-[11px] uppercase tracking-[0.32em] text-rose-deep"
        >
          {BRAND.shortCity} · All-India Delivery
        </motion.p>

        {/* Crossfading Poetic Subtitle */}
        <div className="mt-5 h-7 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={PHRASES[phraseIdx]}
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="font-serif text-lg italic text-charcoal-700 sm:text-xl"
            >
              {PHRASES[phraseIdx]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Hairline Silk Thread Progress Bar + Percentage */}
        <div className="mt-7 w-56 sm:w-64">
          <div className="h-[2px] w-full overflow-hidden rounded-full bg-charcoal-900/10">
            <div
              style={{ width: `${progress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-rose-dusty via-gold-400 to-rose-deep transition-[width] duration-75"
            />
          </div>
          <p className="mt-2 font-mono text-[11px] tracking-[0.3em] text-charcoal-500">
            {String(progress).padStart(2, "0")}%
          </p>
        </div>

        <button
          type="button"
          onClick={handleSkip}
          className="mt-7 rounded-full border border-charcoal-900/15 bg-cream-50/90 px-5 py-1.5 text-[11px] uppercase tracking-[0.2em] text-charcoal-700 shadow-sm transition hover:border-rose-dusty hover:text-charcoal-900"
        >
          Skip intro
        </button>
      </div>
    </motion.div>
  );
}

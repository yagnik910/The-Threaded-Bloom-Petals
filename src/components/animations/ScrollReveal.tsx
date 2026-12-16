"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

export function MaskRevealHeading({
  children,
  className,
  as = "h2",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
  delay?: number;
}) {
  const Tag = motion[as];
  return (
    <div className="overflow-hidden">
      <Tag
        initial={{ y: "28%", opacity: 0.2 }}
        whileInView={{ y: "0%", opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </Tag>
    </div>
  );
}

export function BloomLettersHeading({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const letters = text.split("");
  return (
    <h2 className={cn("flex flex-wrap", className)} aria-label={text}>
      {letters.map((ch, idx) => (
        <motion.span
          key={idx}
          initial={{ scale: 0.75, rotate: -8, opacity: 0.2 }}
          whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{
            duration: 0.45,
            delay: Math.min(idx * 0.02, 0.4),
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block origin-bottom"
        >
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </h2>
  );
}

export function AnimatedCounter({
  target,
  suffix = "",
  decimals = 0,
}: {
  target: number;
  suffix?: string;
  decimals?: number;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setVal(target);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

export function ClipRevealBox({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ clipPath: "inset(8% 0% 8% 0% round 24px)", scale: 1.06, opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)", scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={cn("overflow-hidden", className)}
    >
      {children}
    </motion.div>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

export function LenisProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const onBeforeUnload = () => {
      try {
        if (!window.location.pathname.startsWith("/admin")) {
          sessionStorage.setItem("vp_pending_reload", "1");
          sessionStorage.setItem("vp_force_intro_once", "1");
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  useEffect(() => {
    // Always start at the top when user opens or reopens the website
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;
    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const resetTop = () => {
      if (!window.location.hash) {
        lenis.scrollTo(0, { immediate: true });
        window.scrollTo(0, 0);
      }
    };

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) resetTop();
    };

    window.addEventListener("load", resetTop, { once: true });
    window.addEventListener("pageshow", onPageShow);

    return () => {
      window.removeEventListener("load", resetTop);
      window.removeEventListener("pageshow", onPageShow);
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (window.location.hash) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname]);

  return <>{children}</>;
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Film, Instagram, Play, Sparkles, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { INSTAGRAM_GALLERY } from "@/data/seed";
import { ClipRevealBox, MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import type { InstagramShowcaseItem } from "@/types";

export function InstagramGallerySection() {
  const [accountFilter, setAccountFilter] = useState<
    "all" | "thethreadedpetals_" | "thethreadedbloom_"
  >("all");
  const [activeReel, setActiveReel] = useState<InstagramShowcaseItem | null>(null);

  const visiblePosts =
    accountFilter === "all"
      ? INSTAGRAM_GALLERY
      : INSTAGRAM_GALLERY.filter((p) => p.accountHandle === accountFilter);

  return (
    <section id="instagram" className="bg-blush-100/45 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              Reels, Photos &amp; Table Styling Moments
            </p>
            <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
              Our Instagram Studios
            </MaskRevealHeading>
            <p className="mt-2 max-w-2xl text-sm text-charcoal-700">
              Follow both of our creative handles for daily table decor reels,
              threaded blooms, and small-batch candle pours.
            </p>
          </div>

          {/* Direct Links to Both Official Instagram Accounts */}
          <div className="flex flex-wrap gap-2.5">
            {BRAND.instagramAccounts.map((acc) => (
              <a
                key={acc.handle}
                href={acc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-charcoal-900/15 bg-cream-50 px-4 py-2.5 text-xs font-medium text-charcoal-900 shadow-sm transition hover:border-rose-dusty hover:text-rose-deep"
              >
                <Instagram className="h-4 w-4 text-rose-deep" />
                <span>@{acc.handle}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
            ))}
          </div>
        </div>

        {/* Account Filter Pills */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            { id: "all", label: "All Highlights (Reels & Photos)" },
            { id: "thethreadedpetals_", label: "@thethreadedpetals_" },
            { id: "thethreadedbloom_", label: "@thethreadedbloom_" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setAccountFilter(tab.id as typeof accountFilter)
              }
              className={cn(
                "rounded-full px-4 py-2 text-xs font-medium transition",
                accountFilter === tab.id
                  ? "bg-charcoal-900 text-cream-50"
                  : "border border-charcoal-900/15 bg-cream-50 text-charcoal-700 hover:border-rose-dusty"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Reels & Photos Grid */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-6">
          {visiblePosts.map((post) => (
            <div key={post.id} className="group flex flex-col">
              <button
                type="button"
                onClick={() => setActiveReel(post)}
                className="block w-full text-left"
              >
                <ClipRevealBox className="relative aspect-[4/5] rounded-2xl border border-charcoal-900/10 bg-cream-50 shadow-soft">
                  {post.videoUrl ? (
                    <video
                      src={post.videoUrl}
                      poster={post.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <SmartImage
                      src={post.image}
                      alt={post.caption}
                      className={cn(
                        "h-full w-full transition-transform duration-700 group-hover:scale-105",
                        post.mediaType === "video" && "animate-ken-burns"
                      )}
                    />
                  )}

                  {/* Top badge: Reel/Video or Photo */}
                  <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-charcoal-900/80 px-2.5 py-1 text-[10px] font-medium text-cream-50 backdrop-blur-sm">
                    {post.mediaType === "video" ? (
                      <>
                        <Play className="h-2.5 w-2.5 fill-gold-400 text-gold-400" />
                        Reel
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-2.5 w-2.5 text-blush-200" />
                        Photo
                      </>
                    )}
                  </div>

                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-charcoal-900/85 via-charcoal-900/20 to-transparent p-3">
                    <span className="text-[10px] font-medium text-gold-200">
                      @{post.accountHandle}
                    </span>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-cream-50">
                      {post.caption}
                    </p>
                  </div>
                </ClipRevealBox>
              </button>

              <div className="mt-2 flex items-center justify-between px-1 text-[11px]">
                <Link
                  href={post.linkedHref}
                  className="font-medium text-charcoal-800 hover:text-rose-deep"
                >
                  {post.tag}
                </Link>
                <a
                  href={post.accountUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-deep hover:underline"
                >
                  IG ↗
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Reel / Post Lightbox Modal */}
      <AnimatePresence>
        {activeReel && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveReel(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-charcoal-900/65 p-4 backdrop-blur-sm"
          >
            <motion.div
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-3xl border border-gold-400/25 bg-cream-100 shadow-2xl sm:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => setActiveReel(null)}
                aria-label="Close"
                className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-cream-50/90 shadow"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="relative aspect-[4/5] bg-charcoal-900 overflow-hidden">
                {activeReel.videoUrl ? (
                  <video
                    src={activeReel.videoUrl}
                    poster={activeReel.image}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="h-full w-full object-cover"
                  />
                ) : activeReel.embedUrl ? (
                  <iframe
                    src={activeReel.embedUrl}
                    title={activeReel.caption}
                    className="h-full w-full border-0 bg-white"
                    allow="autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <>
                    <SmartImage
                      src={activeReel.image}
                      alt={activeReel.caption}
                      className="h-full w-full animate-ken-burns"
                    />
                    {activeReel.mediaType === "video" && (
                      <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-charcoal-900/80 px-3 py-1 text-[11px] text-cream-50 backdrop-blur-sm">
                        <Film className="h-3.5 w-3.5 text-gold-400" />
                        Watch full reel on Instagram
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="flex flex-col justify-between p-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3 py-1 text-[11px] font-medium text-rose-deep">
                    <Instagram className="h-3 w-3" />@{activeReel.accountHandle}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl font-semibold text-charcoal-900">
                    {activeReel.accountLabel}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                    {activeReel.caption}
                  </p>
                  <p className="mt-3 text-xs text-charcoal-500">
                    ♥ {activeReel.likes} likes · {activeReel.tag}
                  </p>
                </div>

                <div className="mt-6 space-y-2.5">
                  <Link
                    href={activeReel.linkedHref}
                    onClick={() => setActiveReel(null)}
                    className="flex w-full items-center justify-center rounded-full bg-charcoal-900 py-3 text-xs font-medium text-cream-50 hover:bg-rose-deep"
                  >
                    Shop / Book This Look →
                  </Link>
                  <a
                    href={activeReel.accountUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-1.5 rounded-full border border-charcoal-900/20 bg-cream-50 py-3 text-xs font-medium text-charcoal-900 hover:border-rose-dusty"
                  >
                    <Instagram className="h-3.5 w-3.5 text-rose-deep" />
                    Open @{activeReel.accountHandle} on Instagram
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

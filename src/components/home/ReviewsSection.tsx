"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, PenLine, Star, X } from "lucide-react";
import { BRAND } from "@/config/brand";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { SmartImage } from "@/components/ui/SmartImage";
import type { Review } from "@/types";

export function ReviewsSection({ initialReviews }: { initialReviews: Review[] }) {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [pageIdx, setPageIdx] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [authorName, setAuthorName] = useState("");
  const [city, setCity] = useState<string>(BRAND.shortCity);
  const [rating, setRating] = useState(5);
  const [occasion, setOccasion] = useState("Birthday");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const visibleReviews =
    reviews.length <= 3
      ? reviews
      : [
          reviews[pageIdx % reviews.length],
          reviews[(pageIdx + 1) % reviews.length],
          reviews[(pageIdx + 2) % reviews.length],
        ];

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedMsg(null);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName,
          city,
          rating,
          occasion,
          title,
          comment,
        }),
      });
      const data = await res.json();
      if (res.ok && data.review) {
        setReviews((prev) => [data.review, ...prev]);
        setPageIdx(0);
        setAuthorName("");
        setTitle("");
        setComment("");
        setSubmittedMsg("Thank you! Your story is now live.");
        setTimeout(() => {
          setModalOpen(false);
          setSubmittedMsg(null);
        }, 900);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="relative bg-cream-100 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              Real Stories &amp; Celebrations
            </p>
            <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
              Loved Across India
            </MaskRevealHeading>
            <p className="mt-2 text-sm text-charcoal-700">
              Rated {BRAND.rating}/5 across{" "}
              {BRAND.happyCustomersCount.toLocaleString("en-IN")}+ warm deliveries &amp;
              Surat table setups.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {reviews.length > 3 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous reviews"
                  onClick={() =>
                    setPageIdx((i) => (i - 1 + reviews.length) % reviews.length)
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-900/15 bg-cream-50 hover:border-rose-dusty"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next reviews"
                  onClick={() => setPageIdx((i) => (i + 1) % reviews.length)}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-charcoal-900/15 bg-cream-50 hover:border-rose-dusty"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-charcoal-900 px-5 py-2.5 text-xs font-medium text-cream-50 transition hover:bg-rose-deep"
            >
              <PenLine className="h-3.5 w-3.5" />
              Write a Review
            </button>
          </div>
        </div>

        {/* Empty State or Review Carousel */}
        {reviews.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-dashed border-charcoal-900/20 bg-cream-50 p-12 text-center">
            <p className="font-serif text-3xl text-charcoal-900">
              Be our first storyteller!
            </p>
            <p className="mt-2 text-sm text-charcoal-500">
              Share how our candles or bouquets lit up your celebration.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-5 rounded-full bg-rose-deep px-6 py-2.5 text-xs font-medium text-white"
            >
              Share Your Review
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {visibleReviews.map((rev, idx) => (
              <motion.article
                key={`${rev.id}-${pageIdx}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.07 }}
                className="flex flex-col justify-between rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-gold-500">
                      {Array.from({ length: rev.rating }).map((_, sIdx) => (
                        <Star key={sIdx} className="h-4 w-4 fill-gold-400" />
                      ))}
                    </div>
                    {rev.occasion && (
                      <span className="rounded-full bg-blush-100 px-2.5 py-0.5 text-[11px] font-medium text-rose-deep">
                        {rev.occasion}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 font-serif text-xl font-semibold text-charcoal-900">
                    {rev.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 flex items-center gap-3 border-t border-charcoal-900/10 pt-4">
                  {rev.photoUrl && (
                    <SmartImage
                      src={rev.photoUrl}
                      alt={rev.title}
                      className="h-12 w-12 shrink-0 rounded-xl"
                    />
                  )}
                  <div>
                    <p className="text-sm font-semibold text-charcoal-900">
                      {rev.authorName}
                    </p>
                    <p className="text-xs text-charcoal-500">{rev.city}</p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[85] flex items-center justify-center bg-charcoal-900/55 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSubmitReview}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg rounded-3xl border border-gold-400/20 bg-cream-100 p-6 shadow-2xl sm:p-8"
            >
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-cream-50"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-serif text-3xl font-semibold text-charcoal-900">
                Write a Review
              </h3>
              <p className="mt-1 text-xs text-charcoal-500">
                Tell others how your gift arrived and felt.
              </p>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Your name"
                    className="rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Area / City"
                    className="rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="flex items-center justify-between rounded-xl border border-charcoal-900/10 bg-cream-50 px-4 py-2.5">
                  <span className="text-xs font-medium text-charcoal-700">Your Rating</span>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= rating
                              ? "fill-gold-400 text-gold-500"
                              : "text-charcoal-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Review headline"
                    className="rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2.5 text-sm"
                  />
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2.5 text-sm"
                  >
                    <option>Birthday</option>
                    <option>Anniversary</option>
                    <option>Wedding</option>
                    <option>Festival</option>
                    <option>Just Because</option>
                  </select>
                </div>

                <textarea
                  required
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience with the scent, blooms, or delivery..."
                  className="w-full rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2.5 text-sm"
                />

                {submittedMsg && (
                  <p className="text-xs font-medium text-sage-700">{submittedMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-charcoal-900 py-3 text-sm font-medium text-cream-50 transition hover:bg-rose-deep"
                >
                  {submitting ? "Submitting..." : "Publish Review"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

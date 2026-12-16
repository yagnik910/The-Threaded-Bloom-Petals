"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  ShoppingBag,
  X,
  ZoomIn,
} from "lucide-react";
import { formatINR } from "@/config/brand";
import { BOUQUET_ADDONS } from "@/data/seed";
import { useStore } from "@/context/StoreContext";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import type { AddonOption } from "@/types";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart } = useStore();
  const [imgIdx, setImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedScent, setSelectedScent] = useState("");
  const [selectedAddons, setSelectedAddons] = useState<AddonOption[]>([]);
  const [messageCard, setMessageCard] = useState("");
  const [qty, setQty] = useState(1);
  const modalImgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!quickViewProduct) return;
    setImgIdx(0);
    setZoomed(false);
    setVariantIdx(0);
    setSelectedScent(
      quickViewProduct.scents?.[0] ||
        quickViewProduct.variants[0]?.scentOrStyle ||
        ""
    );
    setSelectedAddons([]);
    setMessageCard("");
    setQty(1);
  }, [quickViewProduct]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeQuickView]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const activeVariant = product.variants[variantIdx] || product.variants[0];
  const addonTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
  const totalUnitPrice = (activeVariant?.price || product.basePrice) + addonTotal;

  const toggleAddon = (addon: AddonOption) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const handleAdd = () => {
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        kind: product.kind,
        name: product.name,
        image: product.images[0],
        variantId: activeVariant.id,
        variantLabel: activeVariant.label,
        scentOrStyle: selectedScent || activeVariant.scentOrStyle,
        unitPrice: activeVariant.price,
        quantity: qty,
        addons: selectedAddons,
        messageCard: messageCard.trim() || undefined,
      },
      {
        openDrawer: true,
        sourceEl: modalImgRef.current,
        triggerPetalBurst: product.kind === "bouquet",
      }
    );
    closeQuickView();
  };

  const detailHref =
    product.kind === "candle"
      ? `/candles/${product.slug}`
      : product.kind === "bouquet"
      ? `/bouquets/${product.slug}`
      : product.kind === "table-decor"
      ? `/table-decor#${product.slug}`
      : `/combos#${product.slug}`;

  return (
    <AnimatePresence>
      <motion.div
        key="qv-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeQuickView}
        className="fixed inset-0 z-[85] flex items-center justify-center bg-charcoal-900/55 p-3 backdrop-blur-sm sm:p-6"
      >
        <motion.div
          key="qv-dialog"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${product.name}`}
          initial={{ opacity: 0, scale: 0.93, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 14 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl border border-gold-400/20 bg-cream-100 shadow-2xl md:grid-cols-2"
        >
          <button
            type="button"
            onClick={closeQuickView}
            aria-label="Close quick view"
            className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-cream-50/90 text-charcoal-900 shadow hover:bg-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Left Gallery with Swipe & Pinch/Click Zoom */}
          <div className="relative flex flex-col justify-between bg-cream-200/45 p-5">
            <div
              ref={modalImgRef}
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-cream-50"
            >
              <SmartImage
                src={product.images[imgIdx] || product.images[0]}
                alt={product.name}
                className={cn(
                  "h-full w-full object-cover transition-transform duration-500",
                  zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                )}
              />
              <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-charcoal-900/75 px-2.5 py-1 text-[11px] text-cream-50 backdrop-blur-sm">
                <ZoomIn className="h-3 w-3" />
                {zoomed ? "Reset" : "Tap to zoom"}
              </span>

              {product.images.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImgIdx((i) => (i - 1 + product.images.length) % product.images.length);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-cream-50/90 shadow"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImgIdx((i) => (i + 1) % product.images.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-cream-50/90 shadow"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={cn(
                      "h-14 w-14 overflow-hidden rounded-xl border-2 transition",
                      imgIdx === i ? "border-rose-deep" : "border-transparent opacity-65"
                    )}
                  >
                    <SmartImage src={img} alt="" className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Configuration */}
          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-rose-deep">
                  {product.kind} · {product.category}
                </p>
                <h3 className="mt-1 font-serif text-3xl font-semibold text-charcoal-900">
                  {product.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-charcoal-700">
                  {product.shortDescription}
                </p>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className="font-serif text-2xl font-semibold text-charcoal-900">
                  {formatINR(totalUnitPrice)}
                </span>
                {activeVariant?.compareAtPrice && (
                  <span className="text-sm text-charcoal-500 line-through">
                    {formatINR(activeVariant.compareAtPrice)}
                  </span>
                )}
              </div>

              {/* Size / Variant Selector */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700">
                  Select Size / Pack
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((v, idx) => (
                    <motion.button
                      key={v.id}
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setVariantIdx(idx)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                        variantIdx === idx
                          ? "border-charcoal-900 bg-charcoal-900 text-cream-50 shadow-sm"
                          : "border-charcoal-900/15 bg-cream-50 text-charcoal-800 hover:border-rose-dusty"
                      )}
                    >
                      {v.label} · {formatINR(v.price)}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Scent selector for candles */}
              {product.scents && product.scents.length > 0 && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700">
                    Fragrance Note
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {product.scents.map((scent) => (
                      <motion.button
                        key={scent}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedScent(scent)}
                        className={cn(
                          "rounded-full border px-3 py-1.5 text-xs transition",
                          selectedScent === scent
                            ? "border-rose-deep bg-blush-200/70 font-medium text-charcoal-900"
                            : "border-charcoal-900/15 bg-cream-50 text-charcoal-700"
                        )}
                      >
                        {scent}
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}

              {/* Bouquet Add-ons */}
              {product.kind === "bouquet" && (
                <div>
                  <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700">
                    Make it extra special
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {BOUQUET_ADDONS.map((addon) => {
                      const active = selectedAddons.some((a) => a.id === addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon)}
                          className={cn(
                            "flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition",
                            active
                              ? "border-sage-600 bg-sage-100 text-charcoal-900"
                              : "border-charcoal-900/10 bg-cream-50 text-charcoal-700"
                          )}
                        >
                          <span className="truncate pr-1">
                            {addon.emoji} {addon.name}
                          </span>
                          <span className="flex shrink-0 items-center gap-1 font-medium">
                            +{formatINR(addon.price)}
                            {active && <Check className="h-3.5 w-3.5 text-sage-700" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Message card input */}
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700">
                  Complimentary Note (Optional)
                </label>
                <input
                  type="text"
                  value={messageCard}
                  onChange={(e) => setMessageCard(e.target.value)}
                  placeholder="Write a heartfelt line for the card..."
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-50 px-3.5 py-2 text-sm text-charcoal-900 placeholder:text-charcoal-300 focus:border-rose-dusty focus:outline-none"
                />
              </div>
            </div>

            {/* Footer actions */}
            <div className="mt-6 space-y-3 border-t border-charcoal-900/10 pt-4">
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border border-charcoal-900/15 bg-cream-50 px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="p-1.5 text-charcoal-700 hover:text-charcoal-900"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-medium">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase quantity"
                    className="p-1.5 text-charcoal-700 hover:text-charcoal-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock}
                  onClick={handleAdd}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal-900 px-5 py-3 text-sm font-medium text-cream-50 transition hover:bg-rose-deep disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart · {formatINR(totalUnitPrice * qty)}
                </button>
              </div>

              <div className="text-center">
                <Link
                  href={detailHref}
                  onClick={closeQuickView}
                  className="text-xs font-medium text-charcoal-700 underline underline-offset-4 hover:text-rose-deep"
                >
                  View full details, ingredients & delivery calendar →
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

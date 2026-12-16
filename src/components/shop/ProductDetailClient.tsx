"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  Flame,
  Flower2,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  ZoomIn,
} from "lucide-react";
import {
  BRAND,
  buildWhatsAppLink,
  formatINR,
  toAbsoluteAssetUrl,
} from "@/config/brand";
import { BOUQUET_ADDONS } from "@/data/seed";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ui/ProductCard";
import { PincodeCheckerWidget } from "@/components/ui/PincodeCheckerWidget";
import { SmartImage } from "@/components/ui/SmartImage";
import {
  DELIVERY_SLOTS,
  cn,
  getTodayISOInIST,
  isSameDayAvailableNow,
} from "@/lib/utils";
import type { AddonOption, BlockedDate, Product, Review } from "@/types";

interface ProductDetailClientProps {
  product: Product;
  reviews: Review[];
  related: Product[];
}

export function ProductDetailClient({
  product,
  reviews,
  related,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const galleryRef = useRef<HTMLDivElement | null>(null);

  const [imgIdx, setImgIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedScent, setSelectedScent] = useState(
    product.scents?.[0] || product.variants[0]?.scentOrStyle || ""
  );
  const [selectedAddons, setSelectedAddons] = useState<AddonOption[]>([]);
  const [messageCard, setMessageCard] = useState("");
  const [qty, setQty] = useState(1);

  const todayISO = getTodayISOInIST();
  const sameDayOpen = isSameDayAvailableNow();
  const [deliveryDate, setDeliveryDate] = useState(todayISO);
  const [deliverySlot, setDeliverySlot] = useState<string>(DELIVERY_SLOTS[1]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [dateWarning, setDateWarning] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/blocked-dates")
      .then((r) => r.json())
      .then((d) => setBlockedDates(d.blockedDates || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const blocked = blockedDates.find((b) => b.date === deliveryDate);
    if (blocked) {
      setDateWarning(`Unavailable: ${blocked.reason}. Please pick another date.`);
    } else if (deliveryDate === todayISO && !sameDayOpen) {
      setDateWarning(
        `Same-day cut-off (${BRAND.sameDayCutoffHourIST}:00 IST) has passed. Please pick tomorrow or a future date.`
      );
    } else {
      setDateWarning(null);
    }
  }, [deliveryDate, blockedDates, todayISO, sameDayOpen]);

  const activeVariant = product.variants[variantIdx] || product.variants[0];
  const addonSum = selectedAddons.reduce((s, a) => s + a.price, 0);
  const totalUnit = (activeVariant?.price || product.basePrice) + addonSum;
  const wishlisted = isWishlisted(product.id);

  const toggleAddon = (addon: AddonOption) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const buildPayload = () => ({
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
    deliveryDate,
    deliverySlot,
  });

  const handleAddToCart = () => {
    addToCart(buildPayload(), {
      openDrawer: true,
      sourceEl: galleryRef.current,
      triggerPetalBurst: product.kind === "bouquet",
    });
  };

  const handleBuyNow = () => {
    addToCart(buildPayload(), { openDrawer: false });
    router.push("/checkout");
  };

  const whatsappText = [
    `*DIRECT ORDER — ${BRAND.name}*`,
    `Product: *${product.name}*`,
    `Variant: ${activeVariant.label}${selectedScent ? ` · ${selectedScent}` : ""}`,
    `Quantity: ${qty}`,
    selectedAddons.length > 0
      ? `Add-ons: ${selectedAddons.map((a) => `${a.name} (+${formatINR(a.price)})`).join(", ")}`
      : null,
    messageCard.trim() ? `Card Note: "${messageCard.trim()}"` : null,
    `Delivery: ${deliveryDate} | ${deliverySlot}`,
    `Product Image: ${toAbsoluteAssetUrl(product.images[0])}`,
    ``,
    `*BILL SUMMARY*`,
    `Item Price: ${formatINR(activeVariant.price)} × ${qty}`,
    addonSum > 0 ? `Add-ons: ${formatINR(addonSum * qty)}` : null,
    `*Total: ${formatINR(totalUnit * qty)}*`,
  ]
    .filter((l) => l !== null)
    .join("\n");

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Gallery with Interactive Zoom */}
          <div className="lg:col-span-6">
            <div
              ref={galleryRef}
              onClick={() => setZoomed((z) => !z)}
              className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-3xl border border-gold-400/20 bg-cream-50 shadow-card"
            >
              {product.kind === "candle" && (
                <div className="pointer-events-none absolute inset-0 candle-halo" />
              )}
              <SmartImage
                src={product.images[imgIdx] || product.images[0]}
                alt={product.name}
                className={cn(
                  "h-full w-full transition-transform duration-500",
                  zoomed ? "scale-150 cursor-zoom-out" : "scale-100"
                )}
              />
              <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-charcoal-900/80 px-3 py-1.5 text-xs text-cream-50 backdrop-blur-sm">
                <ZoomIn className="h-3.5 w-3.5" />
                {zoomed ? "Click to reset" : "Click to zoom"}
              </span>
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setImgIdx(i)}
                    className={cn(
                      "h-20 w-20 overflow-hidden rounded-2xl border-2 transition",
                      imgIdx === i ? "border-rose-deep" : "border-transparent opacity-70"
                    )}
                  >
                    <SmartImage src={img} alt="" className="h-full w-full" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Purchase Configurator */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.22em] text-rose-deep">
                  {product.kind === "candle" ? (
                    <Flame className="h-3.5 w-3.5" />
                  ) : (
                    <Flower2 className="h-3.5 w-3.5" />
                  )}
                  {product.category}
                </span>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/15 bg-cream-50 px-3 py-1 text-xs"
                >
                  <Heart
                    className={cn(
                      "h-3.5 w-3.5",
                      wishlisted ? "fill-rose-deep text-rose-deep" : "text-charcoal-700"
                    )}
                  />
                  {wishlisted ? "Saved" : "Save"}
                </button>
              </div>

              <h1 className="mt-2 font-serif text-4xl font-semibold text-charcoal-900 sm:text-5xl">
                {product.name}
              </h1>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center gap-1 text-gold-500">
                  <Star className="h-4 w-4 fill-gold-400" />
                  <span className="text-sm font-semibold text-charcoal-900">
                    {product.rating}
                  </span>
                </div>
                <span className="text-xs text-charcoal-500">
                  ({product.reviewCount} verified reviews)
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-3xl font-semibold text-charcoal-900">
                  {formatINR(totalUnit)}
                </span>
                {activeVariant?.compareAtPrice && (
                  <span className="text-base text-charcoal-500 line-through">
                    {formatINR(activeVariant.compareAtPrice)}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-charcoal-700">
                {product.shortDescription}
              </p>
            </div>

            {/* Variants */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Choose Size / Pack
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.variants.map((v, idx) => (
                  <motion.button
                    key={v.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setVariantIdx(idx)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-xs font-medium transition",
                      variantIdx === idx
                        ? "border-charcoal-900 bg-charcoal-900 text-cream-50"
                        : "border-charcoal-900/15 bg-cream-50 text-charcoal-800 hover:border-rose-dusty"
                    )}
                  >
                    {v.label} — {formatINR(v.price)}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Scents */}
            {product.scents && product.scents.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Fragrance Note
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.scents.map((scent) => (
                    <button
                      key={scent}
                      type="button"
                      onClick={() => setSelectedScent(scent)}
                      className={cn(
                        "rounded-full border px-3.5 py-1.5 text-xs transition",
                        selectedScent === scent
                          ? "border-rose-deep bg-blush-100 font-medium text-charcoal-900"
                          : "border-charcoal-900/15 bg-cream-50 text-charcoal-700"
                      )}
                    >
                      {scent}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Add-ons for Bouquets */}
            {product.kind === "bouquet" && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Pair With Add-Ons
                </p>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {BOUQUET_ADDONS.map((addon) => {
                    const active = selectedAddons.some((a) => a.id === addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon)}
                        className={cn(
                          "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition",
                          active
                            ? "border-sage-600 bg-sage-100 font-medium text-charcoal-900"
                            : "border-charcoal-900/10 bg-cream-50 text-charcoal-700"
                        )}
                      >
                        <span>
                          {addon.emoji} {addon.name}
                        </span>
                        <span className="flex items-center gap-1">
                          +{formatINR(addon.price)}
                          {active && <Check className="h-3.5 w-3.5 text-sage-700" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Message Card */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Handwritten Message Card (Free)
              </label>
              <textarea
                rows={2}
                value={messageCard}
                onChange={(e) => setMessageCard(e.target.value)}
                placeholder="Write a personal note for the wax-sealed card..."
                className="mt-1.5 w-full rounded-2xl border border-charcoal-900/15 bg-cream-50 px-4 py-2.5 text-sm focus:border-rose-dusty focus:outline-none"
              />
            </div>

            {/* Delivery Date & Time Slot + Pincode Check */}
            <div className="space-y-3 rounded-2xl border border-charcoal-900/10 bg-cream-50 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    <Calendar className="h-3.5 w-3.5 text-rose-deep" />
                    Delivery Date
                  </label>
                  <input
                    type="date"
                    min={todayISO}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Preferred Time Slot
                  </label>
                  <select
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3 py-2 text-xs"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              {dateWarning && (
                <p className="text-xs font-medium text-rose-deep">{dateWarning}</p>
              )}

              <PincodeCheckerWidget variant="light" />
            </div>

            {/* Quantity + Primary Buttons */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center rounded-full border border-charcoal-900/15 bg-cream-50 px-2 py-1.5">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease"
                    className="p-1.5"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    aria-label="Increase"
                    className="p-1.5"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.inStock || Boolean(dateWarning)}
                  onClick={handleAddToCart}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal-900 px-6 py-3.5 text-sm font-medium text-cream-50 transition hover:bg-rose-deep disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart · {formatINR(totalUnit * qty)}
                </button>

                <button
                  type="button"
                  disabled={!product.inStock || Boolean(dateWarning)}
                  onClick={handleBuyNow}
                  className="rounded-full border border-charcoal-900 bg-cream-50 px-6 py-3.5 text-sm font-medium text-charcoal-900 transition hover:bg-cream-200 disabled:opacity-50"
                >
                  Buy Now
                </button>
              </div>

              <a
                href={buildWhatsAppLink(whatsappText)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full border border-sage-600 bg-sage-100/70 py-3 text-xs font-medium text-sage-700 transition hover:bg-sage-200"
              >
                <MessageCircle className="h-4 w-4" />
                Order on WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Lower Details: Description, Ingredients/Flowers, Care Tips */}
        <div className="mt-16 grid grid-cols-1 gap-6 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 sm:p-10 lg:grid-cols-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
              Story &amp; Notes
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal-700">
              {product.description}
            </p>
            <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-cream-200 px-3 py-1 text-xs font-medium text-charcoal-800">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {product.burnTimeOrFreshness}
            </p>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
              {product.kind === "candle" ? "Ingredients & Wax" : "Flowers Included"}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-charcoal-700">
              {product.ingredientsOrFlowers.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-sage-700" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
              {product.kind === "candle"
                ? "Burn Time & Care"
                : "Freshness & Care Tips"}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-charcoal-700">
              {product.careTips.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-deep" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Customer Reviews for this item / general */}
        {reviews.length > 0 && (
          <div className="mt-16">
            <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
              Customer Love
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5"
                >
                  <div className="flex gap-1 text-gold-500">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-gold-400" />
                    ))}
                  </div>
                  <p className="mt-3 font-serif text-lg font-semibold">{r.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-charcoal-700">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                  <p className="mt-3 text-[11px] font-medium text-charcoal-500">
                    — {r.authorName}, {r.city}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
              You May Also Love
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Flame, Heart, ShoppingBag, Sparkles } from "lucide-react";
import { formatINR } from "@/config/brand";
import { useStore } from "@/context/StoreContext";
import { SmartImage } from "@/components/ui/SmartImage";
import { cn } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  index?: number;
  darkGlowMode?: boolean;
  showRibbon?: boolean;
}

export function ProductCard({
  product,
  index = 0,
  darkGlowMode = false,
  showRibbon = false,
}: ProductCardProps) {
  const { openQuickView, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [heartPop, setHeartPop] = useState(false);
  const imgBoxRef = useRef<HTMLDivElement | null>(null);

  const wishlisted = isWishlisted(product.id);
  const detailHref =
    product.kind === "candle"
      ? `/candles/${product.slug}`
      : product.kind === "bouquet"
      ? `/bouquets/${product.slug}`
      : product.kind === "table-decor"
      ? `/table-decor#${product.slug}`
      : `/combos#${product.slug}`;

  const defaultVariant = product.variants[0] || {
    id: `${product.id}-default`,
    label: "Standard",
    price: product.basePrice,
    stock: 10,
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        kind: product.kind,
        name: product.name,
        image: product.images[0],
        variantId: defaultVariant.id,
        variantLabel: defaultVariant.label,
        scentOrStyle: defaultVariant.scentOrStyle || product.scents?.[0],
        unitPrice: defaultVariant.price,
        quantity: 1,
        addons: [],
      },
      {
        openDrawer: false,
        sourceEl: imgBoxRef.current,
        triggerPetalBurst: product.kind === "bouquet",
      }
    );
  };

  const handleHeart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setHeartPop(true);
    toggleWishlist(product.id);
    setTimeout(() => setHeartPop(false), 450);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0.9, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{
        duration: 0.48,
        delay: Math.min((index % 4) * 0.05, 0.16),
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn(
        "group relative flex flex-col rounded-3xl border p-3 transition-all duration-500 hover:-translate-y-1.5",
        darkGlowMode
          ? "border-gold-400/25 bg-[#2F231E]/90 text-cream-50 shadow-[0_18px_45px_-10px_rgba(226,163,74,0.22)] hover:shadow-[0_24px_55px_-8px_rgba(226,163,74,0.42)]"
          : "border-charcoal-900/10 bg-cream-50/90 text-charcoal-900 shadow-soft hover:shadow-card"
      )}
    >
      {/* Combo draw-on SVG ribbon */}
      {showRibbon && (
        <svg
          viewBox="0 0 320 400"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
          aria-hidden="true"
        >
          <motion.path
            d="M 16 40 C 120 12, 200 12, 304 40 M 265 10 L 265 390"
            fill="none"
            stroke="#C97A7E"
            strokeOpacity="0.4"
            strokeWidth="2.2"
            strokeDasharray="6 4"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      )}

      {/* Image Container */}
      <div
        ref={imgBoxRef}
        data-cursor="view"
        className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-cream-200/60"
      >
        {/* Warm glow behind candle images */}
        {product.kind === "candle" && (
          <div
            className={cn(
              "pointer-events-none absolute inset-0 transition-opacity duration-500 candle-halo",
              darkGlowMode ? "opacity-100" : "opacity-50 group-hover:opacity-100"
            )}
          />
        )}

        <Link href={detailHref} className="block h-full w-full">
          <SmartImage
            src={product.images[0]}
            alt={product.name}
            widthHint={600}
            heightHint={720}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          {product.images[1] && (
            <SmartImage
              src={product.images[1]}
              alt={`${product.name} alternate view`}
              widthHint={600}
              heightHint={720}
              className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Top badges */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.popular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-charcoal-900/85 px-2.5 py-1 text-[11px] font-medium tracking-wide text-cream-50 backdrop-blur-sm">
              <Sparkles className="h-3 w-3 text-gold-400" />
              Popular
            </span>
          )}
          {!product.inStock && (
            <span className="rounded-full bg-rose-deep px-2.5 py-1 text-[11px] font-medium text-white">
              Sold Out
            </span>
          )}
        </div>

        {/* Candle tiny flame lighting up on hover */}
        {product.kind === "candle" && (
          <div
            className={cn(
              "pointer-events-none absolute bottom-14 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-gold-400/20 backdrop-blur-sm transition-all duration-300",
              darkGlowMode
                ? "scale-100 opacity-100"
                : "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100"
            )}
          >
            <Flame className="h-4 w-4 text-gold-500 animate-flicker" />
          </div>
        )}

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={handleHeart}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-cream-50/90 text-charcoal-800 shadow-sm backdrop-blur-sm transition hover:scale-105"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              wishlisted ? "fill-rose-deep text-rose-deep" : "text-charcoal-700",
              heartPop && "scale-125"
            )}
          />
        </button>

        {/* Sliding Action Buttons on Hover (plus visible on mobile) */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 transition-all duration-300 md:translate-y-4 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-50/95 text-charcoal-900 shadow-md backdrop-blur-sm transition hover:bg-white"
          >
            <Eye className="h-4 w-4" />
          </button>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={handleQuickAdd}
            className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-charcoal-900/95 px-3 text-xs font-medium tracking-wide text-cream-50 shadow-md backdrop-blur-sm transition hover:bg-rose-deep disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {product.inStock ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pb-1 pt-3.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={detailHref}
              className="font-serif text-xl font-semibold leading-snug hover:text-rose-deep transition-colors"
            >
              {product.name}
            </Link>
            <span
              className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[11px]",
                darkGlowMode
                  ? "bg-white/10 text-cream-200"
                  : "bg-cream-200/70 text-charcoal-700"
              )}
            >
              {product.category}
            </span>
          </div>

          <p
            className={cn(
              "mt-1 line-clamp-2 text-xs leading-relaxed",
              darkGlowMode ? "text-cream-200/80" : "text-charcoal-500"
            )}
          >
            {product.shortDescription}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-current/10 pt-3">
          <div>
            <span
              className={cn(
                "block text-[11px] uppercase tracking-wider",
                darkGlowMode ? "text-cream-200/70" : "text-charcoal-500"
              )}
            >
              from
            </span>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-semibold">
                {formatINR(product.basePrice)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.basePrice && (
                <span className="text-xs line-through opacity-50">
                  {formatINR(product.compareAtPrice)}
                </span>
              )}
            </div>
          </div>

          <Link
            href={detailHref}
            className={cn(
              "rounded-full border px-4 py-1.5 text-xs font-medium transition",
              darkGlowMode
                ? "border-gold-400/40 text-cream-50 hover:bg-gold-400 hover:text-charcoal-900"
                : "border-charcoal-900/15 text-charcoal-800 hover:border-rose-dusty hover:bg-rose-dusty hover:text-white"
            )}
          >
            View
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

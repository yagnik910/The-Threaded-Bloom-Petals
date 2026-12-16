"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { SEED_OCCASIONS } from "@/data/seed";
import type { OccasionSlug, Product, ProductKind } from "@/types";

interface CatalogListingClientProps {
  kind: ProductKind;
  title: string;
  subtitle: string;
  products: Product[];
}

export function CatalogListingClient({
  kind,
  title,
  subtitle,
  products,
}: CatalogListingClientProps) {
  const [search, setSearch] = useState("");
  const [occasion, setOccasion] = useState<string>("all");
  const [category, setCategory] = useState<string>("All");
  const [maxPrice, setMaxPrice] = useState<number>(4000);
  const [selectedAttribute, setSelectedAttribute] = useState<string>("all");
  const [selectedColor, setSelectedColor] = useState<string>("all");
  const [selectedSize, setSelectedSize] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"popular" | "low-high" | "high-low" | "new">(
    "popular"
  );
  const [visibleCount, setVisibleCount] = useState(8);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const attributes = useMemo(() => {
    const vals = new Set<string>();
    products.forEach((p) => {
      (kind === "candle" ? p.scents : p.flowerTypes)?.forEach((v) => vals.add(v));
    });
    return Array.from(vals);
  }, [products, kind]);

  const colors = useMemo(() => {
    const vals = new Set<string>();
    products.forEach((p) => p.colors?.forEach((c) => vals.add(c)));
    return Array.from(vals);
  }, [products]);

  const sizes = useMemo(() => {
    const vals = new Set<string>();
    products.forEach((p) =>
      p.variants.forEach((v) => vals.add(v.label.split(" ")[0]))
    );
    return Array.from(vals);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => {
      if (category !== "All" && p.category !== category && !p.tags.includes(category)) {
        return false;
      }
      if (occasion !== "all" && !p.occasions.includes(occasion as OccasionSlug)) {
        return false;
      }
      if (p.basePrice > maxPrice) return false;
      if (selectedAttribute !== "all") {
        const pool = kind === "candle" ? p.scents || [] : p.flowerTypes || [];
        if (!pool.includes(selectedAttribute)) return false;
      }
      if (selectedColor !== "all" && !(p.colors || []).includes(selectedColor)) {
        return false;
      }
      if (
        selectedSize !== "all" &&
        !p.variants.some((v) => v.label.startsWith(selectedSize))
      ) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === "low-high") {
      list = [...list].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === "high-low") {
      list = [...list].sort((a, b) => b.basePrice - a.basePrice);
    } else if (sortBy === "new") {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
      );
    } else {
      list = [...list].sort(
        (a, b) => Number(Boolean(b.popular)) - Number(Boolean(a.popular))
      );
    }
    return list;
  }, [
    products,
    category,
    occasion,
    maxPrice,
    selectedAttribute,
    selectedColor,
    selectedSize,
    search,
    sortBy,
    kind,
  ]);

  const resetFilters = () => {
    setSearch("");
    setOccasion("all");
    setCategory("All");
    setMaxPrice(4000);
    setSelectedAttribute("all");
    setSelectedColor("all");
    setSelectedSize("all");
    setSortBy("popular");
  };

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="border-b border-charcoal-900/10 pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Handcrafted Studio Collection
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
            {subtitle}
          </p>
        </div>

        {/* Search + Sort Bar */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${kind}s by name, scent, or bloom...`}
              className="w-full rounded-full border border-charcoal-900/15 bg-cream-50 py-2.5 pl-10 pr-4 text-sm focus:border-rose-dusty focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 text-xs text-charcoal-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {filtered.length} items
            </span>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="rounded-full border border-charcoal-900/15 bg-cream-50 px-4 py-2 text-xs font-medium text-charcoal-900"
            >
              <option value="popular">Sort: Popular</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
              <option value="new">Newest First</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full border border-charcoal-900/15 bg-cream-50 px-3 py-2 text-xs text-charcoal-700 hover:text-rose-deep"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="mt-5 grid grid-cols-2 gap-3 rounded-2xl border border-charcoal-900/10 bg-cream-50/90 p-4 sm:grid-cols-3 lg:grid-cols-6">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-charcoal-900/10 bg-cream-100 px-3 py-2 text-xs"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                Category: {c}
              </option>
            ))}
          </select>

          <select
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            aria-label="Filter by occasion"
            className="rounded-xl border border-charcoal-900/10 bg-cream-100 px-3 py-2 text-xs"
          >
            <option value="all">Occasion: All</option>
            {SEED_OCCASIONS.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.title}
              </option>
            ))}
          </select>

          <select
            value={selectedAttribute}
            onChange={(e) => setSelectedAttribute(e.target.value)}
            aria-label={kind === "candle" ? "Filter by scent" : "Filter by flower"}
            className="rounded-xl border border-charcoal-900/10 bg-cream-100 px-3 py-2 text-xs"
          >
            <option value="all">
              {kind === "candle" ? "Scent: All" : "Flower: All"}
            </option>
            {attributes.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            aria-label="Filter by size"
            className="rounded-xl border border-charcoal-900/10 bg-cream-100 px-3 py-2 text-xs"
          >
            <option value="all">Size: All</option>
            {sizes.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={selectedColor}
            onChange={(e) => setSelectedColor(e.target.value)}
            aria-label="Filter by colour"
            className="rounded-xl border border-charcoal-900/10 bg-cream-100 px-3 py-2 text-xs"
          >
            <option value="all">Colour: All</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <div className="flex flex-col justify-center px-1">
            <div className="flex justify-between text-[11px] text-charcoal-700">
              <span>Max Price</span>
              <span className="font-semibold">₹{maxPrice}</span>
            </div>
            <input
              type="range"
              min={300}
              max={4000}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="mt-1 accent-rose-deep"
            />
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-dashed border-charcoal-900/20 bg-cream-50 p-14 text-center">
            <p className="font-serif text-3xl text-charcoal-900">
              No matching creations found
            </p>
            <p className="mt-2 text-sm text-charcoal-500">
              Try widening your price slider or resetting filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-charcoal-900 px-6 py-2.5 text-xs font-medium text-cream-50"
            >
              Show All Items
            </button>
          </div>
        ) : (
          <>
            <motion.div
              layout
              className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
              {filtered.slice(0, visibleCount).map((p, idx) => (
                <ProductCard key={p.id} product={p} index={idx} />
              ))}
            </motion.div>

            {visibleCount < filtered.length && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((c) => c + 8)}
                  className="rounded-full border border-charcoal-900/20 bg-cream-50 px-7 py-3 text-xs font-medium text-charcoal-900 transition hover:bg-charcoal-900 hover:text-cream-50"
                >
                  Load More ({filtered.length - visibleCount} remaining)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

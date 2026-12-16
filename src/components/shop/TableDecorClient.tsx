"use client";

import React, { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Instagram,
  MessageCircle,
  Sparkles,
  Upload,
  Users,
} from "lucide-react";
import {
  BRAND,
  buildWhatsAppLink,
  redirectToWhatsApp,
  toAbsoluteAssetUrl,
} from "@/config/brand";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { getTodayISOInIST } from "@/lib/utils";
import { ProductCard } from "@/components/ui/ProductCard";
import type { Product } from "@/types";

const TABLE_THEMES = [
  "Romantic Candlelit Rose Runner",
  "Threaded Pastel Blooms & Linen",
  "Festive Marigold, Lilies & Brass",
  "Ivory Bridal High-Tea & Bud Vases",
];

const VENUE_TYPES = [
  "Home Dining Table",
  "Private Balcony / Terrace",
  "Café / Restaurant Private Table",
  "Garden / Lawn Celebration",
];

export function TableDecorClient({ packages }: { packages: Product[] }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [occasion, setOccasion] = useState("Anniversary Dinner");
  const [guestCount, setGuestCount] = useState("2–4 Guests");
  const [venueType, setVenueType] = useState(VENUE_TYPES[0]);
  const [tableTheme, setTableTheme] = useState(TABLE_THEMES[0]);
  const [deliveryDate, setDeliveryDate] = useState(getTodayISOInIST());
  const [budget, setBudget] = useState("₹3,000 – ₹6,500");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setReferenceImageUrl(url);
    } catch {
      setError("Could not upload photo.");
    } finally {
      setUploading(false);
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          occasion,
          productType: "Table Decor",
          budget,
          deliveryDate,
          guestCount,
          venueType,
          tableTheme,
          referenceImageUrl,
          notes: `Table Decor (${guestCount} · ${venueType} · ${tableTheme}). ${notes}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit booking");
      setSubmittedId(data.request.id);
      const refUrl = referenceImageUrl
        ? `\n• Inspiration Photo: ${toAbsoluteAssetUrl(referenceImageUrl)}`
        : "";
      const bookingMsg = `*TABLE DECOR BOOKING (SURAT) — ${BRAND.name}*\n• Booking ID: *${data.request.id}*\n• Name: ${name}\n• Phone: ${phone}\n• Occasion: ${occasion}\n• Guests: ${guestCount}\n• Venue: ${venueType}\n• Style/Theme: ${tableTheme}\n• Date: ${deliveryDate}\n• Budget: ${budget}${refUrl}\n• Notes: ${notes || "None"}`;
      setTimeout(() => redirectToWhatsApp(bookingMsg), 550);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = `Hi ${BRAND.name}! I'd like to book a Table Decor setup:\n• Name: ${name || "Guest"}\n• Occasion: ${occasion}\n• Guests: ${guestCount}\n• Venue: ${venueType}\n• Style/Theme: ${tableTheme}\n• Date: ${deliveryDate}\n• Budget: ${budget}\n• Notes: ${notes}`;

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-charcoal-900/10 pb-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-medium text-rose-deep">
              <Sparkles className="h-3.5 w-3.5" />
              Surat Only · Table Decor &amp; Styling Services
            </span>
            <h1 className="heading-section mt-3 text-charcoal-900">
              Bespoke Table Decor Orders (Surat)
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
              On-site table decor is available <strong>exclusively in Surat</strong>{" "}
              (Vesu, Piplod, Adajan, Dumas Road &amp; across Surat). Candles &amp;
              bouquets deliver across all of India!
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {BRAND.instagramAccounts.map((acc) => (
              <a
                key={acc.handle}
                href={acc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal-900/15 bg-cream-50 px-4 py-2 text-xs font-medium text-charcoal-900 hover:border-rose-dusty hover:text-rose-deep"
              >
                <Instagram className="h-3.5 w-3.5 text-rose-deep" />@{acc.handle}
              </a>
            ))}
          </div>
        </div>

        {/* Ready-to-Book Table Decor Packages */}
        <div className="mt-10">
          <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
            Curated Tablescape Packages
          </h2>
          <p className="mt-1 text-sm text-charcoal-700">
            Add a ready package straight to your bag, or customise your table below.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {packages.map((pkg, idx) => (
              <div key={pkg.id} id={pkg.slug}>
                <ProductCard product={pkg} index={idx} />
              </div>
            ))}
          </div>
        </div>

        {/* Custom Table Decor Booking Form */}
        <div className="mt-16 rounded-3xl border border-gold-400/30 bg-cream-50 p-6 shadow-card sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-deep">
              Custom Tablescape Brief
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-charcoal-900 sm:text-4xl">
              Reserve Our Styling Team for Your Table
            </h2>
            <p className="mt-2 text-sm text-charcoal-700">
              Share your table dimensions, guest count, venue, or an inspiration reel
              from <span className="font-medium">@thethreadedpetals_</span> or{" "}
              <span className="font-medium">@thethreadedbloom_</span>.
            </p>
          </div>

          {submittedId ? (
            <div className="mt-8 rounded-2xl border border-sage-400/40 bg-cream-100 p-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-sage-600" />
              <h3 className="mt-3 font-serif text-3xl font-semibold text-charcoal-900">
                Table Decor Request Received!
              </h3>
              <p className="mt-1 text-sm text-charcoal-700">
                Booking Reference: <strong className="font-mono">{submittedId}</strong>
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={buildWhatsAppLink(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-6 py-3 text-xs font-medium text-white hover:bg-sage-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  Confirm Setup Slot on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setSubmittedId(null)}
                  className="rounded-full border border-charcoal-900/20 px-6 py-3 text-xs font-medium"
                >
                  Book Another Table
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleBookSubmit} className="mt-8 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Your Name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Phone / WhatsApp *
                  </label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 97146 81606"
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    <Calendar className="h-3.5 w-3.5 text-rose-deep" />
                    Event Date
                  </label>
                  <input
                    type="date"
                    min={getTodayISOInIST()}
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Occasion
                  </label>
                  <input
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    <Users className="h-3.5 w-3.5 text-rose-deep" />
                    Guest / Seat Count
                  </label>
                  <select
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                  >
                    <option>2 Guests (Romantic Date)</option>
                    <option>2–4 Guests</option>
                    <option>6–8 Guests</option>
                    <option>10–16 Guests</option>
                    <option>16+ Guests (Private Event)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Venue Type
                  </label>
                  <select
                    value={venueType}
                    onChange={(e) => setVenueType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                  >
                    {VENUE_TYPES.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                    Budget Range
                  </label>
                  <select
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                  >
                    <option>₹3,000 – ₹6,500</option>
                    <option>₹6,500 – ₹12,000</option>
                    <option>₹12,000 – ₹25,000</option>
                    <option>₹25,000+ (Full Event Styling)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Tablescape Style &amp; Palette
                </label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {TABLE_THEMES.map((theme) => (
                    <button
                      key={theme}
                      type="button"
                      onClick={() => setTableTheme(theme)}
                      className={`rounded-full border px-4 py-2 text-xs transition ${
                        tableTheme === theme
                          ? "border-charcoal-900 bg-charcoal-900 text-cream-50"
                          : "border-charcoal-900/15 bg-cream-100 text-charcoal-800 hover:border-rose-dusty"
                      }`}
                    >
                      {theme}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-charcoal-900/25 bg-cream-100 px-4 py-4 text-xs text-charcoal-700 hover:border-rose-dusty">
                  <Upload className="h-4 w-4 text-rose-deep" />
                  <span>
                    {uploading
                      ? "Uploading..."
                      : referenceImageUrl
                      ? "Table / Inspiration Photo Attached ✓"
                      : "Upload Photo of Your Table or Moodboard"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUpload}
                    className="hidden"
                  />
                </label>

                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Table shape (round/rectangular), timing, or link to an Instagram reel you loved..."
                  className="w-full rounded-2xl border border-charcoal-900/15 bg-cream-100 px-4 py-3 text-sm"
                />
              </div>

              {error && <p className="text-xs font-medium text-rose-deep">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 rounded-full bg-charcoal-900 py-3.5 text-sm font-medium text-cream-50 transition hover:bg-rose-deep"
                >
                  {submitting ? "Submitting Request..." : "Request Table Decor Booking"}
                </button>
                <a
                  href={buildWhatsAppLink(waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-sage-600 bg-sage-100 px-6 py-3.5 text-sm font-medium text-sage-700 hover:bg-sage-200"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book on WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

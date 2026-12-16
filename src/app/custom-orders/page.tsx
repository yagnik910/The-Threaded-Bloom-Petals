"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, Sparkles, Upload } from "lucide-react";
import {
  BRAND,
  buildWhatsAppLink,
  redirectToWhatsApp,
  toAbsoluteAssetUrl,
} from "@/config/brand";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { getTodayISOInIST } from "@/lib/utils";

export default function CustomOrdersPage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [occasion, setOccasion] = useState("Anniversary");
  const [productType, setProductType] = useState<
    "Candle" | "Bouquet" | "Candle + Bouquet Combo" | "Table Decor"
  >("Candle + Bouquet Combo");
  const [budget, setBudget] = useState("₹1,500 – ₹3,000");
  const [deliveryDate, setDeliveryDate] = useState(getTodayISOInIST());
  const [scent, setScent] = useState("Madagascar Vanilla Bean");
  const [color, setColor] = useState("Blush Pink & Cream");
  const [jarStyle, setJarStyle] = useState("Amber Apothecary Jar");
  const [labelText, setLabelText] = useState("");
  const [flowers, setFlowers] = useState("Peonies & Garden Roses");
  const [referenceImageUrl, setReferenceImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      setReferenceImageUrl(url);
    } catch {
      setError("Could not upload reference image.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
          productType,
          budget,
          deliveryDate,
          scent,
          color,
          jarStyle,
          labelText,
          flowers,
          referenceImageUrl,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit");
      setSubmittedId(data.request.id);
      const refUrl = referenceImageUrl
        ? `\n• Reference Image: ${toAbsoluteAssetUrl(referenceImageUrl)}`
        : "";
      const redirectMsg = `*CUSTOM ORDER BRIEF — ${BRAND.name}*\n• Reference ID: *${data.request.id}*\n• Name: ${name}\n• Phone: ${phone}\n• Type: ${productType}\n• Occasion: ${occasion}\n• Budget: ${budget}\n• Date: ${deliveryDate}\n• Scent: ${scent}\n• Colour: ${color}\n• Flowers / Jar: ${flowers} / ${jarStyle}\n• Custom Label: "${labelText || "None"}"${refUrl}\n• Notes: ${notes || "None"}`;
      setTimeout(() => redirectToWhatsApp(redirectMsg), 550);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const waMessage = `Hi ${BRAND.name}! I just submitted a custom order request:\n• Name: ${name}\n• Phone: ${phone}\n• Type: ${productType}\n• Occasion: ${occasion}\n• Budget: ${budget}\n• Date: ${deliveryDate}\n• Scent/Flowers: ${scent} / ${flowers}\n• Label: "${labelText}"\n• Notes: ${notes}`;

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blush-100 px-4 py-1.5 text-xs font-medium text-rose-deep">
            <Sparkles className="h-3.5 w-3.5" />
            Bespoke Atelier Service
          </span>
          <h1 className="heading-section mt-3 text-charcoal-900">
            Create Your Custom Order
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal-700 sm:text-base">
            Designing wedding favours, custom monogrammed candles, or a specific
            floral palette? Share your brief below and our studio team will craft it.
          </p>
        </div>

        {submittedId ? (
          <div className="mt-10 rounded-3xl border border-sage-400/40 bg-cream-50 p-8 text-center shadow-card">
            <CheckCircle2 className="mx-auto h-12 w-12 text-sage-600" />
            <h2 className="mt-4 font-serif text-3xl font-semibold text-charcoal-900">
              Custom Brief Saved!
            </h2>
            <p className="mt-2 text-sm text-charcoal-700">
              Reference ID: <strong className="font-mono">{submittedId}</strong>. Our{" "}
              {BRAND.shortCity} studio team will reach out on WhatsApp within 2 hours.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-6 py-3 text-xs font-medium text-white hover:bg-sage-700"
              >
                <MessageCircle className="h-4 w-4" />
                Send Brief on WhatsApp Now
              </a>
              <button
                type="button"
                onClick={() => setSubmittedId(null)}
                className="rounded-full border border-charcoal-900/20 px-6 py-3 text-xs font-medium text-charcoal-900"
              >
                Submit Another Request
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mt-10 space-y-6 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-card sm:p-10"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Your Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Sharma"
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Phone / WhatsApp Number *
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 97146 81606"
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Occasion
                </label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                >
                  <option>Birthday</option>
                  <option>Anniversary</option>
                  <option>Wedding / Trousseau</option>
                  <option>Corporate Bulk Gifting</option>
                  <option>Festival</option>
                  <option>Just Because</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Product Type
                </label>
                <select
                  value={productType}
                  onChange={(e) =>
                    setProductType(e.target.value as typeof productType)
                  }
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                >
                  <option value="Candle + Bouquet Combo">Candle + Bouquet Combo</option>
                  <option value="Candle">Custom Candles</option>
                  <option value="Bouquet">Custom Flower Bouquet</option>
                  <option value="Table Decor">Table Decor &amp; Styling</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Target Budget
                </label>
                <select
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-3.5 py-2.5 text-sm"
                >
                  <option>₹800 – ₹1,500</option>
                  <option>₹1,500 – ₹3,000</option>
                  <option>₹3,000 – ₹7,500</option>
                  <option>₹7,500+ (Events / Bulk)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Delivery / Event Date
                </label>
                <input
                  type="date"
                  min={getTodayISOInIST()}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Custom Candle Label Text
                </label>
                <input
                  value={labelText}
                  onChange={(e) => setLabelText(e.target.value)}
                  placeholder="Names, initials, or date (e.g. R & A · 16.12.26)"
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Preferred Scent
                </label>
                <input
                  value={scent}
                  onChange={(e) => setScent(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Colour Palette
                </label>
                <input
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                  Flowers / Jar Style
                </label>
                <input
                  value={`${flowers} / ${jarStyle}`}
                  onChange={(e) => {
                    setFlowers(e.target.value);
                    setJarStyle(e.target.value);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-charcoal-900/15 bg-cream-100 px-4 py-2.5 text-sm"
                />
              </div>
            </div>

            {/* Reference Image Upload */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Reference Moodboard / Image (Optional)
              </label>
              <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-charcoal-900/25 bg-cream-100 px-4 py-5 text-xs text-charcoal-700 hover:border-rose-dusty">
                <Upload className="h-4 w-4 text-rose-deep" />
                <span>
                  {uploading
                    ? "Uploading image..."
                    : referenceImageUrl
                    ? "Reference image attached ✓ (click to replace)"
                    : "Upload inspiration photo (PNG, JPG, WebP)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Special Notes &amp; Ribbon Preferences
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us about stem count, allergies, scent intensity, or custom packaging..."
                className="mt-1.5 w-full rounded-2xl border border-charcoal-900/15 bg-cream-100 px-4 py-3 text-sm"
              />
            </div>

            {error && <p className="text-xs font-medium text-rose-deep">{error}</p>}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 rounded-full bg-charcoal-900 py-3.5 text-sm font-medium text-cream-50 transition hover:bg-rose-deep"
              >
                {submitting ? "Saving Brief..." : "Submit Custom Order Brief"}
              </button>
              <a
                href={buildWhatsAppLink(waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-sage-600 bg-sage-100 px-6 py-3.5 text-sm font-medium text-sage-700 hover:bg-sage-200"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

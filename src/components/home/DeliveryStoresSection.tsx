"use client";

import React from "react";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";
import { MaskRevealHeading } from "@/components/animations/ScrollReveal";
import { PincodeCheckerWidget } from "@/components/ui/PincodeCheckerWidget";

export function DeliveryStoresSection() {
  return (
    <section
      id="delivery-stores"
      className="relative bg-cream-200/55 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Info & Pincode Checker */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
                Local Ateliers &amp; Dispatch
              </p>
              <MaskRevealHeading className="heading-section mt-2 text-charcoal-900">
                Delivery &amp; Surat Studio
              </MaskRevealHeading>
              <div className="mt-2 flex flex-wrap gap-2">
                <p className="inline-flex items-center gap-2 rounded-full bg-sage-100 px-3.5 py-1 text-xs font-medium text-sage-700">
                  <Clock className="h-3.5 w-3.5" />
                  Candles &amp; Bouquets: All-India Delivery
                </p>
                <p className="inline-flex items-center gap-2 rounded-full bg-blush-100 px-3.5 py-1 text-xs font-medium text-rose-deep">
                  <MapPin className="h-3.5 w-3.5" />
                  Table Decor: Surat Only
                </p>
              </div>
            </div>

            <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-5 shadow-soft">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
                Check your Indian pincode
              </p>
              <PincodeCheckerWidget variant="light" />
            </div>

            <div className="grid grid-cols-1 gap-4">
              {BRAND.stores.map((store) => (
                <div
                  key={store.id}
                  className="flex flex-col justify-between rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5 shadow-soft"
                >
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                      {store.name}
                    </h3>
                    <p className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-charcoal-700">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-deep" />
                      <span>{store.address}</span>
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-xs text-charcoal-700">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-rose-deep" />
                      <span>{store.phone}</span>
                    </p>
                    <p className="mt-1 text-[11px] text-charcoal-500">{store.hours}</p>
                  </div>

                  <a
                    href={buildWhatsAppLink(
                      `Hi ${BRAND.name}! I'd like to check delivery or book Surat table decor.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex w-fit items-center justify-center gap-1.5 rounded-full bg-sage-600 px-5 py-2.5 text-xs font-medium text-white transition hover:bg-sage-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp {store.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Right Google Maps Embed */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[380px] overflow-hidden rounded-3xl border border-charcoal-900/15 bg-cream-50 shadow-card">
              <iframe
                title={`${BRAND.name} Surat Studio Map`}
                src={BRAND.stores[0].mapEmbedUrl}
                className="h-full min-h-[380px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

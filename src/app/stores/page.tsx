import type { Metadata } from "next";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";
import { PincodeCheckerWidget } from "@/components/ui/PincodeCheckerWidget";

export const metadata: Metadata = {
  title: "Surat Studio & All-India Delivery",
  description: `Visit our ${BRAND.city} studio, book Surat Table Decor, or check All-India delivery for candles & bouquets.`,
};

export default function StoresPage() {
  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-charcoal-900/10 pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Surat Studio &amp; Pan-India Shipping
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">
            Studio &amp; Delivery Coverage
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
            <strong>Candles &amp; Bouquets:</strong> Shipped safely across all of India
            (same-day in Surat). <strong>Table Decor:</strong> Available exclusively in{" "}
            {BRAND.tableDecorCity}.
          </p>
        </div>

        <div className="mt-8 max-w-lg rounded-2xl border border-charcoal-900/10 bg-cream-50 p-5 shadow-soft">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-charcoal-700">
            Check Your Delivery Pincode (All India)
          </p>
          <PincodeCheckerWidget variant="light" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8">
          {BRAND.stores.map((store) => (
            <div
              key={store.id}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-charcoal-900/10 bg-cream-50 shadow-card lg:grid-cols-12"
            >
              <iframe
                title={store.name}
                src={store.mapEmbedUrl}
                className="h-72 w-full border-0 lg:col-span-6 lg:h-full lg:min-h-[340px]"
                loading="lazy"
              />
              <div className="space-y-3 p-6 sm:p-8 lg:col-span-6">
                <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
                  {store.name}
                </h2>
                <p className="flex items-start gap-2 text-sm text-charcoal-700">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rose-deep" />
                  <span>{store.address}</span>
                </p>
                <p className="flex items-center gap-2 text-sm text-charcoal-700">
                  <Phone className="h-4 w-4 shrink-0 text-rose-deep" />
                  <span>{store.phone}</span>
                </p>
                <p className="text-xs text-charcoal-500">{store.hours}</p>
                <a
                  href={buildWhatsAppLink(
                    `Hi ${BRAND.name}! I'd like to inquire about pickup, pan-India shipping, or Surat table decor.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-sage-600 px-5 py-2.5 text-xs font-medium text-white hover:bg-sage-700"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp {store.phone}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

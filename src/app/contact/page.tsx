import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { BRAND, buildWhatsAppLink } from "@/config/brand";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Reach ${BRAND.name} in ${BRAND.city} on WhatsApp (${BRAND.phoneDisplayPrimary}) or email.`,
};

export default function ContactPage() {
  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Say Hello
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">
            Get in Touch
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-charcoal-700">
            All-India delivery for Candles &amp; Bouquets · Table Decor bookings in{" "}
            {BRAND.tableDecorCity}. Contact our single studio WhatsApp &amp; phone line
            directly.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft">
            <Phone className="h-6 w-6 text-rose-deep" />
            <h2 className="mt-4 font-serif text-2xl font-semibold">Call / WhatsApp</h2>
            <p className="mt-2 text-base font-medium text-charcoal-900">
              {BRAND.phoneDisplayPrimary}
            </p>
            <p className="mt-1 text-xs text-charcoal-500">
              10:00 AM – 8:30 PM IST (All 7 days)
            </p>
          </div>

          <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft">
            <Mail className="h-6 w-6 text-rose-deep" />
            <h2 className="mt-4 font-serif text-2xl font-semibold">Email</h2>
            <p className="mt-2 text-sm text-charcoal-700">{BRAND.email}</p>
            <p className="mt-1 text-xs text-charcoal-500">
              Replies within 2 business hours
            </p>
          </div>

          <div className="rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft">
            <MapPin className="h-6 w-6 text-rose-deep" />
            <h2 className="mt-4 font-serif text-2xl font-semibold">Surat Studio</h2>
            <p className="mt-2 text-xs leading-relaxed text-charcoal-700">
              {BRAND.stores[0].address}
            </p>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <a
            href={buildWhatsAppLink(`Hi ${BRAND.name}! I have an inquiry.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-sage-600 px-8 py-3.5 text-sm font-medium text-white shadow transition hover:bg-sage-700"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Us ({BRAND.phoneDisplayPrimary})
          </a>
        </div>
      </div>
    </div>
  );
}

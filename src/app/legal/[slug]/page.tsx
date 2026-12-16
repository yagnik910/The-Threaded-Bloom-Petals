import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/config/brand";

const LEGAL_DOCS: Record<
  string,
  { title: string; updated: string; sections: { heading: string; body: string }[] }
> = {
  privacy: {
    title: "Privacy Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Information We Collect",
        body: `${BRAND.name} collects your name, delivery address, pincode, phone number, email, and custom gift card messages solely to handcraft and deliver your order across ${BRAND.city}.`,
      },
      {
        heading: "Payments & Security",
        body: "All online payments are processed via Razorpay over encrypted 256-bit TLS connections. We never store raw card numbers or UPI PINs on our servers.",
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "December 2026",
    sections: [
      {
        heading: "Natural Variations",
        body: "Because our soy candles are hand-poured in small batches and our bouquets use seasonal farm-fresh flowers, minor variations in petal shade or wax frosting are natural hallmarks of handcrafted work.",
      },
      {
        heading: "Delivery Attempts",
        body: "Our courier team calls the recipient upon arrival. If nobody is available at the provided address, we wait up to 15 minutes before coordinating re-delivery with the sender.",
      },
    ],
  },
  refund: {
    title: "Refund & Cancellation Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Order Cancellations",
        body: "Standard orders may be cancelled or rescheduled up to 12 hours before the selected delivery slot for a 100% refund. Customised candles with personalised labels cannot be cancelled once poured.",
      },
      {
        heading: "Damaged Items",
        body: "If a candle jar cracks or blooms arrive wilted, share a photograph on WhatsApp within 12 hours of delivery and we will send a complimentary replacement or issue a full refund.",
      },
    ],
  },
  shipping: {
    title: "Shipping & Delivery Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "All-India Delivery for Candles & Bouquets",
        body: "We deliver handcrafted candles and bouquets across all serviceable Indian pincodes within 2–5 business days (with same-day local dispatch in Surat for orders before 4:00 PM IST).",
      },
      {
        heading: "Table Decor (Surat Only)",
        body: "On-site table decor and styling setups are exclusively available within Surat, Gujarat.",
      },
      {
        heading: "Free Delivery Threshold",
        body: `Orders above ₹${BRAND.freeDeliveryThreshold} enjoy complimentary standard delivery across India.`,
      },
    ],
  },
  payment: {
    title: "Payment Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "Supported Modes",
        body: "We support UPI (Google Pay, PhonePe, Paytm), Visa/Mastercard/RuPay cards, netbanking via Razorpay, and Cash on Delivery on eligible orders.",
      },
    ],
  },
  cookies: {
    title: "Cookie Policy",
    updated: "December 2026",
    sections: [
      {
        heading: "How We Use Storage & Cookies",
        body: "We use browser localStorage to save your shopping bag and wishlist, sessionStorage so the opening candle intro plays once per visit, and an HTTP-only cookie for studio admin authentication.",
      },
    ],
  },
};

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const doc = LEGAL_DOCS[slug];
  return { title: doc ? doc.title : "Legal" };
}

export default async function LegalDocPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const doc = LEGAL_DOCS[slug];
  if (!doc) notFound();

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <p className="text-xs uppercase tracking-[0.24em] text-rose-deep">
          {BRAND.name} · Updated {doc.updated}
        </p>
        <h1 className="heading-section mt-2 text-charcoal-900">{doc.title}</h1>

        <div className="mt-8 space-y-6 rounded-3xl border border-charcoal-900/10 bg-cream-50 p-6 sm:p-10 shadow-soft">
          {doc.sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                {s.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

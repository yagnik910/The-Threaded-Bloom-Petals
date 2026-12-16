import type { Metadata } from "next";
import Link from "next/link";
import { SEED_FAQS } from "@/data/seed";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about same-day flower delivery, soy wax candle burn care, custom orders, and refunds.",
};

export default function FaqPage() {
  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Help &amp; Care
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">
            Frequently Asked Questions
          </h1>
        </div>

        <div className="mt-10 space-y-4">
          {SEED_FAQS.map((faq) => (
            <details
              key={faq.id}
              className="group rounded-2xl border border-charcoal-900/10 bg-cream-50 p-6 shadow-soft"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl font-semibold text-charcoal-900">
                <span>{faq.question}</span>
                <span className="text-rose-deep transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-charcoal-700">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>

        <div className="mt-12 rounded-3xl bg-cream-200/70 p-8 text-center">
          <p className="font-serif text-2xl text-charcoal-900">
            Still have a question?
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-block rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50 hover:bg-rose-deep"
          >
            Reach Our Studio Team
          </Link>
        </div>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatINR } from "@/config/brand";
import { SEED_OCCASIONS } from "@/data/seed";
import { SmartImage } from "@/components/ui/SmartImage";

export const metadata: Metadata = {
  title: "Shop by Occasion",
  description: "Find handcrafted candles and fresh bouquets curated for birthdays, anniversaries, weddings, festivals, and corporate gifting.",
};

export default function OccasionsIndexPage() {
  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-charcoal-900/10 pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Every Milestone, Remembered
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">
            Shop by Occasion
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
            Choose the celebration and explore hand-picked candles, bouquets, and
            gift bundles tailored to the mood.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SEED_OCCASIONS.map((occ) => (
            <Link
              key={occ.slug}
              href={`/occasions/${occ.slug}`}
              className="group overflow-hidden rounded-3xl border border-charcoal-900/10 bg-cream-50 shadow-soft transition hover:-translate-y-1 hover:shadow-card"
            >
              <div className="aspect-[4/3] overflow-hidden bg-cream-200">
                <SmartImage
                  src={occ.image}
                  alt={occ.title}
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                    {occ.title}
                  </h2>
                  <span className="text-xs font-medium text-rose-deep">
                    from {formatINR(occ.startingPrice)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-charcoal-700">{occ.subtitle}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-900 group-hover:text-rose-deep">
                  Explore collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

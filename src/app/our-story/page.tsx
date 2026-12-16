import type { Metadata } from "next";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { SmartImage } from "@/components/ui/SmartImage";
import { AnimatedCounter } from "@/components/animations/ScrollReveal";

export const metadata: Metadata = {
  title: "Our Story",
  description: `How ${BRAND.name} started crafting small-batch soy candles and morning bouquets in ${BRAND.city}.`,
};

export default function OurStoryPage() {
  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[5/6] overflow-hidden rounded-3xl border border-gold-400/25 shadow-card">
              <SmartImage
                src="/images/instagram/petals-12.jpg"
                alt={BRAND.founderName}
                className="h-full w-full"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              Est. {BRAND.foundedYear} · {BRAND.city}
            </p>
            <h1 className="heading-section text-charcoal-900">
              Warm Candlelight Meets Fresh Blooms
            </h1>
            <p className="text-base leading-relaxed text-charcoal-700">
              {BRAND.name} started in {BRAND.shortCity} when founder {BRAND.founderName}{" "}
              began pairing small-batch soy candles with handcrafted blooms and romantic
              table styling for friends&apos; celebrations.
            </p>
            <p className="text-base leading-relaxed text-charcoal-700">
              Today we hand-pour 100% natural soy wax candles and craft bouquets for{" "}
              <strong>All-India delivery</strong>, while our local styling crew
              transforms dining tables and terraces exclusively across{" "}
              <strong>Surat</strong>.
            </p>

            <div className="grid grid-cols-3 gap-4 border-y border-charcoal-900/10 py-6">
              <div>
                <p className="font-serif text-3xl font-semibold">
                  <AnimatedCounter target={BRAND.happyCustomersCount} suffix="+" />
                </p>
                <p className="text-xs text-charcoal-500">Deliveries Made</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold">
                  <AnimatedCounter target={BRAND.designsCount} suffix="+" />
                </p>
                <p className="text-xs text-charcoal-500">Signature Designs</p>
              </div>
              <div>
                <p className="font-serif text-3xl font-semibold text-rose-deep">
                  <AnimatedCounter target={BRAND.rating} decimals={1} />
                  /5
                </p>
                <p className="text-xs text-charcoal-500">Customer Rating</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/candles"
                className="rounded-full bg-charcoal-900 px-6 py-3 text-xs font-medium text-cream-50 hover:bg-rose-deep"
              >
                Explore Candles
              </Link>
              <Link
                href="/bouquets"
                className="rounded-full border border-charcoal-900/20 bg-cream-50 px-6 py-3 text-xs font-medium text-charcoal-900"
              >
                Explore Bouquets
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

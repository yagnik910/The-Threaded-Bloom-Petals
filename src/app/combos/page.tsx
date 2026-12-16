import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { listProducts } from "@/lib/store";
import { ProductCard } from "@/components/ui/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gift Combos & Curated Hampers",
  description:
    "Bundled handcrafted soy candles and fresh flower bouquets at special bundle savings.",
};

export default async function CombosPage() {
  const combos = await listProducts("combo");

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-charcoal-900/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
              <Sparkles className="h-3.5 w-3.5" />
              Save Up To ₹600
            </p>
            <h1 className="heading-section mt-2 text-charcoal-900">
              Gift Combos &amp; Hampers
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
              Our bestselling candle + bouquet pairings packed together in linen
              keepsake boxes with ribbon ties and complimentary wax-sealed cards.
            </p>
          </div>
          <Link
            href="/custom-orders"
            className="w-fit rounded-full border border-charcoal-900/20 bg-cream-50 px-5 py-2.5 text-xs font-medium text-charcoal-900 hover:border-rose-dusty"
          >
            Build a Bespoke Hamper →
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {combos.map((combo, idx) => (
            <ProductCard key={combo.id} product={combo} index={idx} showRibbon />
          ))}
        </div>
      </div>
    </div>
  );
}

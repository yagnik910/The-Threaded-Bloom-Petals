import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SEED_OCCASIONS } from "@/data/seed";
import { listProducts } from "@/lib/store";
import { ProductCard } from "@/components/ui/ProductCard";
import type { OccasionSlug } from "@/types";

export const revalidate = 60;

export async function generateStaticParams() {
  return SEED_OCCASIONS.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const occ = SEED_OCCASIONS.find((o) => o.slug === slug);
  if (!occ) return { title: "Occasion Not Found" };
  return {
    title: `${occ.title} Gifts & Flowers`,
    description: occ.description,
  };
}

export default async function OccasionDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const occ = SEED_OCCASIONS.find((o) => o.slug === slug);
  if (!occ) notFound();

  const allProducts = await listProducts();
  const matching = allProducts.filter((p) =>
    p.occasions.includes(slug as OccasionSlug)
  );

  return (
    <div className="bg-cream-100 pb-24 pt-28 sm:pt-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/occasions"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal-700 hover:text-rose-deep"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Occasions
        </Link>

        <div className="mt-4 border-b border-charcoal-900/10 pb-8">
          <p className="text-xs font-medium uppercase tracking-[0.26em] text-rose-deep">
            Curated Collection
          </p>
          <h1 className="heading-section mt-2 text-charcoal-900">{occ.title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-charcoal-700 sm:text-base">
            {occ.description}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {matching.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      </div>
    </div>
  );
}

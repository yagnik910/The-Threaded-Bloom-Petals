import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BRAND } from "@/config/brand";
import { getProductBySlug, listProducts, listReviews } from "@/lib/store";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";

export const revalidate = 60;

export async function generateStaticParams() {
  const bouquets = await listProducts("bouquet");
  return bouquets.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(context: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await context.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Bouquet Not Found" };
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.shortDescription,
      images: [product.images[0]],
    },
  };
}

export default async function BouquetDetailPage(context: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await context.params;
  const [product, allBouquets, reviews] = await Promise.all([
    getProductBySlug(slug),
    listProducts("bouquet"),
    listReviews(false),
  ]);

  if (!product || product.kind !== "bouquet") {
    notFound();
  }

  const productReviews = reviews.filter(
    (r) => !r.productSlug || r.productSlug === product.slug
  );
  const related = allBouquets
    .filter((b) => b.slug !== product.slug)
    .slice(0, 4);

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images,
    brand: { "@type": "Brand", name: BRAND.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: String(product.basePrice),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: String(product.rating),
      reviewCount: String(product.reviewCount || 1),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <ProductDetailClient
        product={product}
        reviews={productReviews}
        related={related}
      />
    </>
  );
}

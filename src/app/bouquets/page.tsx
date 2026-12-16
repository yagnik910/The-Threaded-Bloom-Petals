import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { listProducts } from "@/lib/store";
import { CatalogListingClient } from "@/components/shop/CatalogListingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fresh Flower Bouquets",
  description: `Order handcrafted & fresh flower bouquets with All-India delivery from our ${BRAND.city} studio.`,
};

export default async function BouquetsPage() {
  const bouquets = await listProducts("bouquet");

  return (
    <CatalogListingClient
      kind="bouquet"
      title="Fresh & Threaded Bouquets"
      subtitle="Hand-wrapped in breathable Korean linen with safe pan-India express shipping (plus same-day local dispatch in Surat)."
      products={bouquets}
    />
  );
}

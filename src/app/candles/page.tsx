import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { listProducts } from "@/lib/store";
import { CatalogListingClient } from "@/components/shop/CatalogListingClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Handcrafted Soy Candles",
  description: `Shop small-batch soy wax candles, fluted pillars, festive diyas & gift trios handcrafted in ${BRAND.city}.`,
};

export default async function CandlesPage() {
  const candles = await listProducts("candle");

  return (
    <CatalogListingClient
      kind="candle"
      title="Signature Soy Candles"
      subtitle="Hand-poured in micro-batches using 100% pure soy wax, lead-free braided wicks, and warm botanical oils. From ₹299."
      products={candles}
    />
  );
}

import type { Metadata } from "next";
import { BRAND } from "@/config/brand";
import { listProducts } from "@/lib/store";
import { TableDecorClient } from "@/components/shop/TableDecorClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Table Decor & Candlelit Styling",
  description: `Book custom candlelit dinner tablescapes, fresh floral table runners & bridal high-tea table styling in ${BRAND.city}.`,
};

export default async function TableDecorPage() {
  const packages = await listProducts("table-decor");
  return <TableDecorClient packages={packages} />;
}

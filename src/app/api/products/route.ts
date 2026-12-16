import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { listProducts, upsertProduct } from "@/lib/store";
import { slugify } from "@/lib/utils";
import type { Product, ProductKind } from "@/types";

export async function GET(req: NextRequest) {
  const kind = req.nextUrl.searchParams.get("kind") as ProductKind | null;
  const products = await listProducts(kind || undefined);
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<Product>;
    if (!body.name || !body.kind || !body.basePrice) {
      return NextResponse.json(
        { error: "Name, kind, and basePrice are required." },
        { status: 400 }
      );
    }

    const id = body.id || `${body.kind.slice(0, 3)}-${Date.now()}`;
    const slug = body.slug || slugify(body.name);
    const product: Product = {
      id,
      slug,
      name: body.name,
      kind: body.kind,
      category: body.category || (body.kind === "candle" ? "Scented" : "Mixed"),
      tags: body.tags || [body.category || "Scented"],
      occasions: body.occasions || ["birthdays", "anniversaries"],
      shortDescription: body.shortDescription || "",
      description: body.description || body.shortDescription || "",
      basePrice: Number(body.basePrice),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      images:
        body.images && body.images.length > 0
          ? body.images
          : [
              body.kind === "candle"
                ? "/images/candles/real-vanilla.jpg"
                : body.kind === "table-decor"
                ? "/images/table-decor/real-candlelit-table.jpg"
                : "/images/bouquets/real-red-roses.jpg",
            ],
      popular: Boolean(body.popular),
      isNew: Boolean(body.isNew),
      inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
      variants:
        body.variants && body.variants.length > 0
          ? body.variants
          : [
              {
                id: `${id}-default`,
                label: body.kind === "candle" ? "200g" : "Standard",
                price: Number(body.basePrice),
                stock: 15,
              },
            ],
      scents: body.scents,
      colors: body.colors,
      flowerTypes: body.flowerTypes,
      ingredientsOrFlowers: body.ingredientsOrFlowers || ["Handcrafted in small batches"],
      burnTimeOrFreshness:
        body.burnTimeOrFreshness ||
        (body.kind === "candle" ? "45 hrs burn time" : "5–7 days freshness"),
      careTips: body.careTips || ["Keep away from direct sunlight."],
      rating: body.rating ?? 4.9,
      reviewCount: body.reviewCount ?? 1,
      createdAt: body.createdAt || new Date().toISOString(),
    };

    const saved = await upsertProduct(product);
    revalidatePath("/", "layout");
    return NextResponse.json({ product: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save product" },
      { status: 500 }
    );
  }
}

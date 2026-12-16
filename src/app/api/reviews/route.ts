import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createReview, listReviews } from "@/lib/store";
import type { Review } from "@/types";

export async function GET(req: NextRequest) {
  const allFlag = req.nextUrl.searchParams.get("all") === "true";
  const productSlug = req.nextUrl.searchParams.get("slug");
  const isAdmin = allFlag ? await isAdminAuthenticated() : false;
  let reviews = await listReviews(isAdmin);
  if (productSlug) {
    reviews = reviews.filter((r) => r.productSlug === productSlug);
  }
  return NextResponse.json({ reviews });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.authorName || !body.comment || !body.rating) {
      return NextResponse.json(
        { error: "Name, rating, and review story are required." },
        { status: 400 }
      );
    }

    const review: Review = {
      id: `rev-${Date.now()}`,
      productSlug: body.productSlug || undefined,
      authorName: String(body.authorName).trim(),
      city: String(body.city || "Surat").trim(),
      rating: Math.min(5, Math.max(1, Number(body.rating))),
      title: String(body.title || "Lovely experience").trim(),
      comment: String(body.comment).trim(),
      photoUrl: body.photoUrl ? String(body.photoUrl) : undefined,
      occasion: body.occasion ? String(body.occasion) : undefined,
      approved: true, // Instant publish; admin can moderate/hide anytime
      createdAt: new Date().toISOString(),
    };

    const saved = await createReview(review);
    revalidatePath("/", "layout");
    return NextResponse.json({ review: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit review" },
      { status: 500 }
    );
  }
}

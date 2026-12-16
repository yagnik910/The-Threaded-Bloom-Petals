import { NextRequest, NextResponse } from "next/server";
import {
  getOrCreateVisitorId,
  getVisitorClientScope,
} from "@/lib/visitor-auth";
import {
  getVisitorPrivateState,
  saveVisitorPrivateState,
} from "@/lib/store";
import type { CartItem, Coupon } from "@/types";

export const dynamic = "force-dynamic";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function GET() {
  const { visitorId, isNewVisitor } = await getOrCreateVisitorId();
  const state = await getVisitorPrivateState(visitorId);
  return NextResponse.json(
    {
      recognized: !isNewVisitor,
      isNewVisitor,
      clientScope: getVisitorClientScope(visitorId),
      state,
    },
    { headers: PRIVATE_HEADERS }
  );
}

export async function PUT(req: NextRequest) {
  try {
    const { visitorId } = await getOrCreateVisitorId();
    const body = (await req.json()) as {
      cart?: CartItem[];
      wishlist?: string[];
      appliedCoupon?: Coupon | null;
      welcomeSeen?: boolean;
    };

    const patch: {
      cart?: CartItem[];
      wishlist?: string[];
      appliedCoupon?: Coupon | null;
      welcomeSeen?: boolean;
    } = {};

    if (Array.isArray(body.cart)) {
      patch.cart = body.cart.slice(0, 50);
    }
    if (Array.isArray(body.wishlist)) {
      patch.wishlist = body.wishlist
        .filter((id): id is string => typeof id === "string")
        .slice(0, 100);
    }
    if (body.appliedCoupon !== undefined) {
      patch.appliedCoupon = body.appliedCoupon;
    }
    if (typeof body.welcomeSeen === "boolean") {
      patch.welcomeSeen = body.welcomeSeen;
    }

    const saved = await saveVisitorPrivateState(visitorId, patch);
    return NextResponse.json(
      { ok: true, updatedAt: saved.updatedAt },
      { headers: PRIVATE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save private session state" },
      { status: 400, headers: PRIVATE_HEADERS }
    );
  }
}

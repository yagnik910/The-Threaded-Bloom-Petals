import { NextRequest, NextResponse } from "next/server";
import { listCoupons } from "@/lib/store";
import {
  checkFirstGlowEligibility,
  getOrCreateVisitorId,
} from "@/lib/visitor-auth";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal, phone } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();
    const orderSubtotal = Number(subtotal || 0);

    if (!normalized) {
      return NextResponse.json(
        { valid: false, message: "Enter a coupon code." },
        { status: 400, headers: PRIVATE_HEADERS }
      );
    }

    const coupons = await listCoupons(false);
    const match = coupons.find((c) => c.code === normalized);

    if (!match) {
      return NextResponse.json(
        {
          valid: false,
          message: "This coupon code is invalid or expired.",
        },
        { headers: PRIVATE_HEADERS }
      );
    }

    if (match.code === "FIRSTGLOW") {
      const { visitorId } = await getOrCreateVisitorId();
      const eligibility = await checkFirstGlowEligibility(visitorId, phone);
      if (!eligibility.eligible) {
        return NextResponse.json(
          {
            valid: false,
            message:
              eligibility.reason ||
              "FIRSTGLOW is only available for first-time visitors.",
          },
          { headers: PRIVATE_HEADERS }
        );
      }
    }

    if (orderSubtotal < match.minOrder) {
      return NextResponse.json(
        {
          valid: false,
          message: `Add ₹${match.minOrder - orderSubtotal} more to unlock ${match.code}.`,
        },
        { headers: PRIVATE_HEADERS }
      );
    }

    const discount =
      match.discountType === "percent"
        ? Math.round((orderSubtotal * match.value) / 100)
        : match.value;

    return NextResponse.json(
      {
        valid: true,
        coupon: match,
        discount: Math.min(discount, orderSubtotal),
        message: `${match.code} applied — you saved ₹${Math.min(discount, orderSubtotal)}!`,
      },
      { headers: PRIVATE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { valid: false, message: "Could not validate coupon." },
      { status: 500, headers: PRIVATE_HEADERS }
    );
  }
}

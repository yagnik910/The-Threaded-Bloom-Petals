import { NextRequest, NextResponse } from "next/server";
import { listCoupons } from "@/lib/store";

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();
    const orderSubtotal = Number(subtotal || 0);

    if (!normalized) {
      return NextResponse.json({ valid: false, message: "Enter a coupon code." }, { status: 400 });
    }

    const coupons = await listCoupons(false);
    const match = coupons.find((c) => c.code === normalized);

    if (!match) {
      return NextResponse.json({
        valid: false,
        message: "This coupon code is invalid or expired.",
      });
    }

    if (orderSubtotal < match.minOrder) {
      return NextResponse.json({
        valid: false,
        message: `Add ₹${match.minOrder - orderSubtotal} more to unlock ${match.code}.`,
      });
    }

    const discount =
      match.discountType === "percent"
        ? Math.round((orderSubtotal * match.value) / 100)
        : match.value;

    return NextResponse.json({
      valid: true,
      coupon: match,
      discount: Math.min(discount, orderSubtotal),
      message: `${match.code} applied — you saved ₹${Math.min(discount, orderSubtotal)}!`,
    });
  } catch {
    return NextResponse.json({ valid: false, message: "Could not validate coupon." }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteCoupon, listCoupons, upsertCoupon } from "@/lib/store";
import type { Coupon } from "@/types";

export async function GET(req: NextRequest) {
  const all = req.nextUrl.searchParams.get("all") === "true";
  const admin = all ? await isAdminAuthenticated() : false;
  const coupons = await listCoupons(admin);
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as Coupon;
  if (!body.code || !body.value) {
    return NextResponse.json({ error: "Code and value are required" }, { status: 400 });
  }
  const saved = await upsertCoupon({
    code: body.code.toUpperCase().trim(),
    discountType: body.discountType || "percent",
    value: Number(body.value),
    minOrder: Number(body.minOrder || 0),
    description: body.description || "",
    active: body.active !== false,
  });
  return NextResponse.json({ coupon: saved });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const code = req.nextUrl.searchParams.get("code");
  if (!code) {
    return NextResponse.json({ error: "Code required" }, { status: 400 });
  }
  await deleteCoupon(code);
  return NextResponse.json({ ok: true });
}

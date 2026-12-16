import { NextRequest, NextResponse } from "next/server";
import { BRAND, isSuratPincode } from "@/config/brand";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deletePincode, listPincodes, upsertPincode } from "@/lib/store";
import { isSameDayAvailableNow } from "@/lib/utils";
import type { PincodeZone } from "@/types";

export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get("pincode")?.trim();
  const includeAll = req.nextUrl.searchParams.get("all") === "true";

  if (!pincode) {
    const admin = includeAll ? await isAdminAuthenticated() : false;
    const zones = await listPincodes(admin);
    return NextResponse.json({ zones });
  }

  const clean = pincode.replace(/\D/g, "");
  if (!/^[1-9][0-9]{5}$/.test(clean)) {
    return NextResponse.json({
      serviceable: false,
      inSurat: false,
      tableDecorEligible: false,
      pincode,
      message: "Please enter a valid 6-digit Indian pincode (e.g. 395007 for Surat, or any pan-India pincode).",
    });
  }

  const zones = await listPincodes(false);
  const match = zones.find((z) => z.pincode === clean);
  const suratMatch = Boolean(match) || isSuratPincode(clean);

  if (suratMatch) {
    const areaName = match?.area || "Surat";
    const sameDayNow = (match ? match.sameDayEligible : true) && isSameDayAvailableNow();
    return NextResponse.json({
      serviceable: true,
      inSurat: true,
      tableDecorEligible: true,
      zone: match || {
        pincode: clean,
        area: "Surat",
        city: "Surat",
        distanceKm: 10,
        sameDayEligible: true,
        extraFee: 0,
        active: true,
      },
      sameDayNow,
      cutoffHourIST: BRAND.sameDayCutoffHourIST,
      message: sameDayNow
        ? `Yes! ${areaName} (${clean}, Surat) is eligible for same-day Candles & Bouquets delivery AND on-site Table Decor!`
        : `Yes! ${areaName} (${clean}, Surat) is eligible for Candles, Bouquets & on-site Table Decor (pre-book for tomorrow or your date).`,
    });
  }

  // All-India Delivery for Candles & Bouquets (outside Surat)
  return NextResponse.json({
    serviceable: true,
    inSurat: false,
    tableDecorEligible: false,
    zone: {
      pincode: clean,
      area: `Pan-India (${clean})`,
      city: "India",
      distanceKm: 0,
      sameDayEligible: false,
      extraFee: 0,
      active: true,
    },
    sameDayNow: false,
    cutoffHourIST: BRAND.sameDayCutoffHourIST,
    message: `All-India delivery is available to ${clean} for Candles & Bouquets (2–5 days). Note: On-site Table Decor is available in Surat only.`,
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as PincodeZone;
  if (!body.pincode || !body.area) {
    return NextResponse.json({ error: "Pincode and area required" }, { status: 400 });
  }
  const saved = await upsertPincode({
    pincode: body.pincode.trim(),
    area: body.area.trim(),
    city: body.city || BRAND.shortCity,
    distanceKm: Number(body.distanceKm || 5),
    sameDayEligible: body.sameDayEligible !== false,
    extraFee: Number(body.extraFee || 0),
    active: body.active !== false,
  });
  return NextResponse.json({ zone: saved });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const pincode = req.nextUrl.searchParams.get("pincode");
  if (!pincode) {
    return NextResponse.json({ error: "Pincode required" }, { status: 400 });
  }
  await deletePincode(pincode);
  return NextResponse.json({ ok: true });
}

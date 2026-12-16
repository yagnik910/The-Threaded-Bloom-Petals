import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import {
  getOrCreateVisitorId,
  getVisitorIdFromCookie,
} from "@/lib/visitor-auth";
import {
  createCustomRequest,
  findCustomRequestsByVisitorId,
  listCustomRequests,
  updateCustomRequestStatus,
} from "@/lib/store";
import type { CustomOrderRequest } from "@/types";

const PRIVATE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function GET(req: NextRequest) {
  const mine = req.nextUrl.searchParams.get("mine") === "true";
  if (mine) {
    const visitorId = await getVisitorIdFromCookie();
    if (!visitorId) {
      return NextResponse.json({ requests: [] }, { headers: PRIVATE_HEADERS });
    }
    const requests = await findCustomRequestsByVisitorId(visitorId);
    return NextResponse.json({ requests }, { headers: PRIVATE_HEADERS });
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: PRIVATE_HEADERS }
    );
  }
  const requests = await listCustomRequests();
  return NextResponse.json({ requests }, { headers: PRIVATE_HEADERS });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.name || !body.phone || !body.occasion) {
      return NextResponse.json(
        { error: "Name, phone, and occasion are required." },
        { status: 400 }
      );
    }

    const { visitorId } = await getOrCreateVisitorId();
    const requestRecord: CustomOrderRequest = {
      id: `cust-${Date.now()}`,
      visitorId,
      name: String(body.name).trim(),
      phone: String(body.phone).trim(),
      occasion: String(body.occasion),
      productType: body.productType || "Candle + Bouquet Combo",
      budget: String(body.budget || "₹1,500 – ₹3,000"),
      deliveryDate: String(body.deliveryDate || ""),
      scent: body.scent ? String(body.scent) : undefined,
      color: body.color ? String(body.color) : undefined,
      jarStyle: body.jarStyle ? String(body.jarStyle) : undefined,
      labelText: body.labelText ? String(body.labelText) : undefined,
      flowers: body.flowers ? String(body.flowers) : undefined,
      referenceImageUrl: body.referenceImageUrl ? String(body.referenceImageUrl) : undefined,
      notes: body.notes ? String(body.notes) : undefined,
      status: "New",
      createdAt: new Date().toISOString(),
    };

    const saved = await createCustomRequest(requestRecord);
    return NextResponse.json({ request: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit custom request" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id, status } = await req.json();
  await updateCustomRequestStatus(id, status);
  return NextResponse.json({ ok: true });
}

import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { addBlockedDate, listBlockedDates, removeBlockedDate } from "@/lib/store";

export async function GET() {
  const blockedDates = await listBlockedDates();
  return NextResponse.json({ blockedDates });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { date, reason } = await req.json();
  if (!date) {
    return NextResponse.json({ error: "Date is required" }, { status: 400 });
  }
  const saved = await addBlockedDate({
    date: String(date),
    reason: String(reason || "Delivery slots full"),
  });
  return NextResponse.json({ blockedDate: saved });
}

export async function DELETE(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const date = req.nextUrl.searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "Date is required" }, { status: 400 });
  }
  await removeBlockedDate(date);
  return NextResponse.json({ ok: true });
}

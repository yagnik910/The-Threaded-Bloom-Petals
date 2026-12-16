import { NextResponse } from "next/server";
import { getOrCreateVisitorId } from "@/lib/visitor-auth";

export async function GET() {
  const { visitorId, isNewVisitor } = await getOrCreateVisitorId();
  return NextResponse.json({
    recognized: !isNewVisitor,
    isNewVisitor,
    // Do not leak raw cookie signature; only return safe indicator
    sessionReady: Boolean(visitorId),
  });
}

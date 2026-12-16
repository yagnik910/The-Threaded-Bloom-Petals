import { NextResponse } from "next/server";
import {
  getOrCreateVisitorId,
  getVisitorClientScope,
} from "@/lib/visitor-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const { visitorId, isNewVisitor } = await getOrCreateVisitorId();
  return NextResponse.json(
    {
      recognized: !isNewVisitor,
      isNewVisitor,
      sessionReady: Boolean(visitorId),
      clientScope: getVisitorClientScope(visitorId),
    },
    {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
      },
    }
  );
}

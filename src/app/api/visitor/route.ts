import { NextResponse } from "next/server";
import {
  getOrCreateVisitorId,
  getVisitorClientScope,
  getVisitorMetaFromCookie,
} from "@/lib/visitor-auth";
import { getVisitorPrivateState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const { visitorId, isNewVisitor } = await getOrCreateVisitorId();
  const [meta, state] = await Promise.all([
    getVisitorMetaFromCookie(),
    getVisitorPrivateState(visitorId),
  ]);
  const visitCount = Math.max(
    meta?.visitCount ?? 0,
    state?.visitCount ?? 0,
    isNewVisitor ? 1 : 2
  );
  const welcomeShown = Boolean(meta?.welcomeShown || state?.welcomeSeen);
  const firstGlowUsed = Boolean(meta?.firstGlowUsed || state?.firstGlowUsed);

  return NextResponse.json(
    {
      recognized: !isNewVisitor && visitCount > 1,
      isNewVisitor,
      isFirstTimeVisitor: visitCount === 1 && !welcomeShown && !firstGlowUsed,
      visitCount,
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

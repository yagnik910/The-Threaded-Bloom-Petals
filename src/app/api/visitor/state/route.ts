import { NextRequest, NextResponse } from "next/server";
import {
  getOrCreateVisitorId,
  getVisitorClientScope,
  getVisitorMetaFromCookie,
  recordDocumentVisit,
  setVisitorMetaCookie,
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

export async function GET(req: NextRequest) {
  const isDocumentVisit = req.nextUrl.searchParams.get("visit") === "1";

  if (isDocumentVisit) {
    const visited = await recordDocumentVisit();
    return NextResponse.json(
      {
        recognized: !visited.isNewVisitor && visited.visitCount > 1,
        isNewVisitor: visited.isNewVisitor,
        isFirstTimeVisitor: visited.isFirstTimeVisitor,
        visitCount: visited.visitCount,
        clientScope: getVisitorClientScope(visited.visitorId),
        state: visited.state,
      },
      { headers: PRIVATE_HEADERS }
    );
  }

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
      clientScope: getVisitorClientScope(visitorId),
      state,
    },
    { headers: PRIVATE_HEADERS }
  );
}

export async function PUT(req: NextRequest) {
  try {
    const { visitorId } = await getOrCreateVisitorId();
    const [cookieMeta, serverState] = await Promise.all([
      getVisitorMetaFromCookie(),
      getVisitorPrivateState(visitorId),
    ]);

    const body = (await req.json()) as {
      cart?: CartItem[];
      wishlist?: string[];
      appliedCoupon?: Coupon | null;
      welcomeSeen?: boolean;
      firstGlowUsed?: boolean;
    };

    const visitCount = Math.max(
      cookieMeta?.visitCount ?? 1,
      serverState?.visitCount ?? 1
    );

    const patch: {
      cart?: CartItem[];
      wishlist?: string[];
      appliedCoupon?: Coupon | null;
      welcomeSeen?: boolean;
      firstGlowUsed?: boolean;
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
      // Prevent persisting FIRSTGLOW for repeat visitors (> 1 visit)
      if (
        body.appliedCoupon?.code === "FIRSTGLOW" &&
        (visitCount > 1 ||
          cookieMeta?.firstGlowUsed ||
          serverState?.firstGlowUsed)
      ) {
        patch.appliedCoupon = null;
      } else {
        patch.appliedCoupon = body.appliedCoupon;
      }
    }
    if (typeof body.welcomeSeen === "boolean") {
      patch.welcomeSeen = Boolean(
        body.welcomeSeen || cookieMeta?.welcomeShown || serverState?.welcomeSeen
      );
    }
    if (typeof body.firstGlowUsed === "boolean") {
      patch.firstGlowUsed = Boolean(
        body.firstGlowUsed ||
          cookieMeta?.firstGlowUsed ||
          serverState?.firstGlowUsed
      );
    }

    const saved = await saveVisitorPrivateState(visitorId, patch);
    await setVisitorMetaCookie({
      visitCount: saved.visitCount ?? visitCount,
      welcomeShown: Boolean(saved.welcomeSeen),
      firstGlowUsed: Boolean(saved.firstGlowUsed),
    });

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

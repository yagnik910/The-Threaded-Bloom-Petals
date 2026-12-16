import crypto from "crypto";
import { cookies } from "next/headers";
import {
  findOrdersByVisitorId,
  getVisitorPrivateState,
  listOrders,
  saveVisitorPrivateState,
} from "@/lib/store";

const VISITOR_COOKIE = "vp_visitor_session";
const VISITOR_META_COOKIE = "vp_visitor_meta";
const SECRET = process.env.ADMIN_SESSION_SECRET || "vela-petal-dev-session-secret";

export interface VisitorMeta {
  visitCount: number;
  welcomeShown: boolean;
  firstGlowUsed: boolean;
}

function signPayload(payload: string): string {
  const sig = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyPayload(token: string | undefined): string | null {
  if (!token) return null;
  const idx = token.lastIndexOf(".");
  if (idx <= 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  try {
    if (
      sig.length === expected.length &&
      crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return payload;
    }
  } catch {
    return null;
  }
  return null;
}

export function getVisitorClientScope(visitorId: string): string {
  return crypto
    .createHmac("sha256", SECRET)
    .update(`client-scope:${visitorId}`)
    .digest("hex")
    .slice(0, 24);
}

export async function getVisitorIdFromCookie(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VISITOR_COOKIE)?.value;
  return verifyPayload(token);
}

export async function getOrCreateVisitorId(): Promise<{
  visitorId: string;
  isNewVisitor: boolean;
}> {
  const existing = await getVisitorIdFromCookie();
  if (existing) {
    return { visitorId: existing, isNewVisitor: false };
  }

  const newId = `vis_${crypto.randomUUID()}`;
  const signed = signPayload(newId);
  const cookieStore = await cookies();
  cookieStore.set(VISITOR_COOKIE, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365, // 1 year persistent private visitor identity
  });
  return { visitorId: newId, isNewVisitor: true };
}

export async function getVisitorMetaFromCookie(): Promise<VisitorMeta | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VISITOR_META_COOKIE)?.value;
  const raw = verifyPayload(token);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as {
      v?: number;
      w?: number;
      fg?: number;
    };
    return {
      visitCount: Math.max(0, Number(parsed.v || 0)),
      welcomeShown: parsed.w === 1,
      firstGlowUsed: parsed.fg === 1,
    };
  } catch {
    return null;
  }
}

export async function setVisitorMetaCookie(meta: VisitorMeta): Promise<void> {
  const encoded = Buffer.from(
    JSON.stringify({
      v: meta.visitCount,
      w: meta.welcomeShown ? 1 : 0,
      fg: meta.firstGlowUsed ? 1 : 0,
    }),
    "utf8"
  ).toString("base64url");
  const signed = signPayload(encoded);
  const cookieStore = await cookies();
  cookieStore.set(VISITOR_META_COOKIE, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function recordDocumentVisit() {
  const { visitorId, isNewVisitor } = await getOrCreateVisitorId();
  const [cookieMeta, serverState, priorOrders] = await Promise.all([
    getVisitorMetaFromCookie(),
    getVisitorPrivateState(visitorId),
    findOrdersByVisitorId(visitorId),
  ]);

  const previousVisits = Math.max(
    cookieMeta?.visitCount ?? 0,
    serverState?.visitCount ?? 0,
    isNewVisitor ? 0 : 1
  );
  const visitCount = previousVisits + 1;
  const welcomeShown = Boolean(
    cookieMeta?.welcomeShown || serverState?.welcomeSeen
  );
  const firstGlowUsed = Boolean(
    cookieMeta?.firstGlowUsed ||
      serverState?.firstGlowUsed ||
      priorOrders.some((o) => o.couponCode === "FIRSTGLOW") ||
      priorOrders.length > 0
  );

  // Eligible only on their very first website visit (visitCount === 1) with no prior usage
  const isFirstTimeVisitor =
    visitCount === 1 && !welcomeShown && !firstGlowUsed;

  const updatedState = await saveVisitorPrivateState(visitorId, {
    visitCount,
    welcomeSeen: welcomeShown,
    firstGlowUsed,
    // Clear FIRSTGLOW automatically once visitor has visited more than once
    ...(visitCount > 1 && serverState?.appliedCoupon?.code === "FIRSTGLOW"
      ? { appliedCoupon: null }
      : {}),
  });

  await setVisitorMetaCookie({
    visitCount,
    welcomeShown,
    firstGlowUsed,
  });

  return {
    visitorId,
    isNewVisitor,
    visitCount,
    isFirstTimeVisitor,
    firstGlowUsed,
    welcomeShown,
    state: updatedState,
  };
}

export async function checkFirstGlowEligibility(
  visitorId: string,
  phone?: string
): Promise<{ eligible: boolean; reason?: string }> {
  const [cookieMeta, serverState, allOrders] = await Promise.all([
    getVisitorMetaFromCookie(),
    getVisitorPrivateState(visitorId),
    listOrders(),
  ]);

  const visitCount = Math.max(
    cookieMeta?.visitCount ?? 1,
    serverState?.visitCount ?? 1
  );
  const firstGlowUsed = Boolean(
    cookieMeta?.firstGlowUsed || serverState?.firstGlowUsed
  );
  const hasVisitorOrder = allOrders.some((o) => o.visitorId === visitorId);

  const normPhone = (phone || "").replace(/\D/g, "").slice(-10);
  const hasPhoneOrder =
    normPhone.length === 10 &&
    allOrders.some(
      (o) =>
        o.phone.replace(/\D/g, "").slice(-10) === normPhone &&
        (o.couponCode === "FIRSTGLOW" || Boolean(o.visitorId))
    );

  if (visitCount > 1) {
    return {
      eligible: false,
      reason:
        "FIRSTGLOW is exclusively for first-time visitors on their first visit.",
    };
  }
  if (firstGlowUsed || hasVisitorOrder || hasPhoneOrder) {
    return {
      eligible: false,
      reason: "FIRSTGLOW can only be used once by a first-time visitor.",
    };
  }
  return { eligible: true };
}

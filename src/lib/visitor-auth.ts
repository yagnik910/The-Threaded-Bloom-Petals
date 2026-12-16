import crypto from "crypto";
import { cookies } from "next/headers";

const VISITOR_COOKIE = "vp_visitor_session";
const SECRET = process.env.ADMIN_SESSION_SECRET || "vela-petal-dev-session-secret";

function signVisitorId(id: string): string {
  const sig = crypto.createHmac("sha256", SECRET).update(id).digest("hex");
  return `${id}.${sig}`;
}

function verifyVisitorToken(token: string | undefined): string | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [id, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(id).digest("hex");
  try {
    if (crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return id;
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
  return verifyVisitorToken(token);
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
  const signed = signVisitorId(newId);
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

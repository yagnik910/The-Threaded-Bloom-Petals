import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "vp_admin_session";
const SECRET = process.env.ADMIN_SESSION_SECRET || "vela-petal-dev-session-secret";
const PASSWORD = process.env.ADMIN_PASSWORD || "velapetal-admin-2026";

function signToken(payload: string): string {
  const hmac = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${hmac}`;
}

export function verifyAdminPassword(candidate: string): boolean {
  return candidate === PASSWORD;
}

export async function createAdminSessionCookie(): Promise<void> {
  const issuedAt = Date.now().toString();
  const token = signToken(issuedAt);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [issuedAt, sig] = parts;
  const expected = crypto.createHmac("sha256", SECRET).update(issuedAt).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  } catch {
    return false;
  }
}

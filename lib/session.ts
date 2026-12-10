import { createHmac, timingSafeEqual } from "node:crypto";

export type SessionUser = { id: string; username: string; avatar: string | null; globalName: string | null };
export const COOKIE = "rh_session";
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be at least 32 chars");
  return s;
}
const mac = (data: string) => createHmac("sha256", secret()).update(data).digest("base64url");

export function sign(user: SessionUser, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ user, exp: Math.floor(now / 1000) + MAX_AGE })).toString("base64url");
  return `${body}.${mac(body)}`;
}

export function verify(value: string | undefined, now = Date.now()): SessionUser | null {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const { user, exp } = JSON.parse(Buffer.from(body, "base64url").toString());
  return exp > now / 1000 ? user : null;
}

export const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: MAX_AGE };

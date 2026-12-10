import { NextResponse } from "next/server";
import { verifyWidgetToken } from "@/lib/restorehub";
import { COOKIE, cookieOptions, sign } from "@/lib/session";

// The browser sends only the widget JWT; identity comes from Restore Hub, never from the client.
export async function POST(req: Request) {
  const { token } = await req.json().catch(() => ({}));
  if (typeof token !== "string" || !token) return NextResponse.json({ error: "token required" }, { status: 400 });
  const result = await verifyWidgetToken(token);
  if (!result) return NextResponse.json({ error: "invalid token" }, { status: 401 });
  const { id, username, avatar = null, globalName = null } = result.user;
  const res = NextResponse.json({ ok: true, autoPull: result.autoPull ?? null });
  res.cookies.set(COOKIE, sign({ id, username, avatar, globalName }), cookieOptions);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(COOKIE);
  return res;
}

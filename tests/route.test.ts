import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { POST } from "../app/api/auth/restorehub/route";
import { COOKIE, verify } from "../lib/session";

beforeAll(() => {
  process.env.SESSION_SECRET = "x".repeat(32);
  process.env.RESTOREHUB_API_URL = "https://mock.test/api/v1";
});
afterEach(() => vi.unstubAllGlobals());

const req = (body: unknown) => new Request("http://localhost/api/auth/restorehub", { method: "POST", body: JSON.stringify(body) });

test("valid token sets session from server-verified identity", async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({ valid: true, user: { id: "42", username: "alice", avatar: null, globalName: "Alice" } }));
  vi.stubGlobal("fetch", fetchMock);
  const res = await POST(req({ token: "jwt", user: { id: "evil" } }));
  expect(res.status).toBe(200);
  expect(fetchMock).toHaveBeenCalledWith("https://mock.test/api/v1/widget/verify-token", expect.objectContaining({ method: "POST", body: JSON.stringify({ token: "jwt" }) }));
  const cookie = res.headers.get("set-cookie")!;
  expect(cookie).toMatch(/HttpOnly/i);
  expect(verify(decodeURIComponent(cookie.split(";")[0].slice(COOKIE.length + 1)))?.id).toBe("42");
});

test("invalid token is 401 with no cookie", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: "bad" }, { status: 401 })));
  const res = await POST(req({ token: "bad" }));
  expect(res.status).toBe(401);
  expect(res.headers.get("set-cookie")).toBeNull();
});

test("missing token is 400", async () => expect((await POST(req({}))).status).toBe(400));

import { beforeAll, expect, test } from "vitest";
import { sign, verify } from "../lib/session";

beforeAll(() => { process.env.SESSION_SECRET = "x".repeat(32); });
const user = { id: "123456789012345678", username: "alice", avatar: null, globalName: null };

test("round trips", () => expect(verify(sign(user))).toEqual(user));
test("rejects tampering", () => {
  const [body, sig] = sign(user).split(".");
  const forged = Buffer.from(JSON.stringify({ user: { ...user, id: "1" }, exp: 9e9 })).toString("base64url");
  expect(verify(`${forged}.${sig}`)).toBeNull();
  expect(verify(`${body}.AAAA`)).toBeNull();
});
test("rejects expired", () => expect(verify(sign(user, 0))).toBeNull());

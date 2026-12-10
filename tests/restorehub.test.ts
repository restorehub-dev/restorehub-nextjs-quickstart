import { afterEach, expect, test, vi } from "vitest";
import { ISSUER, RestoreHub, userinfo } from "../lib/restorehub";

afterEach(() => vi.unstubAllGlobals());

test("confidential provider: OIDC discovery, PKCE/state/nonce, client_secret_post", () => {
  const p = RestoreHub({ clientId: "rhc_1", clientSecret: "s" });
  expect(p).toMatchObject({
    id: "restorehub", type: "oidc", issuer: "https://api.restorehub.net/api/oauth2",
    wellKnown: "https://api.restorehub.net/api/oauth2/.well-known/openid-configuration",
    checks: ["pkce", "state", "nonce"], client: { token_endpoint_auth_method: "client_secret_post" },
    authorization: { params: { scope: "openid profile email guilds" } },
  });
});

test("public provider uses token_endpoint_auth_method none and no secret", () => {
  const p = RestoreHub({ clientId: "rhc_1", clientSecret: "" });
  expect(p.clientSecret).toBeUndefined();
  expect(p.client).toEqual({ token_endpoint_auth_method: "none" });
});

test("profile maps sub (Discord id) to the user id", async () => {
  const p = RestoreHub({ clientId: "rhc_1" });
  const claims = { sub: "42", name: "alice", email: "a@x.test", picture: "https://cdn/x.png", discord_id: "42", discord_guild_id: "g", restorehub_server_id: "s" };
  expect(await p.profile!(claims, {})).toEqual({ id: "42", name: "alice", email: "a@x.test", image: "https://cdn/x.png" });
});

test("userinfo sends the bearer token and throws on 401", async () => {
  const f = vi.fn().mockResolvedValueOnce(Response.json({ sub: "42", guilds: [] })).mockResolvedValueOnce(Response.json({ error: "invalid_token" }, { status: 401 }));
  vi.stubGlobal("fetch", f);
  expect((await userinfo("rha_x")).sub).toBe("42");
  expect(f).toHaveBeenCalledWith(`${ISSUER}/userinfo`, expect.objectContaining({ headers: { Authorization: "Bearer rha_x" } }));
  await expect(userinfo("bad")).rejects.toThrow(/401/);
});

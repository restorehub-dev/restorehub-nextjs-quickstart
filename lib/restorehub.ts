import type { OIDCConfig } from "next-auth/providers";

export const ISSUER = process.env.RESTOREHUB_ISSUER ?? "https://api.restorehub.net/api/oauth2";

/** Claims Restore Hub puts in the id_token. `sub` is the Discord user id. */
export interface RestoreHubProfile {
  sub: string;
  name?: string;
  picture?: string;
  email?: string;
  email_verified?: boolean;
  discord_id: string;
  discord_guild_id: string;
  restorehub_server_id: string;
  [claim: string]: unknown;
}

/**
 * "Login with Restore Hub" as an Auth.js OIDC provider (discovery, code + PKCE + state + nonce).
 * No client secret = public PKCE client (token_endpoint_auth_method "none").
 */
export function RestoreHub(opts: { clientId: string; clientSecret?: string; scope?: string }): OIDCConfig<RestoreHubProfile> {
  return {
    id: "restorehub",
    name: "Restore Hub",
    type: "oidc",
    issuer: ISSUER,
    wellKnown: `${ISSUER}/.well-known/openid-configuration`,
    clientId: opts.clientId,
    clientSecret: opts.clientSecret || undefined,
    client: opts.clientSecret ? { token_endpoint_auth_method: "client_secret_post" } : { token_endpoint_auth_method: "none" },
    checks: ["pkce", "state", "nonce"],
    authorization: { params: { scope: opts.scope ?? "openid profile email guilds" } },
    profile: (p) => ({ id: p.sub, name: p.name ?? null, email: p.email ?? null, image: p.picture ?? null }),
  };
}

/** Fresh claims for an access token. With the `guilds` scope this includes `guilds`. */
export async function userinfo(accessToken: string): Promise<RestoreHubProfile & { guilds?: { id: string; name: string }[] }> {
  const res = await fetch(`${ISSUER}/userinfo`, { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`userinfo failed (${res.status})`);
  return res.json();
}

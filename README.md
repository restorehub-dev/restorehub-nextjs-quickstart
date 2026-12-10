# Restore Hub Next.js quickstart

[![ci](https://github.com/restorehub-dev/restorehub-nextjs-quickstart/actions/workflows/ci.yml/badge.svg)](https://github.com/restorehub-dev/restorehub-nextjs-quickstart/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Login with Restore Hub** for a Next.js (App Router) site, using [Auth.js](https://authjs.dev) (NextAuth v5) with
Restore Hub as a standard OpenID Connect provider.

- Issuer `https://api.restorehub.net/api/oauth2`, discovered from `/.well-known/openid-configuration`
- Authorization code + PKCE (S256), plus state and nonce checks
- Confidential (client secret) or public (PKCE only) clients
- Your OAuth client (`rhc_...`) is bound to one Restore Hub server. Signing in verifies the member on that
  server. `sub` is their Discord user id.

## Run

1. In the Restore Hub dashboard, create an OAuth client for your server with the redirect URI
   `http://localhost:3000/api/auth/callback/restorehub` and the scopes `openid profile email guilds`.
2. Then:

```bash
cp .env.example .env.local   # RESTOREHUB_CLIENT_ID, RESTOREHUB_CLIENT_SECRET (empty for a public client), AUTH_SECRET
npm install
npm run dev
```

Open http://localhost:3000, click **Login with Restore Hub**, and `/me` shows your `sub`, email and guilds.

| Variable | Purpose |
|---|---|
| `RESTOREHUB_CLIENT_ID` | OAuth client id (`rhc_...`) |
| `RESTOREHUB_CLIENT_SECRET` | Client secret. Leave empty for a public PKCE client (`token_endpoint_auth_method: none`) |
| `AUTH_SECRET` | Auth.js session encryption key (`npx auth secret`) |
| `RESTOREHUB_ISSUER` | Optional issuer override, for testing |

## Files

- `lib/restorehub.ts`: the `RestoreHub()` Auth.js provider and a `userinfo()` call
- `auth.ts`: Auth.js setup. Keeps the access token in the encrypted session so `/me` can fetch guilds
- `app/api/auth/[...nextauth]/route.ts`: Auth.js routes (`/api/auth/callback/restorehub`, ...)
- `app/page.tsx`: sign in / sign out
- `app/me/page.tsx`: `sub`, email, and guilds from `/userinfo`

## Tests

```bash
npm test        # vitest: provider config, profile mapping, userinfo with a mocked API
npm run build
```

## Notes

- `guilds` is not in the id_token. It comes from `/userinfo` with the `guilds` scope.
- Access tokens last 1 hour. Add `offline_access` to the scope to get a refresh token.
- The Restore Hub widget is deprecated. Use this OIDC flow for new sites.
- API docs: https://restorehub.net/docs

MIT licensed.

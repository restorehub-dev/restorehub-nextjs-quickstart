# Restore Hub Next.js quickstart

[![ci](https://github.com/restorehub-dev/restorehub-nextjs-quickstart/actions/workflows/ci.yml/badge.svg)](https://github.com/restorehub-dev/restorehub-nextjs-quickstart/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

"Login with Discord" for a Next.js (App Router) site using the [Restore Hub](https://restorehub.net) widget.

1. The browser loads `https://restorehub.net/widget.js` and calls `RestoreHub.init({ serverSlug, onSuccess })` / `RestoreHub.open()`.
2. `onSuccess` posts only the widget **token** (a JWT) to `POST /api/auth/restorehub`.
3. That route handler checks it with `POST https://api.restorehub.net/api/v1/widget/verify-token` (no API key needed) and stores the server-verified Discord user in a signed, httpOnly cookie (HMAC-SHA256, `node:crypto`, no extra deps).
4. `/me` reads the cookie. The `user` object the browser gets is never trusted.

## Run

```bash
cp .env.example .env.local   # fill in NEXT_PUBLIC_RESTOREHUB_SERVER_SLUG and SESSION_SECRET
npm install
npm run dev
```

In the Restore Hub dashboard (Server -> Widget), enable the widget and add `http://localhost:3000` to **Allowed origins**.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_RESTOREHUB_SERVER_SLUG` | Your server's widget slug |
| `SESSION_SECRET` | 32+ random chars for signing the session cookie |
| `RESTOREHUB_API_URL` | Optional API base, defaults to `https://api.restorehub.net/api/v1` |

## Files

- `app/login-button.tsx`: loads the widget, sends the token to the backend
- `app/api/auth/restorehub/route.ts`: verify-token + session cookie (`DELETE` signs out)
- `lib/session.ts`: cookie signing/verification
- `lib/restorehub.ts`: the verify-token call

## Tests

```bash
npm test        # vitest: session signing + route handler with a mocked API
npm run build
```

## Notes

- `@restorehub/sdk` is not published to npm yet, so `lib/restorehub.ts` uses plain `fetch`. Swap it for the SDK when it ships.
- `verify-token` also returns `autoPull` (if auto-pull is on, each sign-in re-adds the member to the target guild). Pass `include: ["guilds"]` to get the user's guild list.
- API docs: https://restorehub.net/docs, OpenAPI: https://api.restorehub.net/api/v1/openapi.json

MIT licensed.

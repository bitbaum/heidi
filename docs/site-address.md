# Site address

`lib/config/site.ts` is the only definition. `SITE_URL` is the first non-empty of `SITE_URL`, `AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, else `https://heidi.orangecat.ch`. A value that is not a bare https origin is ignored. `SITE_HOST` and `SITE_ORIGINS` (both known hosts) come from the same file.

## Build or runtime?

Both, and a redeploy is needed.

- The deploy workflow pulls `/opt/heidi/shared/.env` from the box before `next build`, so the build sees `AUTH_URL`.
- `robots.txt`, `sitemap.xml`, `metadataBase`, canonical and `og:url` are static output. Their address is fixed at build time.
- Client code only sees `NEXT_PUBLIC_*`. `next.config.mjs` copies the resolved address into `NEXT_PUBLIC_SITE_URL` at build time.
- Mail links, the sign-in origin and passkey settings read it at runtime.

Changing the env alone leaves static pages on the old host. Changing the env needs a redeploy.

## Switching to fragheidi.ch

1. Box owner: DNS and Caddy for `fragheidi.ch`. Keep `heidi.orangecat.ch/api/pay/webhook` proxied to the app.
2. Box owner: set `AUTH_URL=https://fragheidi.ch` in `/opt/heidi/shared/.env` (or `SITE_URL`).
3. Redeploy: dispatch the forge's `deploy-reconciler.yml` with `app=heidi` and `redeploy=true` (the command is in AGENTS.md). Without `redeploy` it only ships when main is ahead of `/api/health`, so a bare env change does nothing.
4. Check `/robots.txt` and `/sitemap.xml` on the new host, then sign in by email once.

Sign-in trusts both hosts (`SITE_ORIGINS`) plus any https origin in `SITE_EXTRA_ORIGINS` (comma-separated). Cookies are host-only.

Pages are served on one host. A page opened on the other known host is forwarded (307) to the same page on `SITE_URL` (`mainAddressFor` in `lib/config/site.ts`, called from `proxy.ts`), because the OrangeCat sign-in returns to the callback under `SITE_URL` and a session is per host. `/api/*`, `robots.txt` and `sitemap.xml` are not forwarded. While `SITE_URL` is the old host, `fragheidi.ch` forwards to it; after step 2 the direction turns. Before step 2, OrangeCat must accept `https://fragheidi.ch/api/auth/callback/orangecat` as a redirect URI: on 2026-12-03 it did not.

## What changes for people

- Passkeys registered on `heidi.orangecat.ch` stop working on `fragheidi.ch`: the passkey RP ID is the host of `SITE_URL`.
- Sessions are per host, so everyone signs in once more by email.
- OAuth redirect URIs at Morulia and OrangeCat are registered by their teams.

## Switched

On 3 Dec 2026 the box env `AUTH_URL` became `https://fragheidi.ch`.

- `heidi.orangecat.ch` answers 301 (GET/HEAD) or 308 (other methods) to the same path on `fragheidi.ch`, from Caddy.
- Exception: `/api/pay/webhook` and `/api/pay/webhook/*` stay proxied on the old host, because the OrangeCat payment webhook is registered there.
- OrangeCat accepts the `fragheidi.ch` callback since `bitbaum/orangecat#1871`.
- Passkeys from the old host no longer work; people sign in once by email.

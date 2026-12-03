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
3. Redeploy: run the Deploy workflow (`workflow_dispatch`) or merge any commit to main. The reconciler only ships when main is ahead of `/api/health`, so a bare env change does nothing.
4. Check `/robots.txt` and `/sitemap.xml` on the new host, then sign in by email once.

Sign-in trusts both hosts (`SITE_ORIGINS`) plus any https origin in `SITE_EXTRA_ORIGINS` (comma-separated). Cookies are host-only.

## What changes for people

- Passkeys registered on `heidi.orangecat.ch` stop working on `fragheidi.ch`: the passkey RP ID is the host of `SITE_URL`.
- Sessions are per host, so everyone signs in once more by email.
- OAuth redirect URIs at Morulia and OrangeCat are registered by their teams.

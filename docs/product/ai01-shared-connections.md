# AI01: shared provider connections across apps

Requirement AI01 in `docs/product/heidi-product-requirements.md`: a provider
connection is added once, explicitly granted to Heidi, and revocable. Heidi
never sees a raw key from another app and cannot call a revoked connection.
Heidi's own local BYOK path stays available during the migration.

Status on 15 December 2026: **design only.** The work belongs in the shared
packages (`@bitbaum/accountkit` 0.35, `@bitbaum/ai-kit` 1.35 in this repo's
lockfile), not in Heidi, and neither package has a connection or grant model
today. Nothing in this document is built.

## What exists today, and stays

- **Heidi's local BYOK** (`lib/domain/model/byok.ts`, `providers.ts`): the key
  lives in the reader's browser, is sent with each request over TLS, used for
  that request only, never stored; a one-way hash keys the reader's own spending
  limit (`lib/domain/spend/own-key.ts`). The vendor allowlist is ai-kit's
  `BYOK_VENDORS`. This path is not changed by AI01.
- **Managed calls** go through ai-kit's chain on Heidi's own keys, metered in
  francs (`lib/domain/spend/`).

## The design

### One connection, owned by the person, held in one place

A person adds a provider connection (vendor + key) once, in OrangeCat's
account settings. OrangeCat is the identity provider every fleet app already
signs in through (`@bitbaum/accountkit`, the `orangecat` provider), so the
connection belongs to the same account the person signs in with everywhere.

The key is stored only by the connection service: encrypted at rest, never
returned by any API after it is saved, readable only by the service's own
proxy. Apps hold a reference to it, never the key.

### A grant per app, explicit and revocable

A connection is usable by an app only after the person grants it, on a consent
screen that names the app, the vendor and what the grant allows (models,
optional spending limit per 30 days). A grant is a row
`(connection_id, app_id, scopes, cap, created_at, revoked_at)`. Revoking sets
`revoked_at`; the next call through it is refused. Deleting the connection
revokes every grant.

### Heidi calls through the grant, never with the key

Heidi receives an opaque grant token through the sign-in session (an OAuth
scope on the existing OrangeCat sign-in, e.g. `ai:connection`). A model call
on the person's connection goes to the connection service's proxy with that
token; the proxy checks the grant is live, attaches the key, forwards the
request to the vendor and returns the answer and the usage. Heidi never holds
the key, so it cannot leak it, log it or keep calling after a revoke.

The proxy speaks the OpenAI `/chat/completions` shape ai-kit already posts, so
for ai-kit a granted connection is one more `Provider` whose base URL is the
proxy and whose credential is the grant token.

### Payer and metering

A call on a granted connection is the person's money, like local BYOK today:
`metered` in `lib/domain/spend/gate.ts` treats it as `payer: "own-key"`, keyed
by the grant id instead of a key hash, and never falls through to Heidi's paid
links on failure (AI04: a failed BYOK call does not silently charge Heidi).
The proxy reports usage per call, so the cap can be enforced both in Heidi's
meter and at the proxy.

## Package changes needed

| Package | Change |
|---|---|
| `@bitbaum/accountkit` | Connections and grants: storage on the OrangeCat side, the consent screen, a grant scope on sign-in, revoke, and a client helper `grantedConnections(session)` that returns grant ids, vendors and caps, never keys. |
| `@bitbaum/ai-kit` | A `grantedChain(grant, models)` alongside `byokChain`: a provider whose base URL is the connection proxy and whose auth is the grant token; the proxy's usage report mapped to `emitUsage` with `byok: true`. |
| Connection proxy (OrangeCat) | Verifies the grant on every call, attaches the key, enforces the grant's cap, refuses a revoked grant with a distinct error so apps can say «this connection was revoked». |

## Heidi's side, once the packages exist

1. In the model sheet's advanced view, list granted connections beside «your
   own key in this browser». Local BYOK keeps working unchanged.
2. `lib/domain/model/chain.ts` `modelChain`: a granted connection, when chosen,
   is the chain, exactly as a brought key is today (it replaces the free
   chain rather than extending it).
3. `lib/domain/spend/gate.ts`: a granted call is metered against the grant's
   cap, payer `own-key`.
4. Tests: a revoked grant is refused and nothing falls through to a paid link;
   Heidi's code never receives a key (the grant helper's type has no key
   field); local BYOK still answers.

## Acceptance, restated

- Add a connection once in OrangeCat, grant it to Heidi, use it, revoke it.
- After revoking, Heidi's next call on it is refused and said so.
- No code path in Heidi can read the raw key.
- Local BYOK still works for someone who never adds a shared connection.

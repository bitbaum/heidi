/**
 * zod 4, the first time it parses an object, probes whether it may compile a
 * validator: `try { Function("") } catch {}`. Under the site's CSP
 * (lib/http/security-headers.mjs, no 'unsafe-eval') the probe is a violation
 * and a report from every page, though zod swallows the refusal and validates
 * without compiling anyway. With `jitless` zod skips the probe; validation
 * gives the same answers, interpreted rather than compiled.
 *
 * WHY AN INLINE SCRIPT. zod keeps its settings on
 * `globalThis.__zod_globalConfig` and fills it only if absent
 * (node_modules/zod/v4/core/core.js). A `config({ jitless: true })` from a
 * client module ran too late: measured, some other module had parsed first
 * and the probe had fired. Set before any bundle runs, the setting is there
 * whichever module reaches zod first. Rendered by app/[locale]/layout.tsx next
 * to `THEME_SCRIPT`; the server's zod never sees it and keeps compiling.
 */
export const ZOD_JITLESS_SCRIPT = `try{var z=globalThis.__zod_globalConfig||(globalThis.__zod_globalConfig={});z.jitless=true}catch(e){}`;

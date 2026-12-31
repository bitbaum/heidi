/**
 * The signed-in admin, or null. Pages' inline server actions call this
 * before they write anything. It lives at module scope on purpose: a
 * server action may call a module's function, but a function defined
 * inside the page component would be captured by the action, and React
 * cannot send a captured function to the browser ("Functions cannot be
 * passed directly to Client Components", logged on every render).
 */
export async function admin() {
  const { caller } = await import("@/lib/domain/admin/access");
  const who = await caller();
  return who && who.role === "admin" ? who : null;
}

/**
 * Anybody of the team, admin or helper, or null. For what a helper is there
 * for: telling people about the product (`promote`, `growth`). People,
 * money and organisations stay with the admin.
 */
export async function manager() {
  const { caller } = await import("@/lib/domain/admin/access");
  return caller();
}

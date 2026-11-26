"use client";

import { useState } from "react";

/**
 * The line under the map that names the area under the pointer or the focus.
 *
 * The map itself is server-rendered links; this only listens. On a phone
 * there is no hover, a tap opens the page, and the list under the map names
 * every area — so the line is decoration there and is hidden from a screen
 * reader everywhere: each link already carries its own name.
 */
export function MapCaption({ hint, children }: { hint: string; children: React.ReactNode }) {
  const [name, setName] = useState<string | null>(null);
  const read = (target: EventTarget) => {
    const link = target instanceof Element ? target.closest("a[data-name]") : null;
    setName(link?.getAttribute("data-name") ?? null);
  };
  return (
    <div onPointerOver={(e) => read(e.target)} onPointerLeave={() => setName(null)} onFocus={(e) => read(e.target)} onBlur={() => setName(null)}>
      {children}
      <p aria-hidden="true" className={`mb-0 mt-3 min-h-6 text-center text-sm leading-6 ${name ? "font-semibold text-fg-primary" : "text-fg-muted"}`}>
        {name ?? hint}
      </p>
    </div>
  );
}

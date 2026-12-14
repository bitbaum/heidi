"use client";

import { useRouter } from "next/navigation";

/** The dropdown itself: choosing a dialect opens its page. Options come from the server. */
export function DialectSelect({ label, options, value }: { label: string; options: readonly { id: string; name: string; href: string }[]; value: string }) {
  const router = useRouter();
  return (
    <label className="flex flex-wrap items-center gap-3 text-sm font-medium text-fg-primary">
      <span className="kicker m-0">{label}</span>
      <select
        value={value}
        onChange={(event) => {
          const next = options.find((o) => o.id === event.target.value);
          if (next) router.push(next.href);
        }}
        className="min-h-11 min-w-0 flex-1 rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary sm:flex-none"
        data-dialect-select
      >
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.name}</option>
        ))}
      </select>
    </label>
  );
}

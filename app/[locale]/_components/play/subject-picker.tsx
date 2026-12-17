"use client";

import type { Dictionary } from "@/lib/i18n";
import type { SubjectOption } from "../../play/subjects";

/**
 * What to play: everything, a topic (sport, food … I05), an area (care,
 * hospitals …), or one situation.
 * A native select, grouped: forty situations as chips would be a wall on a
 * phone, and the phone's own picker is the one people already know.
 */
export function SubjectPicker({
  t,
  options,
  value,
  onChange,
  id,
}: {
  t: Dictionary["play"];
  options: readonly SubjectOption[];
  value: string;
  onChange: (key: string) => void;
  id: string;
}) {
  const group = (g: SubjectOption["group"]) => options.filter((o) => o.group === g);
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg-secondary">
        {t.about}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 w-full min-w-0 max-w-md rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary"
      >
        {group("all").map((o) => (
          <option key={o.key} value={o.key}>
            {o.label}
          </option>
        ))}
        {group("topic").length > 0 && (
          <optgroup label={t.topics}>
            {group("topic").map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {group("area").length > 0 && (
          <optgroup label={t.areas}>
            {group("area").map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
        {group("scene").length > 0 && (
          <optgroup label={t.situations}>
            {group("scene").map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </div>
  );
}

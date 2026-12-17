"use client";

import { useRef, useState, useTransition } from "react";
import type { FillWords } from "@/lib/i18n/dictionaries/portal-fill";
import { fillAction } from "./fill-action";

const MAX_TEXT = 12_000;
const MARK = ["ring-2", "ring-link", "ring-offset-1"];

type Shown = { label: string; value: string; quote: string };

/** The visible name of a field: its <label>, or the legend of the radio group it sits in. */
function labelOf(el: Element): string {
  const box = el.closest("label") ?? (el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null);
  const group = el instanceof HTMLInputElement && el.type === "radio" ? el.closest("fieldset")?.querySelector("legend") : null;
  const own = (group ?? box)?.cloneNode(true) as HTMLElement | undefined;
  own?.querySelectorAll("input, select, textarea, span.text-xs, span.block").forEach((n) => n.remove());
  return own?.textContent?.replace(/\s+/g, " ").replace(/[\s?:：]+$/, "").trim() || (el as HTMLInputElement).name;
}

/** The words of one radio option: the first line of its label (a hint under it is left out). */
function optionOf(radio: HTMLInputElement): string {
  const box = radio.closest("label");
  const first = box?.querySelector("span span, span.font-medium");
  return (first ?? box)?.textContent?.replace(/\s+/g, " ").trim() ?? "";
}

/** Sets a value the way typing would, so React-held fields hear it too. */
function put(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function mark(el: HTMLElement) {
  el.classList.add(...MARK);
  // Once the owner types into a field, its value is theirs: the ring goes.
  el.addEventListener("input", (e) => e.isTrusted && el.classList.remove(...MARK));
}

/**
 * «Fill from a document», inside one of the back office's forms. The owner
 * pastes a text; free models propose values; only values whose exact words
 * are in the text arrive (`kits/forms/fill.ts`). Each lands in its field,
 * ringed, with its words listed underneath. Nothing is saved: the form's own
 * save button does that. Without JavaScript the form works as before.
 */
export function FillFromText({ form, words }: { form: "loan" | "cost" | "deadline" | "contact" | "call"; words: FillWords }) {
  const root = useRef<HTMLDetailsElement>(null);
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const [shown, setShown] = useState<Shown[]>([]);

  const run = () => {
    if (!text.trim()) return setNote(words.empty);
    start(async () => {
      const r = await fillAction(form, text);
      const target = root.current?.closest("form");
      if ("error" in r || !target) {
        setShown([]);
        return setNote("error" in r && r.error === "empty" ? words.empty : words.failed);
      }
      const list: Shown[] = [];
      for (const [name, value] of Object.entries(r.values)) {
        const fields = [...target.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(`[name="${CSS.escape(name)}"]`)].filter((el) => el.type !== "hidden");
        const radio = fields.find((el) => el instanceof HTMLInputElement && el.type === "radio" && el.value === value) as HTMLInputElement | undefined;
        if (radio) {
          radio.click();
          mark(radio.closest("label") ?? radio);
          list.push({ label: labelOf(radio), value: optionOf(radio) || value, quote: r.quotes[name] });
          continue;
        }
        const el = fields[0];
        if (!el || (el instanceof HTMLSelectElement && ![...el.options].some((o) => o.value === value))) continue;
        put(el, value);
        mark(el);
        list.push({ label: labelOf(el), value: el instanceof HTMLSelectElement ? (el.selectedOptions[0]?.textContent ?? value) : value, quote: r.quotes[name] });
      }
      setShown(list);
      const parts = [list.length ? words.filled.replace("{n}", String(list.length)) : words.none];
      if (r.dropped) parts.push(words.dropped.replace("{n}", String(r.dropped)));
      setNote(parts.join(" "));
    });
  };

  return (
    <details ref={root} className="rounded-control border border-border-subtle bg-surface-raised p-3">
      <summary className="cursor-pointer text-sm font-medium text-fg-primary">✦ {words.open}</summary>
      <p className="mb-0 mt-2 text-xs text-fg-secondary">{words.lead}</p>
      <label className="mt-3 block text-sm text-fg-secondary">
        {words.paste}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          className="mt-1 block w-full rounded-control border border-border-strong bg-surface-page px-3 py-2 text-base text-fg-primary"
        />
      </label>
      {text.length > MAX_TEXT ? <p className="mb-0 mt-1 text-xs text-fg-secondary">{words.tooLong}</p> : null}
      <div className="mt-2 grid gap-2 sm:grid-cols-[auto_1fr] sm:items-center">
        <button type="button" onClick={run} disabled={pending} className="min-h-11 rounded-control border border-border-strong px-4 text-sm font-medium text-fg-primary disabled:opacity-60">
          {pending ? words.filling : words.fill}
        </button>
        <span className="text-xs text-fg-secondary">{words.cost}</span>
      </div>
      {note ? (
        <p role="status" className="mb-0 mt-3 text-sm text-fg-primary">
          {note}
        </p>
      ) : null}
      {shown.length ? (
        <ul className="mb-0 mt-2 grid list-none gap-2 p-0">
          {shown.map((s) => (
            <li key={s.label} className="min-w-0 text-sm">
              <span className="text-fg-secondary">{s.label}: </span>
              <span className="font-medium text-fg-primary">{s.value}</span>
              <span className="block break-words text-xs text-fg-secondary">“{s.quote}”</span>
            </li>
          ))}
        </ul>
      ) : null}
    </details>
  );
}

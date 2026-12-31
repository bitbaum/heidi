"use client";

import { useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n/locales";
import { SECTOR_PAGE, type OrgLocale } from "@/lib/config/sectors";
import { MAX_FIELD, MAX_MESSAGE } from "@/lib/domain/orgs/request";
import { PILOT_WORDS } from "@/lib/config/pilot-words";
import { TextField } from "../shared/text-field";
import { count } from "@/lib/browser/count";
import { campaignOf } from "@/lib/domain/growth/links";
import { CTA } from "../shared/cta";

type State = "idle" | "sending" | "sent" | "failed";
const words = PILOT_WORDS;

/**
 * «Pilot anfragen» on a sector page (`lib/domain/orgs/request.ts`): a name,
 * the organisation and an address; the rest optional. Typed or spoken, like
 * every field on the site.
 *
 * On the hub no page has chosen the sector, so `choices` adds it as the
 * first field, set to the first choice: the request still names its room,
 * and the owner's inbox still sorts by it.
 */
export function PilotForm({
  sector,
  choices,
  lang,
  locale,
  micT,
  contact,
}: {
  sector: string;
  choices?: readonly { id: string; name: string }[];
  lang: OrgLocale;
  locale: Locale;
  micT: Dictionary["chat"];
  contact: string;
}) {
  const t = SECTOR_PAGE;
  const [state, setState] = useState<State>("idle");
  const [mail, setMail] = useState("none");
  const [chosen, setChosen] = useState(sector);
  const [fields, setFields] = useState({ name: "", organisation: "", role: "", email: "", people: "", message: "" });
  const set = (key: keyof typeof fields) => (value: string) => setFields((f) => ({ ...f, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("sending");
    try {
      const response = await fetch("/api/organisations/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        // Where the visitor came from, if the link said (`growth/links.ts`): counted here, in one place.
        body: JSON.stringify({ sector: chosen, locale, ...fields, campaign: campaignOf(window.location.search) ?? undefined }),
      });
      if (response.ok) setMail(String(((await response.json().catch(() => null)) as { mail?: unknown } | null)?.mail));
      setState(response.ok ? "sent" : "failed");
      if (response.ok) count("go:org:pilot");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <p role="status" className="max-w-measure rounded-control border border-border-strong bg-surface-raised p-5 text-lg text-fg-primary" data-pilot="sent" data-pilot-mail={mail}>
        {mail === "start" ? words[lang].sentStart(fields.email.trim()) : words[lang].sentLater}
      </p>
    );
  }

  const label = "text-sm font-medium text-fg-primary";
  return (
    <form onSubmit={(e) => void submit(e)} className="flex max-w-measure flex-col gap-4" data-pilot="form">
      {choices && (
        <div>
          <label htmlFor="pilot-sector" className={label}>{t.sector[lang]}</label>
          <select
            id="pilot-sector"
            value={chosen}
            onChange={(e) => setChosen(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus:border-fg-primary focus:outline-none"
          >
            {choices.map((choice) => (
              <option key={choice.id} value={choice.id}>{choice.name}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="pilot-name" className={label}>{t.name[lang]}</label>
        <TextField id="pilot-name" multiline={false} required maxLength={MAX_FIELD} value={fields.name} onValueChange={set("name")} micT={micT} locale={locale} className="mt-1" />
      </div>
      <div>
        <label htmlFor="pilot-organisation" className={label}>{t.organisation[lang]}</label>
        <TextField id="pilot-organisation" multiline={false} required maxLength={MAX_FIELD} value={fields.organisation} onValueChange={set("organisation")} micT={micT} locale={locale} className="mt-1" />
      </div>
      <div>
        <label htmlFor="pilot-email" className={label}>{t.email[lang]}</label>
        <input
          id="pilot-email"
          type="email"
          required
          autoComplete="email"
          maxLength={MAX_FIELD}
          value={fields.email}
          onChange={(e) => set("email")(e.target.value)}
          className="mt-1 block min-h-12 w-full rounded-control border border-border-strong bg-surface-page px-3 text-base text-fg-primary focus:border-fg-primary focus:outline-none"
        />
      </div>
      <div>
        <label htmlFor="pilot-people" className={label}>{t.people[lang]}</label>
        <TextField id="pilot-people" multiline={false} maxLength={MAX_FIELD} value={fields.people} onValueChange={set("people")} micT={micT} locale={locale} className="mt-1" />
      </div>
      {/* Four fields in sight, the free text folded: every extra field, and a
          text box most of all, goes with fewer requests sent (HubSpot's
          analysis of 40,000 landing pages, Zarrella). Role is asked in the
          reply, not here. */}
      <details>
        <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm text-link underline underline-offset-4">{t.more[lang]}</summary>
        <label htmlFor="pilot-message" className={`${label} mt-2 block`}>{t.message[lang]}</label>
        <TextField id="pilot-message" maxLength={MAX_MESSAGE} value={fields.message} onValueChange={set("message")} micT={micT} locale={locale} className="mt-1" />
      </details>
      <div>
        <button type="submit" disabled={state === "sending"} className={`${CTA} w-full sm:w-auto disabled:opacity-60`}>
          {state === "sending" ? t.sending[lang] : t.send[lang]}
        </button>
        {state === "failed" && (
          <p role="status" className="mb-0 mt-3 text-sm text-fg-primary">
            {t.failed[lang]} <a href={`mailto:${contact}`} className="text-link underline underline-offset-4">{contact}</a>
          </p>
        )}
      </div>
    </form>
  );
}

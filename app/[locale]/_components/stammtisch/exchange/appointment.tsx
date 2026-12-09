"use client";

import { useState } from "react";
import Link from "next/link";
import { appointmentCard, appointmentInvitation, type AppointmentRole } from "@/lib/variety/guided";
import type { Locale } from "@/lib/i18n/locales";
import { href } from "@/lib/i18n/routes";

type Props = {
  locale: Locale;
  exchangeAvailable?: boolean;
  onInvite?: (text: string) => void;
};

export function AppointmentActivity({ locale, exchangeAvailable, onInvite }: Props) {
  const de = locale === "de";
  const [round, setRound] = useState<0 | 1>(0);
  const [role, setRole] = useState<AppointmentRole>("organiser");
  const action = "inline-flex min-h-11 items-center text-link underline";
  return (
    <details lang={de ? "de" : "en"} className="text-sm">
      <summary className="min-h-11 cursor-pointer py-3 font-medium">{de ? "Einen Termin verschieben" : "Reschedule an appointment"}</summary>
      <p>{de ? "Vereinbart die erste Übungssprache. Eine Person organisiert den Termin, die andere kommt zu Besuch. Jede liest ihre eigene Karte. Einigt euch im Gespräch auf eine neue Zeit." : "Agree on a language for round one. One person organises the appointment and the other visits. Each reads their own card. Talk until you agree on a new time."}</p>
      <div className="my-2 flex flex-wrap gap-3">
        <label>{de ? "Runde" : "Round"}{" "}
          <select className="min-h-11 rounded-control border border-border-strong bg-surface-page" value={round} onChange={(event) => {
            setRound(event.target.value === "1" ? 1 : 0);
            setRole(role === "organiser" ? "visitor" : "organiser");
          }}>
            <option value={0}>1</option><option value={1}>2</option>
          </select>
        </label>
        <label>{de ? "Meine Rolle" : "My role"}{" "}
          <select className="min-h-11 rounded-control border border-border-strong bg-surface-page" value={role} onChange={(event) => setRole(event.target.value === "visitor" ? "visitor" : "organiser")}>
            <option value="organiser">{de ? "Ich organisiere" : "I organise"}</option>
            <option value="visitor">{de ? "Ich komme zu Besuch" : "I visit"}</option>
          </select>
        </label>
      </div>
      <p aria-live="polite">{appointmentCard(round, role, de)}</p>
      <p className="mt-2 text-fg-secondary">{de ? "In Runde 2 tauscht ihr die Rollen. Wechselt auf Wunsch in die Zielsprache der anderen Person. Allein? Sprich eine Antwort und wechsle die Rollenkarte für die nächste Äusserung." : "Swap roles for round two. Switch to your partner’s target language if you wish. On your own? Say your reply aloud and switch role cards for the next turn."}</p>
      {onInvite && <button type="button" className={action} onClick={() => onInvite(appointmentInvitation(round, role, de))}>{de ? "Einladung entwerfen" : "Draft an invitation"}</button>}
      {exchangeAvailable && <Link href={href(locale, "stammtisch/exchange")} className={action}>{de ? "Partner im Sprachaustausch wählen" : "Choose a partner in language exchange"}</Link>}
    </details>
  );
}

# Vereinbarung zur Auftragsbearbeitung (Entwurf)

> **ENTWURF, nicht unterschriftsreif.** Eine Juristin oder ein Jurist in der
> Schweiz prüft diesen Text vor dem ersten Einsatz. Eckige Klammern `[…]`
> füllt die Inhaberin oder der Inhaber von Heidi aus.
>
> **Quellen.** Die Gesetzesstellen sind im Wortlaut gelesen in: Bundesgesetz
> über den Datenschutz (DSG), SR 235.1, «vom 25. September 2020 (Stand am
> 1. September 2023)», statische Fassung auf fedlex:
> <https://www.fedlex.admin.ch/filestore/fedlex.data.admin.ch/eli/cc/2022/491/20230901/de/html/fedlex-data-admin-ch-eli-cc-2022-491-20230901-de-html-3.html>
> (geöffnet am 14. Dezember 2026). Gelesen wurden Art. 9, Art. 16 und
> Art. 24. Server, Unterauftragsbearbeiter und Länder stammen aus
> `lib/config/privacy.ts` (`HOSTING`, `VENDOR_PLACES`, `FLOWS`).

---

**Verantwortliche:** [Organisation], [Adresse] («Organisation»)
**Auftragsbearbeiterin:** [Anbieter von Heidi], [Adresse] («Heidi»)

Diese Vereinbarung gehört zur Pilotvereinbarung vom [Datum] und zu jedem
späteren Vertrag über Heidi.

## 1. Gegenstand (Art. 9 Abs. 1 DSG)

Die Organisation überträgt Heidi die Bearbeitung der unten genannten
Personendaten. Heidi bearbeitet sie nur so, wie die Organisation selbst es
tun dürfte, und nur, um Heidi für die Mitarbeitenden der Organisation zu
betreiben.

## 2. Welche Daten, von wem

| Daten | Wozu |
|---|---|
| Name, wie die Person ihn in ihrem Konto angibt | Anzeige auf der Seite der Organisation, in Teams |
| Datum des Beitritts, Datum des Austritts | Plätze zählen |
| Ob die Prüfung vorher / nachher gemacht wurde, und das Ergebnis | Durchschnitt für die Organisation, erst ab drei Personen |
| Stand pro Situation, nur wenn die Person das Teilen einschaltet | Teamansicht |
| Nachrichten im Team-Chat | der Chat selbst |

Betroffene: Mitarbeitende der Organisation, die über den Beitrittslink
beitreten.

**Keine** besonders schützenswerten Daten. Die Organisation weist die
Mitarbeitenden an, keine Daten von Bewohnerinnen, Bewohnern, Patientinnen
oder Patienten einzugeben.

Was eine Person für sich allein übt (welche Fragen, welche Antworten), sieht
die Organisation nie. Diese Daten bearbeitet Heidi nicht im Auftrag der
Organisation, sondern für die Person selbst, nach der Datenschutzerklärung
von Heidi.

## 3. Datensicherheit (Art. 9 Abs. 2 DSG)

Heidi trifft angemessene technische und organisatorische Massnahmen.
[Von der Inhaberin / dem Inhaber zu ergänzen und zu belegen: Verschlüsselung
der Verbindungen, Zugriff auf die Datenbank, Sicherungen, Protokolle.]
Was Heidi heute nachweisen kann:

- Beitrittslinks und Admin-Links sind zufällig und nicht erratbar; der
  Admin-Link wird nur als Hash gespeichert und gilt einmal.
- Die Seite der Organisation ist nur für ihre Admins sichtbar; für alle
  anderen gibt sie «nicht gefunden» zurück.
- Löscht eine Person ihr Konto, werden ihre Mitgliedschaften gelöscht.

## 4. Unterauftragsbearbeiter (Art. 9 Abs. 3 DSG)

Heidi darf die Bearbeitung nur mit vorgängiger Genehmigung der Organisation
einem Dritten übertragen. Mit dieser Vereinbarung genehmigt die Organisation
die folgenden. Einen neuen kündigt Heidi [30] Tage vorher an; die
Organisation kann widersprechen.

| Wer | Land | Wofür | Grundlage der Bekanntgabe ins Ausland (Art. 16 DSG) |
|---|---|---|---|
| Hetzner (Rechenzentrum Falkenstein) | Deutschland | Server und Datenbank | [prüfen: Angemessenheit nach Anhang 1 DSV] |
| Resend | [Land prüfen] | Konto-E-Mails | [prüfen] |
| Groq LLC | USA | Antworten im Chat, Spracherkennung | [prüfen: Standardklauseln? `privacy.ts` sagt: kein Vertrag abgeschlossen] |
| OpenRouter, Inc. | USA | Antworten im Chat, falls eingeschaltet | [prüfen: `privacy.ts` sagt: kein Vertrag abgeschlossen] |

> **Offener Punkt, vor jeder Unterschrift zu klären.** Laut
> `lib/config/privacy.ts` hat Heidi mit den KI-Anbietern **keinen**
> Auftragsbearbeitungsvertrag abgeschlossen. Für Daten, die Heidi im Auftrag
> einer Organisation bearbeitet, braucht es entweder solche Verträge und eine
> Grundlage nach Art. 16 Abs. 2 DSG, oder die Zusage, dass Daten aus dem
> Auftrag (Team-Chat) nicht an diese Anbieter gehen. Eine Juristin oder ein
> Jurist entscheidet, welcher Weg.

## 5. Verletzungen der Datensicherheit (Art. 24 Abs. 3 DSG)

Heidi meldet der Organisation so rasch als möglich jede Verletzung der
Datensicherheit, an: [E-Mail der Organisation].

## 6. Rechte der Betroffenen

Heidi unterstützt die Organisation bei Auskunft, Berichtigung und Löschung.
Jede Person kann ihr Konto in Heidi selbst löschen.

## 7. Ende

Endet der Vertrag, entfernt Heidi auf Wunsch der Organisation die
Organisation und ihre Mitgliedschaften innert [30] Tagen. [Heute nur von
Hand in der Datenbank: Es gibt noch keinen Knopf dafür.] Die Konten der
Personen selbst bleiben, denn sie gehören den Personen; jede Person kann
ihres löschen.

## 8. Schluss

Schweizer Recht. Gerichtsstand: [Ort].

| Heidi | Organisation |
|---|---|
| Ort, Datum: | Ort, Datum: |
| Unterschrift: | Unterschrift: |

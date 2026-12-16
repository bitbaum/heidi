# Nutzungsbedingungen von Heidi (Entwurf)

> **Entwurf für eine Schweizer Juristin oder einen Juristen. Nicht
> veröffentlicht, nicht geprüft.** Jede Aussage über das Produkt stammt aus
> dem Code oder den Texten der Site; die Quelle steht in der Tabelle am Ende.
> Was der Code nicht festlegt, ist eine Lücke `[…]` und wird nicht erraten.
>
> **Wann es gebraucht wird:** bevor `HEIDI_SALES_ENABLED` eingeschaltet wird.
> Heute verkauft Heidi nichts (`/plans`: «Bald verfügbar»), und die
> Stammtisch-Bedingungen (`lib/config/stammtisch-legal.ts`) gelten nur für den
> Stammtisch. Diese hier gelten für die ganze Site.
>
> **Danach:** als `LegalDoc` (Deutsch verbindlich, Englisch) nach dem Muster von
> `lib/config/stammtisch-legal.ts` unter `/[locale]/terms`, verlinkt im Footer,
> bei der Registrierung und neben jedem Zahlungsknopf.

---

## 1. Wer Heidi betreibt

Heidi (fragheidi.ch) ist ein Projekt von bitbaum. Betreiber und
Vertragspartner: `[Name]`, `[Adresse]`, `[Rechtsform, UID falls vorhanden]`.
Kontakt: die Adresse im Impressum.

## 2. Was Heidi ist

Heidi hilft Erwachsenen, die Deutsch können, das Zürichdeutsch um sie herum zu
verstehen: Chat, Situationen, Übungen, Hörtexte. Die Antworten im Chat und die
Bewertung des Gesprochenen erzeugt ein KI-Modell. Sie können falsch sein. Heidi
ist ein Lernwerkzeug, keine Prüfung und keine Übersetzung mit
Gewähr. `[Ob ein Zertifikat von Heidi irgendetwas bescheinigt, und was.]`

## 3. Konto

Vieles geht ohne Konto. Ein Konto braucht, wer Fortschritt auf mehreren
Geräten, gespeicherte Gespräche, Gruppen oder einen Pass will. Mindestalter für
ein Konto: `[…]` (der Stammtisch verlangt 18). Du kannst dein Konto jederzeit in
den Einstellungen löschen; dabei werden deine Daten gelöscht, wie es die
Datenschutzerklärung beschreibt, und ein laufendes Abo wird zuerst gekündigt.

## 4. Kostenlos

Ohne Pass und ohne Abo gilt eine tägliche Zahl an Fragen (heute 100) und an
Diktaten. Vorgelesen wird mit der Stimme deines Browsers. Die Zahlen stehen auf
`/plans` und können sich ändern.

## 5. Pässe (einmalige Zahlung)

Ein Pass gilt 30 oder 365 Tage ab Zahlung. Er erneuert sich **nicht**
automatisch; wer vor Ablauf wieder zahlt, verlängert ihn ans Ende. Bezahlt wird
in Bitcoin über OrangeCat `[und/oder in Franken über Stripe, sobald
eingeschaltet]`. Heidi verwahrt kein Geld und speichert keine Wallet-Adresse.
Was ein Pass enthält (Fragen pro Tag, Serverstimme, Diktate je 30 Tage), steht
auf `/plans` zum Zeitpunkt des Kaufs.

**Geschenk-Pässe:** Der Code ist ab Zahlung 24 Monate einlösbar. Ein
eingelöster Code wird nicht zurückerstattet. `[Ob und wann ein nicht
eingelöster Code zurückerstattet wird.]`

## 6. Heidi Plus und Heidi Max (Abo)

Monats- und Jahresabos verlängern sich automatisch, bis du kündigst. Kündigen
kannst du jederzeit in den Einstellungen unter «Abo verwalten»; das Abo bleibt
bis zum Ende der bezahlten Zeit aktiv. Preise in Schweizer Franken; belastet
wird genau der angezeigte Betrag. Bezahlt wird über Stripe; Kartendaten
erreichen Heidi nie. `[Rückerstattung bei Kündigung mitten in einer Periode:
der Code erstattet nichts anteilig; ob das so bleiben soll.]` `[Preisänderungen
für laufende Abos: Frist und Form der Ankündigung.]`

## 7. Faire Nutzung

Die kostenlosen KI-Modelle teilen sich alle Lernenden. Deshalb gelten
Obergrenzen pro Person und pro Adresse, auch mit Pass oder Abo. Nicht erlaubt:
Heidi automatisiert abzufragen, Obergrenzen zu umgehen, fremde Stimmen
hochzuladen oder Inhalte zu senden, die andere verletzen. Heidi kann Anfragen
ablehnen und Konten sperren, die das tun.

## 8. Was du sendest

Was du in den Chat schreibst, wird zum Beantworten an einen KI-Anbieter
geschickt; welche das sind und was sie damit tun dürfen, steht in der
Datenschutzerklärung. Heidi ist heute **nicht** geeignet für Personendaten, die
einem Berufsgeheimnis unterliegen. Wenn du eine Aufnahme einer Zeile schickst,
erlaubst du, dass Lernende sie hören, sobald eine Person bei Heidi sie
freigegeben hat; du kannst sie auf derselben Seite zurückziehen.

## 9. Verfügbarkeit und Haftung

Heidi ist im Beta-Betrieb. `[Haftungsbeschränkung nach Schweizer Recht,
soweit zulässig.]` `[Was bei längerem Ausfall mit bezahlter Zeit geschieht.]`

## 10. Änderungen

`[Wie Änderungen angekündigt werden und wann sie gelten.]`

## 11. Recht und Gerichtsstand

Es gilt Schweizer Recht. `[Gerichtsstand; zwingende Rechte von
Konsumentinnen und Konsumenten bleiben vorbehalten.]`

Die deutsche Fassung ist verbindlich.

---

## Quellen der Aussagen oben

| Aussage | Quelle im Code |
|---|---|
| Kein Verkauf heute | live `/plans` (2026-12-16): «Coming soon»; `docs/payments.md` «Switching it on» |
| 100 Fragen am Tag ohne Pass | `lib/config/caps.ts` `CAP_DEFAULTS.freeDaily` |
| Pass 30/365 Tage, keine automatische Erneuerung, Verlängerung ans Ende | `docs/payments.md`, erster Absatz |
| Heidi hält kein Geld, keine Wallet-Adresse | `docs/payments.md`, erster Abschnitt |
| Geschenk 24 Monate einlösbar, eingelöst keine Rückerstattung | `lib/pay/gifts.ts` `GIFT_REDEEM_MONTHS`, Kommentar «UNREDEEMED» |
| Abo verlängert sich bis Kündigung, «Abo verwalten», aktiv bis Periodenende, CHF, genauer Betrag | `lib/i18n/dictionaries/de.ts` `fineRenew`, `fineCancel`, `finePrice` |
| Kontolöschung kündigt das Abo zuerst | `docs/payments.md` «Heidi Plus» |
| Kartendaten erreichen Heidi nicht | `docs/payments.md` «Paying in francs» |
| Obergrenzen auch mit Pass | `docs/payments.md` «Usage caps» |
| Nicht für Berufsgeheimnis | `lib/i18n/dictionaries/en.ts` `vendorsNote` |
| Aufnahmen hörbar erst nach Freigabe, Rückzug auf derselben Seite | `lib/i18n/dictionaries/en.ts` `lineRecordings` |
| Stammtisch ab 18 | `lib/config/stammtisch-legal.ts` `LEARNER_TERMS` |

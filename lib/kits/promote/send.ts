/** The ways to send a text that need no account with us: each opens the sender's own app with the text in it. */
export const SEND_WITH = ["whatsapp", "telegram", "sms", "mail"] as const;
export type SendWith = (typeof SEND_WITH)[number];

export function sendUrl(way: SendWith, text: string, link: string | null, subject = ""): string {
  const t = encodeURIComponent(text);
  if (way === "whatsapp") return `https://wa.me/?text=${t}`;
  if (way === "sms") return `sms:?&body=${t}`;
  if (way === "mail") return `mailto:?subject=${encodeURIComponent(subject)}&body=${t}`;
  // Telegram puts the link first and wants the text without it.
  const rest = link ? text.replace(link, "").replace(/[ :]+$/, "").trim() : text;
  return `https://t.me/share/url?url=${encodeURIComponent(link ?? "")}&text=${encodeURIComponent(rest)}`;
}

/**
 * One invitation to check lines, made in /manage: a link and a message in the
 * recipient's language. Pure, so the owner page and its test build the same.
 *
 * The code (`?via=`) is the owner's own label for where a link went; it is
 * stored beside each answer (`line_reviews.via`), so it must never carry a
 * name. Anything but lowercase letters, digits and hyphens is dropped.
 */
export function viaCode(raw: string): string {
  const code = raw
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return code || "link";
}

export type InvitationInput = {
  site: string;
  /** Course sentences (the default) or Heidi's own wording. */
  kind?: "lines" | "interface";
  locale: string;
  via: string;
  /** A situation domain id, or undefined for every topic. */
  topic?: string;
  /** The recipient language's `nativeReview.invitation`, course name already filled. */
  template: string;
  /** Its `nativeReview.topicLine`. */
  topicLine: string;
  /** The topic's title in the recipient's language. */
  topicName?: string;
};

export function invitation(input: InvitationInput): { url: string; text: string } {
  const lines = input.kind !== "interface";
  const query = new URLSearchParams({ via: viaCode(input.via) });
  if (lines && input.topic) query.set("topic", input.topic);
  const path = lines ? "situations/review" : "review/interface";
  const url = `${input.site.replace(/\/+$/, "")}/${input.locale}/${path}?${query.toString()}`;
  const topic = lines && input.topic && input.topicName ? input.topicLine.replace("{topic}", input.topicName) : "";
  return { url, text: input.template.replace("{topic}", topic).replace("{url}", url) };
}

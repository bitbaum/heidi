/**
 * What one screen hands to the next: the text somebody pasted in the chat or
 * on the front page, for the path that is made from it. In this tab only and
 * read once; it has to outlive a full page load, because choosing a language
 * on the front page is one. On the privacy page (`pathSource`).
 */
const KEY = "heidi.path-source.v1";

export function handOver(text: string): void {
  try {
    window.sessionStorage.setItem(KEY, text.slice(0, 12_000));
  } catch {
    // No storage: the path page opens with an empty box.
  }
}

export function takeHandedOver(): string | null {
  try {
    const text = window.sessionStorage.getItem(KEY);
    window.sessionStorage.removeItem(KEY);
    return text;
  } catch {
    return null;
  }
}

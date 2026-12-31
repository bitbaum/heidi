/**
 * CONTROLS THAT STAND TOGETHER MUST LOOK AS IF THEY BELONG TOGETHER.
 *
 * The owner's words (2026-12-29): «awkward designs and Frankenstein
 * elements», a page whose buttons were each right on their own and thrown
 * together side by side. No source rule finds it: the height of a button is
 * what its text, font and padding come to in one language at one width. So it
 * is measured, on what is drawn, by `responsive.mjs` on every page it opens.
 *
 *   TALL   two drawn controls on one line whose heights differ
 *   WIDE   two drawn controls one below the other, both nearly as wide as
 *          the space they have, that do not end at the same edge (a wrapping
 *          row of three or more is a set of chips and is left alone)
 *   SHAPE  two drawn controls on one line, one with round ends and one with
 *          corners
 *
 * «Drawn» is a control with a border, a fill or a shadow of its own: a link in
 * a sentence is no box and may stand beside one. Only controls of one group
 * are compared: children of the same element, a wrapper around a
 * single control counting as that control.
 *
 * Runs in the page (`page.evaluate(findUnmatched)`), so it uses nothing from
 * outside itself.
 */
export function findUnmatched() {
  const CONTROL = "a[href], button, select, input, textarea, summary, [role=button]";
  const NO_BOX = ["checkbox", "radio", "hidden", "range", "file", "color"];
  const seen = (el) => {
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    // Not what a closed fold holds: it has a box and nobody sees it.
    if (!el.checkVisibility()) return false;
    return box.width > 0 && box.height > 0 && style.visibility !== "hidden" && style.opacity !== "0";
  };
  const clear = (color) => color === "transparent" || /[,/]\s*0\)$/.test(color);
  const drawn = (el) => {
    const s = getComputedStyle(el);
    const bordered = ["Top", "Right", "Bottom", "Left"].every((side) => Number.parseFloat(s[`border${side}Width`]) > 0 && !clear(s[`border${side}Color`]));
    return bordered || !clear(s.backgroundColor) || s.backgroundImage !== "none";
  };
  /** The one control a child of a group stands for, or nothing. */
  const controlOf = (child) => {
    const own = child.matches(CONTROL) ? child : null;
    const inside = own ? [own] : [...child.querySelectorAll(CONTROL)].filter(seen);
    if (inside.length !== 1) return null;
    const el = inside[0];
    // A line of a conversation is as long as what was said.
    if (el.hasAttribute("data-bubble")) return null;
    if (NO_BOX.includes((el.getAttribute("type") ?? "").toLowerCase()) || !seen(el) || !drawn(el)) return null;
    // A wrapper that says more than its control (a card with a button in it) is no control.
    if (!own && (child.innerText ?? "").trim() !== (el.innerText ?? "").trim() && el.tagName !== "SELECT") return null;
    // A card that is one big link is content, not a button: it holds a heading, or several lines.
    if (el.querySelector("h1, h2, h3, h4, p, li, img") || el.tagName === "TEXTAREA") return null;
    return el;
  };
  const name = (el) => (el.innerText || el.getAttribute("aria-label") || el.getAttribute("placeholder") || el.tagName).replace(/\s+/g, " ").trim().slice(0, 28);
  const found = [];
  for (const group of document.querySelectorAll("body *")) {
    if (group.children.length < 2) continue;
    const controls = [...group.children].filter(seen).map(controlOf).filter(Boolean);
    if (controls.length < 2) continue;
    const boxes = controls.map((el) => ({ el, box: el.getBoundingClientRect(), round: Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) }));
    const inner = group.getBoundingClientRect().width;
    // Three or more that wrap are chips to choose from: each as long as its word.
    const chips = boxes.length > 2 && getComputedStyle(group).flexWrap === "wrap";
    for (let i = 1; i < boxes.length; i += 1) {
      const a = boxes[i - 1];
      const b = boxes[i];
      const sameLine = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top) > Math.min(a.box.height, b.box.height) / 2;
      const say = (kind, x, y) => found.push({ kind, text: `«${name(a.el)}» ${x}, «${name(b.el)}» ${y}`, cls: (group.getAttribute("class") ?? "").slice(0, 110) });
      if (sameLine) {
        if (Math.abs(a.box.height - b.box.height) > 2) say("TALL", `${Math.round(a.box.height)}px`, `${Math.round(b.box.height)}px`);
        const pill = (x) => x.round >= x.box.height / 2 - 1;
        // A square with round ends is a circle: an icon beside a button is a shape of its own.
        const circle = (x) => pill(x) && Math.abs(x.box.width - x.box.height) < 3;
        if (pill(a) !== pill(b) && !circle(a) && !circle(b)) say("SHAPE", pill(a) ? "round" : "square", pill(b) ? "round" : "square");
      } else if (!chips && a.box.width > inner * 0.6 && b.box.width > inner * 0.6 && Math.abs(a.box.right - b.box.right) > 2) {
        say("WIDE", `ends at ${Math.round(a.box.right)}`, `ends at ${Math.round(b.box.right)}`);
      }
    }
  }
  return found;
}

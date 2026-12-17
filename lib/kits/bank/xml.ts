/**
 * A SMALL XML READER for machine-written files such as bank statements: elements,
 * attributes, text, CDATA and the five predefined entities plus numeric
 * references. Comments, processing instructions and the doctype are skipped.
 * Namespace prefixes are dropped (`camt:Stmt` reads as `Stmt`), because each
 * bank prefixes differently and the element names are what the standard fixes.
 *
 * It throws on a file that is not well formed, with the position, rather than
 * guessing: a statement read wrongly is worse than one refused.
 */

export type XmlNode = { name: string; attrs: Record<string, string>; children: XmlNode[]; text: string };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-z]+);/g, (whole, e: string) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e] ?? whole;
  });
}

const local = (name: string) => name.slice(name.indexOf(":") + 1);

export function parseXml(src: string): XmlNode {
  const root: XmlNode = { name: "#root", attrs: {}, children: [], text: "" };
  const stack: XmlNode[] = [root];
  let i = 0;
  const fail = (why: string): never => {
    throw new Error(`Not well-formed XML at character ${i}: ${why}`);
  };
  while (i < src.length) {
    const lt = src.indexOf("<", i);
    if (lt === -1) {
      if (src.slice(i).trim()) stack[stack.length - 1].text += decode(src.slice(i));
      break;
    }
    if (lt > i) stack[stack.length - 1].text += decode(src.slice(i, lt));
    i = lt;
    if (src.startsWith("<!--", i)) {
      const end = src.indexOf("-->", i);
      if (end === -1) fail("comment not closed");
      i = end + 3;
    } else if (src.startsWith("<![CDATA[", i)) {
      const end = src.indexOf("]]>", i);
      if (end === -1) fail("CDATA not closed");
      stack[stack.length - 1].text += src.slice(i + 9, end);
      i = end + 3;
    } else if (src.startsWith("<?", i)) {
      const end = src.indexOf("?>", i);
      if (end === -1) fail("processing instruction not closed");
      i = end + 2;
    } else if (src.startsWith("<!", i)) {
      const end = src.indexOf(">", i);
      if (end === -1) fail("declaration not closed");
      i = end + 1;
    } else if (src[i + 1] === "/") {
      const end = src.indexOf(">", i);
      if (end === -1) fail("closing tag not closed");
      const name = local(src.slice(i + 2, end).trim());
      const open = stack.pop();
      if (!open || open === root || open.name !== name) fail(`</${name}> does not close <${open?.name ?? "nothing"}>`);
      i = end + 1;
    } else {
      const m = /^<([A-Za-z_][\w.:-]*)((?:\s+[\w.:-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/.exec(src.slice(i, i + 4096));
      if (!m) fail("tag not understood");
      const attrs: Record<string, string> = {};
      for (const a of m![2].matchAll(/([\w.:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        if (!a[1].startsWith("xmlns")) attrs[local(a[1])] = decode(a[2] ?? a[3] ?? "");
      }
      const node: XmlNode = { name: local(m![1]), attrs, children: [], text: "" };
      stack[stack.length - 1].children.push(node);
      if (!m![3]) stack.push(node);
      i += m![0].length;
    }
  }
  if (stack.length !== 1) throw new Error(`Not well-formed XML: <${stack[stack.length - 1].name}> is never closed`);
  if (root.children.length !== 1) throw new Error("Not well-formed XML: there must be exactly one top element");
  return root.children[0];
}

/** The first descendant along a path of element names, e.g. `at(stmt, "Acct", "Id", "IBAN")`. */
export function at(node: XmlNode | undefined, ...path: string[]): XmlNode | undefined {
  let cur = node;
  for (const name of path) cur = cur?.children.find((c) => c.name === name);
  return cur;
}

/** Every direct child with this name. */
export function all(node: XmlNode | undefined, name: string): XmlNode[] {
  return node ? node.children.filter((c) => c.name === name) : [];
}

/** The trimmed text at a path, or null. */
export function textAt(node: XmlNode | undefined, ...path: string[]): string | null {
  const t = at(node, ...path)?.text.trim();
  return t ? t : null;
}

/**
 * The name of a section: a small label, the name, one line about it.
 *
 * ONE SHAPE, because the same three classes were retyped at every `<h2>` on
 * the site and no two sections left the same room above themselves. The size
 * is `subhead` (globals.css) — clearly under the page's one headline — and
 * the room above it is the section's, not the heading's.
 */
export function SectionHeading({
  title,
  kicker,
  lead,
  id,
  as: Tag = "h2",
}: {
  title: string;
  kicker?: string;
  lead?: string;
  id?: string;
  as?: "h2" | "h3";
}) {
  return (
    <div className="max-w-measure">
      {kicker && <p className="kicker mb-3">{kicker}</p>}
      <Tag id={id} className="subhead">
        {title}
      </Tag>
      {lead && <p className="mb-0 mt-3 text-base leading-relaxed text-fg-secondary sm:text-lg">{lead}</p>}
    </div>
  );
}

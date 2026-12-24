import { CONTACT_EMAIL } from "@/lib/config/site";
import { Shell } from "../_components/shell/page-shell";

/** A link that was withdrawn, has run out or never existed: the reader is not told which, only whom to ask. */
export function ClosedLink() {
  return (
    <Shell>
      <div lang="en" className="max-w-measure py-20" data-investor-link="closed">
        <h1 className="headline m-0 text-title">This link is closed.</h1>
        <p className="mb-0 mt-5 text-lead leading-relaxed text-fg-secondary">
          It has run out or was withdrawn. Write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-link underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>{" "}
          and you will get a new one.
        </p>
      </div>
    </Shell>
  );
}

/**
 * The pictures on /plans and on the home page's «Learn together»: small line
 * drawings made here, in the theme's own ink (`currentColor`) with one soft
 * fill, so they follow light and dark by themselves. Decorative: each sits
 * beside a heading that says what it is, and is hidden from screen readers.
 *
 * Free is the hut at the foot of the path, Plus the path half way up with the
 * sun out, Max the summit with its flag: the same mountain three times, so
 * the three plans read as one way up and not as three products.
 */
export type PlanArtId = "free" | "plus" | "max" | "key" | "organisations" | "pass" | "together";

const SOFT = "var(--color-surface-raised)";

function Frame({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 80"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`block h-auto w-full ${className}`}
    >
      {children}
    </svg>
  );
}

const MOUNTAIN = "M6 72 46 18l14 18 10-12 44 48z";

export function PlanArt({ id, className }: { id: PlanArtId; className?: string }) {
  switch (id) {
    case "free":
      return (
        <Frame className={className}>
          <path d={MOUNTAIN} fill={SOFT} strokeOpacity="0.35" />
          {/* The hut at the foot of the path. */}
          <path d="M22 72V56l12-10 12 10v16z" fill="var(--color-surface-page)" />
          <path d="M18 58 34 44l16 14M31 72V62h6v10" />
          <path d="M6 72h108" />
        </Frame>
      );
    case "plus":
      return (
        <Frame className={className}>
          <circle cx="94" cy="20" r="8" fill={SOFT} />
          <path d="M94 6v3M94 31v3M80 20h3M105 20h3M84 10l2 2M102 28l2 2M104 10l-2 2M86 28l-2 2" />
          <path d={MOUNTAIN} fill={SOFT} />
          {/* The path, half way up. */}
          <path d="M20 72c10-6 4-12 16-16s6-12 16-14" strokeDasharray="1 6" />
          <circle cx="52" cy="42" r="3" fill="currentColor" />
          <path d="M6 72h108" />
        </Frame>
      );
    case "max":
      return (
        <Frame className={className}>
          <path d="M18 14l1.5 3 3 1.5-3 1.5-1.5 3-1.5-3-3-1.5 3-1.5zM98 10l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM82 30l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="currentColor" stroke="none" />
          <path d={MOUNTAIN} fill={SOFT} />
          <path d="M38 29l8 5 6-4 6 6" />
          {/* The flag on the summit. */}
          <path d="M46 18V4M46 4l12 4-12 5" fill="currentColor" />
          <path d="M20 72c10-6 4-12 16-16s6-12 10-26" strokeDasharray="1 6" />
          <path d="M6 72h108" />
        </Frame>
      );
    case "key":
      return (
        <Frame className={className}>
          <circle cx="38" cy="40" r="14" fill={SOFT} />
          <circle cx="38" cy="40" r="4" />
          <path d="M52 40h46M84 40v10M94 40v8" />
        </Frame>
      );
    case "organisations":
      return (
        <Frame className={className}>
          <path d="M24 72V28l28-14v58M52 72V36l44 12v24" fill={SOFT} />
          <path d="M12 72h96M34 34v0M34 46v0M34 58v0M42 34v0M42 46v0M42 58v0M64 50v0M64 60v0M76 54v0M76 62v0M86 58v0" strokeWidth="3" />
        </Frame>
      );
    case "pass":
      return (
        <Frame className={className}>
          <path d="M16 24h88v12a6 6 0 0 0 0 12v12H16V48a6 6 0 0 0 0-12z" fill={SOFT} />
          <path d="M78 24v36" strokeDasharray="2 5" />
          <path d="M30 36h30M30 46h20" />
        </Frame>
      );
    case "together":
      return (
        <Frame className={className}>
          {/* Two people at one table, each with something to say. */}
          <path d="M14 10h34a6 6 0 0 1 6 6v12a6 6 0 0 1-6 6H30l-8 7v-7h-8a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z" fill={SOFT} />
          <path d="M72 18h34a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6h-6v7l-8-7H72a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6z" />
          <path d="M18 20h24M18 26h16M76 28h22" />
          <circle cx="32" cy="54" r="5" />
          <circle cx="88" cy="56" r="5" />
          <path d="M22 76c0-8 4-12 10-12s10 4 10 12M78 76c0-7 4-11 10-11s10 4 10 11" />
          <path d="M46 70h28M60 70v8" />
        </Frame>
      );
  }
}

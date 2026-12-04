import { signIn } from "@/lib/auth";
import type { Dictionary } from "@/lib/i18n";
import { afterSignIn } from "@/lib/domain/preferences/language";

/**
 * The Stammtisch's door for somebody signed out: why an account, and the one
 * button. The same server action the group pages use, with `back` in
 * `redirectTo`, so the round trip lands them at the table they were going to.
 */
export function SignInGate({ dict, back }: { dict: Dictionary; back: string }) {
  return (
    <div className="max-w-measure rounded-control border border-border-strong bg-surface-raised px-4 py-5" data-stammtisch-signin>
      <p className="mb-0 text-base leading-relaxed text-fg-secondary">{dict.stammtisch.signIn}</p>
      <form
        className="mt-4"
        action={async () => {
          "use server";
          await signIn("orangecat", { redirectTo: afterSignIn(back) });
        }}
      >
        <button type="submit" className="inline-flex min-h-11 items-center rounded-control bg-action px-6 font-medium text-on-action hover:opacity-90">
          {dict.auth.signInWith}
        </button>
      </form>
    </div>
  );
}

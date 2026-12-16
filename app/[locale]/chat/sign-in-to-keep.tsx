import Link from "next/link";
import type { Locale } from "@/lib/i18n/locales";
import { signUpToKeep } from "../_components/chat/guest";

/**
 * Keep this conversation: make a free account, and come back here.
 *
 * It used to send everybody to SIGN IN. Somebody chatting without an account
 * almost never has one, so the first screen they met asked for a password
 * they did not have; the sign-up page links to sign-in for the few who do.
 *
 * The way back is the chat with `keep=1`, so the browser conversation is
 * saved on arrival instead of being asked about a second time
 * (`workspace.tsx`). A plain link, so it works with no client JavaScript.
 */
export function SignInToKeep({ locale, label }: { locale: Locale; label: string }) {
  return (
    <Link
      href={signUpToKeep(locale)}
      data-sign-up-to-keep
      className="inline-flex min-h-11 items-center text-sm text-link underline underline-offset-4 hover:text-accent"
    >
      {label}
    </Link>
  );
}

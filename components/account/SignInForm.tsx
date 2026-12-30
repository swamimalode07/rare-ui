"use client";

import { useState, type FormEvent } from "react";
import {
  AccountError,
  sendSignInLink,
  startGoogleSignIn,
} from "@/lib/pro-account";
import { useRestored } from "@/lib/use-restored";
import { INPUT, SOLID, SUBTLE } from "./styles";
import Turnstile, { TURNSTILE_SITE_KEY } from "./Turnstile";

const GoogleLogo = () => (
  <svg viewBox="0 0 24 24" className="size-4.5" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.2 3.5-8.8Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.1-4.1 1.1-3.1 0-5.8-2.1-6.7-5H1.2v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.3 14.2a7.2 7.2 0 0 1 0-4.5V6.6H1.2a12 12 0 0 0 0 10.7l4.1-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.8c1.8 0 3.3.6 4.6 1.8L20 3.1A12 12 0 0 0 1.2 6.6l4.1 3.1c.9-2.8 3.6-4.9 6.7-4.9Z"
    />
  </svg>
);

// the worker's own 429 text says which limit was hit, so it beats a generic line
const messageFor = (error: unknown, fallback: string) =>
  error instanceof AccountError && error.status === 429
    ? error.message || "Too many tries. Wait a minute and try again."
    : fallback;

export default function SignInForm({ failed }: { failed: boolean }) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [pending, setPending] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState<string | null>(
    failed ? "That sign-in didn't work or the link expired. Try again." : null,
  );

  const [captcha, setCaptcha] = useState<string | null>(null);
  const [captchaRound, setCaptchaRound] = useState(0);
  const [captchaFailed, setCaptchaFailed] = useState(false);

  useRestored(() => setPending(null));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (TURNSTILE_SITE_KEY && !captcha) {
      if (captchaFailed) {
        // a blocked or flaky check gets a fresh try instead of a dead end
        setCaptchaFailed(false);
        setCaptchaRound((round) => round + 1);
        setError(
          "Couldn't load the bot check. Try again, or continue with Google.",
        );
      } else {
        setError("Checking you're not a bot. Try again in a second.");
      }
      return;
    }
    setPending("email");
    setError(null);
    try {
      await sendSignInLink(email.trim(), captcha);
      setSentTo(email.trim());
    } catch (cause) {
      setError(messageFor(cause, "Couldn't send the link. Try again."));
    }
    if (TURNSTILE_SITE_KEY) setCaptchaRound((round) => round + 1);
    setPending(null);
  };

  const google = async () => {
    setPending("google");
    setError(null);
    try {
      window.location.assign((await startGoogleSignIn()).url);
    } catch (cause) {
      setError(
        messageFor(cause, "Google sign-in isn't available. Use your email."),
      );
      setPending(null);
    }
  };

  if (sentTo) {
    return (
      <div role="status" className="flex w-full flex-col items-center gap-4">
        <p className="text-balance font-medium">
          We sent a sign-in link to{" "}
          <span className="break-all font-semibold">{sentTo}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          It works once and expires in 10 minutes. Check spam if you don&apos;t
          see it.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="cursor-pointer text-sm font-semibold underline decoration-foreground/25 underline-offset-4"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <button
        type="button"
        disabled={pending !== null}
        onClick={google}
        className={SUBTLE}
      >
        <GoogleLogo />
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-xs font-medium text-muted-foreground">
        <span className="h-px flex-1 bg-foreground/10" />
        or
        <span className="h-px flex-1 bg-foreground/10" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3 text-left">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={INPUT}
        />
        {TURNSTILE_SITE_KEY && (
          <Turnstile
            key={captchaRound}
            siteKey={TURNSTILE_SITE_KEY}
            onToken={setCaptcha}
            onError={() => setCaptchaFailed(true)}
          />
        )}
        <button type="submit" disabled={pending !== null} className={SOLID}>
          {pending === "email" ? "Sending link…" : "Send sign-in link"}
        </button>
        <p
          role="alert"
          className="text-sm font-medium text-red-600 empty:hidden dark:text-red-400"
        >
          {error}
        </p>
      </form>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { magicLinkUrl } from "@/lib/pro-account";
import { useRestored } from "@/lib/use-restored";
import { SOLID } from "./styles";

export default function ConfirmSignIn() {
  const token = useRef("");
  const [missing, setMissing] = useState(false);
  const [pending, setPending] = useState(false);
  useRestored(() => setPending(false));

  useEffect(() => {
    if (token.current) return;
    token.current = window.location.hash.slice(1);
    // keeps the one-time token out of history and analytics
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (missing) {
    return (
      <div role="alert" className="flex flex-col items-center gap-5">
        <p className="font-medium text-muted-foreground">
          This link is incomplete. Ask for a new one.
        </p>
        <Link href="/sign-in" className={SOLID}>
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!token.current) return setMissing(true);
        setPending(true);
        window.location.assign(magicLinkUrl(token.current));
      }}
      className={`${SOLID} w-full`}
    >
      {pending ? "Signing in…" : "Sign in"}
    </button>
  );
}

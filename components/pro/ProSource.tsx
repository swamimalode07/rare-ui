"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import PanelCode from "@/components/Description/PanelCode";
import { SOURCE_LOADING } from "@/components/Description/fetchSource";
import { fetchProSource, type ProSourceResult } from "@/lib/pro";
import { dropProKey, saveProKey, useProKey, useSignedIn } from "@/lib/use-pro-key";
import { cn } from "@/lib/utils";

const SECONDARY =
  "flex h-11 items-center justify-center rounded-xl bg-foreground/[0.06] font-runde text-sm font-semibold transition-colors hover:bg-foreground/10";

export default function ProSource({
  registry,
  active = true,
  className,
}: {
  registry: string;
  active?: boolean;
  className?: string;
}) {
  const inputId = useId();
  const errorId = useId();
  const key = useProKey();
  const signedIn = useSignedIn();
  const canLoad = Boolean(key) || signedIn;
  const [draft, setDraft] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ProSourceResult | null>(null);

  useEffect(() => {
    if (!active || !canLoad) return;
    let cancelled = false;
    fetchProSource(registry, key).then((next) => {
      if (cancelled) return;
      setResult(next);
      if (key && "error" in next && next.rejected) dropProKey(key);
    });
    return () => {
      cancelled = true;
    };
  }, [active, canLoad, key, registry, attempt]);

  if (canLoad && (!result || "code" in result)) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <PanelCode
          code={result ? result.code : SOURCE_LOADING}
          showLineNumbers
          className="min-h-0 flex-1"
        />
        {key && (
          <button
            type="button"
            onClick={() => {
              saveProKey(null);
              setDraft(null);
              setResult(null);
            }}
            className="cursor-pointer self-start py-1 text-xs font-medium text-foreground/50 transition-colors hover:text-foreground"
          >
            Remove key from this browser
          </button>
        )}
      </div>
    );
  }

  const value = draft ?? key ?? "";
  const error = result && "error" in result ? result.error : null;
  const canRetry =
    signedIn && !key && result && "error" in result && !result.rejected;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = value.trim();
        if (!next) return;
        setResult(null);
        saveProKey(next);
        setAttempt((n) => n + 1);
      }}
      className={cn("flex flex-col items-center justify-center", className)}
    >
      <div className="flex w-full max-w-sm flex-col gap-5">
        <div className="flex flex-col items-center gap-2 text-center">
          <Lock aria-hidden className="mb-1 size-5 text-[#FC4C01]" />
          <h2 className="font-runde text-lg font-semibold tracking-tight">
            This code is part of Rare UI Pro
          </h2>
          <p className="text-sm text-foreground/60">
            Sign in, or enter the license key from your purchase email.
          </p>
        </div>

        {canRetry ? (
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setAttempt((n) => n + 1);
            }}
            className={cn(SECONDARY, "cursor-pointer")}
          >
            Try again
          </button>
        ) : (
          // the account page is what links a new purchase to a signed in buyer
          <Link
            href={signedIn ? "/account" : "/sign-in"}
            className={SECONDARY}
          >
            {signedIn ? "Open your account" : "Sign in"}
          </Link>
        )}

        <div className="flex flex-col gap-2">
          <label htmlFor={inputId} className="text-xs font-medium">
            License key
          </label>
          <input
            id={inputId}
            value={value}
            onChange={(event) => setDraft(event.target.value)}
            required
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            className="h-11 w-full rounded-xl bg-muted px-3 font-mono text-base outline-none ring-[#FC4C01] focus-visible:ring-2 sm:text-sm"
          />
          <p
            id={errorId}
            role="alert"
            className="text-xs text-red-600 empty:hidden dark:text-red-400"
          >
            {error}
          </p>
        </div>

        <button
          type="submit"
          className="h-11 cursor-pointer rounded-xl bg-[#FC4C01] font-runde text-sm font-semibold text-white transition-colors hover:bg-[#e64500]"
        >
          Show code
        </button>

        <p className="text-center text-sm text-foreground/60">
          No key yet?{" "}
          <Link
            href="/pricing"
            className="text-foreground underline decoration-foreground/25 underline-offset-4"
          >
            See plans
          </Link>
        </p>
      </div>
    </form>
  );
}

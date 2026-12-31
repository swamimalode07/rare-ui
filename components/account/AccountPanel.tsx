"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CopyButton from "@/components/CopyButton";
import { SUPPORT_EMAIL } from "@/lib/legal";
import {
  AccountError,
  claimKey,
  fetchAccount,
  openBilling,
  rotateKey,
  signOut,
  type ProAccount,
} from "@/lib/pro-account";
import { setSignedIn } from "@/lib/use-signed-in";
import { useRestored } from "@/lib/use-restored";
import { cn } from "@/lib/utils";
import { CARD, INPUT, SOLID, SUBTLE } from "./styles";

const PLAN_NAMES = { monthly: "Monthly", lifetime: "Lifetime" };

const ERROR = "text-sm font-medium text-red-600 empty:hidden dark:text-red-400";

function RotateKey({ onRotated }: { onRotated: (next: ProAccount) => void }) {
  const [step, setStep] = useState<"idle" | "confirm" | "sending">("idle");
  const [error, setError] = useState<string | null>(null);

  const rotate = async () => {
    setStep("sending");
    setError(null);
    try {
      onRotated(await rotateKey());
      setStep("idle");
    } catch (cause) {
      setError(
        cause instanceof AccountError && cause.status !== 500
          ? cause.message
          : "Couldn't make a new key. Try again.",
      );
      setStep("confirm");
    }
  };

  return (
    <div className="flex flex-col gap-2">
      {step === "idle" ? (
        <button
          type="button"
          onClick={() => setStep("confirm")}
          className="cursor-pointer self-start text-sm font-semibold underline decoration-foreground/25 underline-offset-4"
        >
          Make a new key
        </button>
      ) : (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="text-muted-foreground">
            Your current key stops working everywhere.
          </span>
          <button
            type="button"
            disabled={step === "sending"}
            onClick={rotate}
            className="cursor-pointer font-semibold text-red-600 disabled:cursor-default disabled:opacity-60 dark:text-red-400"
          >
            {step === "sending" ? "Making a new key…" : "Replace it"}
          </button>
          <button
            type="button"
            disabled={step === "sending"}
            onClick={() => setStep("idle")}
            className="cursor-pointer font-semibold text-foreground/60 disabled:cursor-default"
          >
            Cancel
          </button>
        </div>
      )}
      <p role="alert" className={ERROR}>
        {error}
      </p>
    </div>
  );
}

function LicenseKey({ value }: { value: string }) {
  const [shown, setShown] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">License key</h3>
      <div className="flex items-center gap-2 rounded-2xl bg-foreground/[0.05] py-2 pl-4 pr-2">
        <code className="min-w-0 flex-1 truncate text-sm">
          {shown ? value : "•".repeat(24)}
        </code>
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          className="h-8 cursor-pointer rounded-lg px-2 text-xs font-semibold text-foreground/60 transition-colors hover:text-foreground"
        >
          {shown ? "Hide" : "Show"}
        </button>
        <CopyButton
          value={value}
          label="Copy license key"
          className="size-8 hover:text-foreground"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Keep it private. Anyone with it can use your license.
      </p>
    </div>
  );
}

function ClaimForm({ onClaimed }: { onClaimed: (next: ProAccount) => void }) {
  const [key, setKey] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (key.includes("@")) {
      setError("That's an email. Enter the license key from your purchase email.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      onClaimed(await claimKey(key));
    } catch (cause) {
      setError(
        cause instanceof AccountError
          ? cause.message
          : "Couldn't connect the key. Try again.",
      );
    }
    setPending(false);
  };

  return (
    <form onSubmit={submit} className={CARD}>
      <div className="flex flex-col gap-1.5">
        <h2 className="font-runde text-lg font-bold tracking-tight">
          Bought with a different email?
        </h2>
        <p className="text-sm text-muted-foreground">
          Connect that purchase with its license key. You&apos;ll find the key in
          the purchase email, or by signing in with the other email.
        </p>
      </div>
      <label htmlFor="claim-key" className="-mb-2 text-sm font-medium">
        License key
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="claim-key"
          required
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={key}
          onChange={(event) => setKey(event.target.value)}
          className={cn(INPUT, "font-mono sm:flex-1")}
        />
        <button type="submit" disabled={pending} className={SUBTLE}>
          {pending ? "Connecting…" : "Connect"}
        </button>
      </div>
      <p role="alert" className={ERROR}>
        {error}
      </p>
    </form>
  );
}

export default function AccountPanel() {
  const router = useRouter();
  const [account, setAccount] = useState<ProAccount | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [action, setAction] = useState<"billing" | "sign-out" | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  useRestored(() => {
    setAction(null);
    setAttempt((n) => n + 1);
  });

  useEffect(() => {
    let cancelled = false;
    fetchAccount().then(
      (next) => {
        if (cancelled) return;
        setSignedIn(true);
        setFailed(false);
        setAccount(next);
      },
      (cause) => {
        if (cancelled) return;
        if (cause instanceof AccountError && cause.status === 401) {
          setSignedIn(false);
          router.replace("/sign-in");
        } else setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [router, attempt]);

  if (failed) {
    return (
      <div role="alert" className={CARD}>
        <p className="font-medium">We couldn&apos;t load your account.</p>
        <button
          type="button"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
          className={cn(SUBTLE, "self-start")}
        >
          Try again
        </button>
      </div>
    );
  }

  if (!account) {
    return (
      <div role="status" className={cn(CARD, "min-h-64")}>
        <p className="text-sm text-muted-foreground">Loading your account…</p>
      </div>
    );
  }

  const billing = async () => {
    setAction("billing");
    setActionError(null);
    try {
      window.location.assign((await openBilling()).url);
    } catch {
      setActionError("Couldn't open billing. Try again.");
      setAction(null);
    }
  };

  const leave = async () => {
    setAction("sign-out");
    setActionError(null);
    try {
      await signOut();
      setSignedIn(false);
      router.replace("/sign-in");
    } catch {
      setActionError("Couldn't sign you out. Try again.");
      setAction(null);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="break-all pb-4 font-medium text-muted-foreground">
        {account.email}
      </p>

      <section className={CARD}>
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-runde text-lg font-bold tracking-tight">
            {account.plan ? `${PLAN_NAMES[account.plan]} plan` : "Rare UI Pro"}
          </h2>
          <span
            className={cn(
              "rounded-full px-3 py-1 font-runde text-xs font-semibold",
              account.active
                ? "bg-[#FC4C01]/10 text-[#FC4C01]"
                : "bg-foreground/[0.06] text-muted-foreground",
            )}
          >
            {account.active ? "Active" : account.plan ? "Ended" : "No plan"}
          </span>
        </div>

        {account.active ? (
          <>
            {account.key ? (
              <>
                <LicenseKey key={account.key} value={account.key} />
                {account.canRotate && <RotateKey onRotated={setAccount} />}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Your key isn&apos;t ready yet. Reload in a minute, or email{" "}
                {SUPPORT_EMAIL}.
              </p>
            )}
            <Link href="/docs/installation" className={cn(SOLID, "self-start")}>
              Set up your project
            </Link>
          </>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {account.plan
                ? "Your key no longer works. Code you already installed is still in your project."
                : "We didn't find a purchase for this email. If you just paid, reload in a minute."}
            </p>
            <Link href="/pricing" className={cn(SOLID, "self-start")}>
              See plans
            </Link>
          </>
        )}
      </section>

      {!account.active && <ClaimForm onClaimed={setAccount} />}

      <div className="flex flex-wrap gap-3 pt-4">
        {account.billing && (
          <button
            type="button"
            disabled={action !== null}
            onClick={billing}
            className={SUBTLE}
          >
            {action === "billing" ? "Opening billing…" : "Manage billing"}
          </button>
        )}
        <button
          type="button"
          disabled={action !== null}
          onClick={leave}
          className={SUBTLE}
        >
          {action === "sign-out" ? "Signing out…" : "Sign out"}
        </button>
      </div>
      <p role="alert" className={ERROR}>
        {actionError}
      </p>
    </div>
  );
}

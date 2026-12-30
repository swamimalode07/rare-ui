"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SOLID } from "@/components/account/styles";
import PanelCode from "@/components/Description/PanelCode";
import { SOURCE_LOADING } from "@/components/Description/fetchSource";
import { fetchProSource, type ProSourceResult } from "@/lib/pro";
import { setSignedIn, useSignedIn } from "@/lib/use-signed-in";
import { cn } from "@/lib/utils";
import { ProIcon } from "./ProBadge";

const BUTTON = cn(SOLID, "w-full");

// stand-in lines behind the lock, so the real source never reaches the page
const DECOY = `"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"div"> & {
  items: Item[];
  onSelect?: (id: string) => void;
};

const spring = { type: "spring", stiffness: 380, damping: 30 };

function Component({ items, onSelect, className, ...props }: Props) {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = React.useState<string | null>(null);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!active) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  return (
    <div ref={ref} className={cn("relative flex", className)} {...props}>
      {items.map((item, i) => (
        <motion.button
          key={item.id}
          layout={!reduceMotion}
          transition={{ ...spring, delay: i * 0.04 }}
          onClick={() => {
            setActive(item.id);
            onSelect?.(item.id);
          }}
        />
      ))}
    </div>
  );
}

export { Component };`;

export default function ProSource({
  registry,
  active = true,
  className,
}: {
  registry: string;
  active?: boolean;
  className?: string;
}) {
  const signedIn = useSignedIn();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<ProSourceResult | null>(null);

  useEffect(() => {
    if (!active || !signedIn) return;
    let cancelled = false;
    fetchProSource(registry).then((next) => {
      if (cancelled) return;
      // the session ended but the hint stayed, so show the sign in button instead of "no plan"
      if ("signedOut" in next && next.signedOut) setSignedIn(false);
      else setResult(next);
    });
    return () => {
      cancelled = true;
    };
  }, [active, signedIn, registry, attempt]);

  if (signedIn && (!result || "code" in result)) {
    return (
      <div className={cn("flex flex-col", className)}>
        <PanelCode
          code={result ? result.code : SOURCE_LOADING}
          showLineNumbers
          className="min-h-0 flex-1"
        />
      </div>
    );
  }

  const failure = signedIn && result && "error" in result ? result : null;

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden",
        className,
      )}
    >
      <div
        aria-hidden
        inert
        className="pointer-events-none absolute inset-0 select-none opacity-60 blur-[6px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      >
        <PanelCode code={DECOY} showLineNumbers className="size-full" />
      </div>
      <div className="relative flex w-full max-w-xs flex-col items-center gap-6 text-center">
        <div className="flex flex-col items-center gap-3">
          <ProIcon className="size-9 text-[#FC4C01]" />
          <h2 className="font-runde text-lg font-semibold tracking-tight">
            Get the code with Pro
          </h2>
          <p role="alert" className="text-sm text-foreground/60 empty:hidden">
            {failure?.error}
          </p>
        </div>

        {failure && !failure.rejected ? (
          <button
            type="button"
            onClick={() => {
              setResult(null);
              setAttempt((n) => n + 1);
            }}
            className={BUTTON}
          >
            Try again
          </button>
        ) : (
          // the account page is what links a new purchase to a signed in buyer
          <Link href={signedIn ? "/account" : "/sign-in"} className={BUTTON}>
            {signedIn ? "Open your account" : "Sign in"}
          </Link>
        )}

        <p className="text-sm text-foreground/60">
          Don&apos;t have Pro yet?{" "}
          <Link
            href="/pricing"
            className="font-medium text-foreground underline decoration-foreground/25 underline-offset-4"
          >
            Get it now
          </Link>
        </p>
      </div>
    </div>
  );
}

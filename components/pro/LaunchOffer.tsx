"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Squircle } from "@squircle-js/react";
import { PRO_API } from "@/lib/pro";
import { cn } from "@/lib/utils";

type Launch = {
  price: number;
  full: number;
  left: number | null;
  next: number | null;
};

type State = { status: "loading" | "failed" } | ({ status: "ready" } & Launch);

let pending: Promise<Launch> | null = null;

class LaunchBusy extends Error {}

function loadLaunch() {
  pending ??= fetch(`${PRO_API}/launch`)
    .then((res) => {
      if (!res.ok)
        throw res.status === 503
          ? new LaunchBusy()
          : new Error(String(res.status));
      return res.json() as Promise<Launch>;
    })
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}

// longer than the worker's 5s pause after a failed dodo read, so the retry gets a fresh answer
const RETRY_MS = 6000;

function useLaunch() {
  const [state, setState] = useState<State>({ status: "loading" });
  useEffect(() => {
    let live = true;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const ready = (launch: Launch) =>
      live && setState({ status: "ready", ...launch });
    // a busy moment on launch day shouldn't drop everyone to the plain full-price link, so ask once more
    loadLaunch().then(ready, (error: unknown) => {
      // an unreachable worker can't take the checkout form either, so go straight to the plain link
      if (!(error instanceof LaunchBusy))
        return live && setState({ status: "failed" });
      retry = setTimeout(
        () =>
          loadLaunch().then(
            ready,
            () => live && setState({ status: "failed" }),
          ),
        RETRY_MS,
      );
    });
    return () => {
      live = false;
      clearTimeout(retry);
    };
  }, []);
  return state;
}

export function LaunchPrice({
  fullPrice,
  monthlyPrice,
  monthlyName,
}: {
  fullPrice: number;
  monthlyPrice: number;
  monthlyName: string;
}) {
  const state = useLaunch();
  const ready = state.status === "ready";
  const price = ready ? state.price : fullPrice;
  const full = ready ? state.full : fullPrice;
  const discounted = ready && state.price < state.full;

  return (
    <>
      <p
        className={cn(
          "flex items-baseline gap-3 font-runde text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums transition-opacity duration-200 ease-out sm:text-6xl",
          state.status === "loading" && "opacity-0",
        )}
      >
        ${price}
        {discounted && (
          <span className="text-2xl font-medium tracking-[-0.02em] text-muted-foreground line-through decoration-2 sm:text-3xl">
            <span className="sr-only">was </span>${full}
          </span>
        )}
      </p>
      <p className="text-sm text-muted-foreground">
        {discounted && state.next !== null ? (
          <>
            <span className="font-medium text-[#FC4C01] tabular-nums">
              Launch price
              {state.left !== null && `, ${state.left} left`}
            </span>
            . Then ${state.next}.
          </>
        ) : (
          `Paid once. Less than ${Math.ceil(price / monthlyPrice)} months of ${monthlyName}.`
        )}
      </p>
    </>
  );
}

const RETURN_MESSAGES: Record<string, string> = {
  busy: "Checkout is busy right now. Try again in a few seconds.",
  retry: "Checkout didn't open. Try again.",
};

const noSubscribe = () => () => {};

// the worker sends a buyer back here with ?checkout=busy or retry instead of showing a raw error
function useCheckoutReturn() {
  const reason = useSyncExternalStore(
    noSubscribe,
    () => new URLSearchParams(window.location.search).get("checkout"),
    () => null,
  );
  return reason ? (RETURN_MESSAGES[reason] ?? RETURN_MESSAGES.retry) : null;
}

function clearCheckoutReturn() {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("checkout")) return;
  url.searchParams.delete("checkout");
  window.history.replaceState(window.history.state, "", url);
}

const BUTTON =
  "flex h-12 w-full cursor-pointer items-center justify-center bg-[#FC4C01] px-6 font-runde text-sm font-semibold text-white transition-colors duration-150 ease-out hover:bg-[#e64500]";

export function LaunchBuy({
  fallbackUrl,
  children,
}: {
  fallbackUrl: string;
  children: React.ReactNode;
}) {
  const state = useLaunch();
  const [sending, setSending] = useState(false);
  const returnMessage = useCheckoutReturn();

  // coming back from checkout restores the page from cache with the button still disabled
  useEffect(() => {
    const reset = () => setSending(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);

  // without the launch info the worker may be down, so the plain full-price link is the safe way to pay
  const alert = (
    <p
      role="alert"
      className="mt-3 text-center text-sm font-medium text-red-600 empty:hidden dark:text-red-400"
    >
      {!sending && returnMessage}
    </p>
  );

  if (state.status === "failed") {
    return (
      <div>
        <Squircle asChild cornerRadius={16} cornerSmoothing={1}>
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noreferrer"
            onClick={clearCheckoutReturn}
            className={BUTTON}
          >
            {children}
          </a>
        </Squircle>
        {alert}
      </div>
    );
  }

  return (
    <form
      method="post"
      action={`${PRO_API}/checkout/lifetime`}
      onSubmit={() => {
        clearCheckoutReturn();
        setSending(true);
      }}
    >
      <Squircle asChild cornerRadius={16} cornerSmoothing={1}>
        <button
          type="submit"
          disabled={sending}
          className={cn(BUTTON, "disabled:cursor-default disabled:opacity-70")}
        >
          {sending ? "Opening checkout…" : children}
        </button>
      </Squircle>
      {alert}
    </form>
  );
}

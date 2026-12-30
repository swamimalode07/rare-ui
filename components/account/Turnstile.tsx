"use client";

import { useEffect, useRef } from "react";

type TurnstileApi = {
  render: (
    element: HTMLElement,
    options: {
      sitekey: string;
      appearance: "interaction-only";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const SCRIPT =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let loading: Promise<TurnstileApi> | null = null;

function loadTurnstile() {
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("turnstile"));
    script.onerror = () => {
      script.remove();
      loading = null;
      reject(new Error("turnstile"));
    };
    document.head.append(script);
  });
  return loading;
}

// a token works once, so the form remounts this with a new key after every send
export default function Turnstile({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string | null) => void;
}) {
  const element = useRef<HTMLDivElement>(null);
  const report = useRef(onToken);

  useEffect(() => {
    report.current = onToken;
  });

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    let id: string | null = null;
    let api: TurnstileApi | null = null;
    let live = true;
    loadTurnstile().then(
      (loaded) => {
        if (!live) return;
        api = loaded;
        id = loaded.render(node, {
          sitekey: siteKey,
          appearance: "interaction-only",
          callback: (token) => report.current(token),
          "expired-callback": () => report.current(null),
          "error-callback": () => report.current(null),
        });
      },
      () => {},
    );
    return () => {
      live = false;
      if (api && id) api.remove(id);
      report.current(null);
    };
  }, [siteKey]);

  return <div ref={element} className="empty:hidden" />;
}

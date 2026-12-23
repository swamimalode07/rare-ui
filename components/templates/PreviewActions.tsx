"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const subscribe = () => () => {};

export default function PreviewActions({
  href,
  pro,
}: {
  href: string;
  pro?: boolean;
}) {
  // the framed preview already sits under the page's own buttons
  const fullScreen = useSyncExternalStore(
    subscribe,
    () => window.self === window.top,
    () => false,
  );
  if (!fullScreen) return null;

  return (
    <nav
      aria-label="Template"
      // the template's own header makes room, so nothing sits under these buttons
      className="fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-50 flex items-center gap-2 sm:right-6 sm:top-6 [&~div_header]:pr-50! sm:[&~div_header]:pr-60!"
    >
      <Link
        href={href}
        aria-label="Back to the template"
        title="Back"
        className="relative flex size-9 items-center justify-center rounded-full border border-black/10 bg-white text-neutral-700 transition-colors duration-150 ease-out before:absolute before:-inset-y-1 before:-left-1 before:right-0 hover:text-black dark:border-white/15 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-4" />
      </Link>
      <Link
        href={pro ? "/pricing" : `${href}#install`}
        className="relative flex h-9 items-center whitespace-nowrap rounded-full bg-[#FC4C01] px-4 text-sm font-medium text-white transition-colors duration-150 ease-out before:absolute before:-inset-y-1 before:inset-x-0 hover:bg-[#e54400]"
      >
        Get<span className="hidden sm:inline">&nbsp;this</span>&nbsp;template
      </Link>
    </nav>
  );
}

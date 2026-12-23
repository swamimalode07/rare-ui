"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Maximize2, Monitor, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = [
  { id: "desktop", label: "Desktop", Icon: Monitor },
  { id: "phone", label: "Phone", Icon: Smartphone },
] as const;

const round =
  "flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 ease-out hover:bg-black/[0.06] hover:text-foreground dark:hover:bg-white/10";

export default function TemplatePreview({
  src,
  name,
}: {
  src: string;
  name: string;
}) {
  const [size, setSize] = useState<(typeof SIZES)[number]["id"]>("desktop");

  return (
    <div>
      <header className="mb-4 flex items-center gap-1">
        <Link
          href="/templates"
          aria-label="Back to all templates"
          title="All templates"
          className={cn(round, "-ml-2.5")}
        >
          <ArrowLeft aria-hidden className="size-5" />
        </Link>
        <h1 className="min-w-0 flex-1 truncate font-runde text-xl font-semibold tracking-tight">
          {name}
        </h1>
        <div
          role="group"
          aria-label="Preview size"
          className="hidden rounded-full bg-black/[0.05] p-1 md:flex dark:bg-white/[0.07]"
        >
          {SIZES.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              aria-label={label}
              aria-pressed={size === id}
              title={label}
              onClick={() => setSize(id)}
              className={cn(
                "flex h-8 w-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 ease-out",
                size === id
                  ? "bg-white text-foreground shadow-sm dark:bg-white/[0.14] dark:shadow-none"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-4" />
            </button>
          ))}
        </div>
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          aria-label="Open full screen"
          title="Open full screen"
          className={cn(round, "-mr-2.5 md:ml-1 md:mr-0")}
        >
          <Maximize2 aria-hidden className="size-4" />
        </a>
      </header>

      <div
        className={cn(
          // the whole preview, message box included, fits under the navbar without scrolling
          "mx-auto h-[calc(100dvh-196px)] max-h-[760px] min-h-[520px] w-full overflow-hidden rounded-[28px] border border-black/[0.08] transition-[max-width] duration-300 ease-out motion-reduce:transition-none dark:border-white/10",
          size === "phone" ? "max-w-[390px]" : "max-w-[1104px]",
        )}
      >
        <iframe
          src={src}
          title={`${name} template preview`}
          className="size-full"
        />
      </div>
    </div>
  );
}

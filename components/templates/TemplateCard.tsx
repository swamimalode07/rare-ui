import Image from "next/image";
import Link from "next/link";
import ProBadge from "@/components/pro/ProBadge";
import type { TemplateItem } from "@/lib/templates";
import { cn } from "@/lib/utils";

const squircle = { cornerShape: "squircle" } as React.CSSProperties;

export default function TemplateCard({ item }: { item: TemplateItem }) {
  return (
    <Link
      href={`/templates/${item.slug}`}
      className="flex w-full flex-col rounded-[32px] border border-black/[0.04] bg-[#F5F5F7] p-2 transition-colors duration-200 ease-out md:w-[calc(50%-10px)] dark:border-transparent dark:border-apple dark:bg-[#121212] dark:hover:bg-muted"
      style={squircle}
    >
      <div
        className="relative aspect-16/10 w-full overflow-hidden rounded-3xl border border-black/[0.06] dark:border-neutral-500/15"
        style={squircle}
      >
        {(["light", "dark"] as const).map((theme) => (
          <Image
            key={theme}
            src={item.image[theme]}
            alt=""
            fill
            unoptimized
            className={cn(
              "object-cover object-top",
              theme === "light" ? "dark:hidden" : "hidden dark:block",
            )}
          />
        ))}
        {item.pro && (
          <ProBadge className="pointer-events-none absolute right-3 top-3" />
        )}
      </div>

      <div className="flex items-center justify-between gap-3 px-3 pb-1 pt-2">
        <h2 className="font-runde text-base font-semibold tracking-tight">
          {item.name}
        </h2>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-5 shrink-0 text-[#FC4C01]"
          aria-hidden="true"
        >
          <path d="M7 17 17 7M8 7h9v9" />
        </svg>
      </div>
    </Link>
  );
}

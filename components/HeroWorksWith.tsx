import Link from "next/link";
import { LOGOS } from "@/components/logos";
import { MCP_CLIENTS } from "@/lib/mcp";

export default function HeroWorksWith() {
  return (
    <Link
      href="/mcp"
      className="absolute inset-x-0 bottom-6 z-10 mx-auto flex w-fit max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-2 px-4 text-xs font-medium text-black/40 sm:bottom-8 sm:gap-x-5 sm:text-sm dark:text-white/40"
    >
      <span className="w-full text-center sm:w-auto">Works with</span>
      {MCP_CLIENTS.map((client) => {
        const Logo = LOGOS[client.logo];
        return (
          <span
            key={client.id}
            className="group flex items-center gap-1.5 transition-colors duration-150 ease-out hover:text-black/80 dark:hover:text-white/80"
          >
            <span
              style={{ "--brand": client.color } as React.CSSProperties}
              className="flex transition-colors duration-150 ease-out group-hover:text-[var(--brand,var(--color-foreground))]"
            >
              <Logo className="size-3.5 sm:size-4" />
            </span>
            <span className="max-[370px]:sr-only">{client.label}</span>
          </span>
        );
      })}
    </Link>
  );
}

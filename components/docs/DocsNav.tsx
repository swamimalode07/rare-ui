"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DOCS } from "@/lib/docs";
import { cn } from "@/lib/utils";

export default function DocsNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Docs"
      className="shrink-0 lg:sticky lg:top-32 lg:w-48 lg:self-start"
    >
      <ul className="flex flex-wrap gap-1 lg:flex-col">
        {DOCS.map(({ href, title }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "block rounded-lg px-3 py-2 text-sm transition-colors duration-150 ease-out",
                pathname === href
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

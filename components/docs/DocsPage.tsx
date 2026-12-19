import type { ReactNode } from "react";
import Link from "next/link";
import { DOCS, docByHref, type DocHref } from "@/lib/docs";

export default function DocsPage({
  href,
  children,
}: {
  href: DocHref;
  children: ReactNode;
}) {
  const { title, description } = docByHref(href);
  const index = DOCS.findIndex((doc) => doc.href === href);
  const previous = DOCS[index - 1];
  const next = DOCS[index + 1];

  return (
    <article>
      <header className="flex flex-col gap-3">
        <h1 className="font-runde text-3xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="font-medium text-muted-foreground">{description}</p>
      </header>

      <div className="mt-10 flex flex-col gap-10 text-[15px] leading-relaxed text-muted-foreground">
        {children}
      </div>

      <nav
        aria-label="Previous and next page"
        className="mt-16 flex justify-between gap-4 border-t border-foreground/10 pt-6 text-sm"
      >
        {previous ? (
          <Link href={previous.href} className="flex flex-col gap-1">
            <span className="text-muted-foreground">Previous</span>
            <span className="font-medium">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={next.href} className="flex flex-col gap-1 text-right">
            <span className="text-muted-foreground">Next</span>
            <span className="font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}

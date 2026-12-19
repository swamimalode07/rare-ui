import type { ReactNode } from "react";
import Link from "next/link";
import { DOCS, docByHref, type DocHref } from "@/lib/docs";

const STEP =
  "flex flex-col gap-1 rounded-2xl bg-card/60 px-5 py-4 transition-colors duration-150 ease-out hover:bg-card dark:bg-muted dark:hover:bg-[#1f1f1f]";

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
        className="mt-16 grid grid-cols-2 gap-3 text-sm"
      >
        {previous ? (
          <Link href={previous.href} className={STEP}>
            <span className="text-muted-foreground">Previous</span>
            <span className="font-medium">{previous.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={next.href} className={`${STEP} text-right`}>
            <span className="text-muted-foreground">Next</span>
            <span className="font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </article>
  );
}

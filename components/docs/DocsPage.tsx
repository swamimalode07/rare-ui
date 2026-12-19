import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PRO_ENABLED } from "@/lib/pro";
import { DOCS, docByHref, type DocHref } from "@/lib/docs";

const STEP =
  "flex h-10 items-center gap-2 rounded-xl bg-card/60 px-3.5 font-medium transition-colors duration-150 ease-out hover:bg-card dark:bg-muted dark:hover:bg-[#1f1f1f]";

export default function DocsPage({
  href,
  children,
}: {
  href: DocHref;
  children: ReactNode;
}) {
  if (!PRO_ENABLED) notFound();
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
        className="mt-16 flex flex-wrap justify-between gap-3 text-sm"
      >
        {previous && (
          <Link
            href={previous.href}
            aria-label={`Previous: ${previous.title}`}
            className={STEP}
          >
            <ArrowLeft aria-hidden className="size-4 text-muted-foreground" />
            {previous.title}
          </Link>
        )}
        {next && (
          <Link
            href={next.href}
            aria-label={`Next: ${next.title}`}
            className={`${STEP} ml-auto`}
          >
            {next.title}
            <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
          </Link>
        )}
      </nav>
    </article>
  );
}

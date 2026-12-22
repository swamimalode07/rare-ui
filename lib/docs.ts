import type { Metadata } from "next";
import { proMetadata } from "@/lib/pro";

export const DOCS = [
  {
    href: "/docs",
    title: "Introduction",
    description: "What Rare UI Pro is and the two ways to use it.",
  },
  {
    href: "/docs/installation",
    title: "Installation",
    description: "Connect your project once, then add components with one command.",
  },
  {
    href: "/docs/copy-code",
    title: "Copy from the site",
    description: "Read and copy the code without the CLI.",
  },
  {
    href: "/docs/license",
    title: "Account and license",
    description: "Find your key, manage billing and see what you can do with Pro.",
  },
  {
    href: "/docs/troubleshooting",
    title: "Troubleshooting",
    description: "Fixes for the messages you might see.",
  },
] as const;

export type DocHref = (typeof DOCS)[number]["href"];

export const docByHref = (href: DocHref) =>
  DOCS.find((doc) => doc.href === href)!;

export function docMetadata(href: DocHref): Metadata {
  const { title, description } = docByHref(href);
  return proMetadata({
    title: href === "/docs" ? "Docs" : `${title} | Docs`,
    description,
    alternates: { canonical: href },
  });
}

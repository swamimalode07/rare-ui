import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import CodeBlock from "@/components/ui/code-block";

export function Section({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className="font-runde text-xl font-bold tracking-tight text-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

export function Code({
  children,
  language = "bash",
}: {
  children: string;
  language?: string;
}) {
  return (
    <CodeBlock
      code={children}
      language={language}
      showFrame={false}
      showLineNumbers={false}
      className="rounded-lg bg-muted p-3"
    />
  );
}

export function Name({ children }: { children: ReactNode }) {
  return (
    <code className="rounded bg-muted px-1.5 py-0.5 text-[0.85em] text-foreground">
      {children}
    </code>
  );
}

export function DocLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className="text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors duration-150 ease-out hover:decoration-foreground"
    />
  );
}

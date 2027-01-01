import Link from "next/link";
import ProCoverflow, { type CoverflowItem } from "@/components/pro/ProCoverflow";
import { proComponents } from "@/lib/pro";
import { templates } from "@/lib/templates";

const FIRST = "/components/pro/image-generation";

export default function ProShowcase() {
  const components: CoverflowItem[] = [...proComponents]
    .sort((a, b) => Number(b.href === FIRST) - Number(a.href === FIRST))
    .map((item) => ({
      key: item.href,
      name: item.name,
      subtitle: item.description ?? "",
      href: item.href,
      video: item.preview,
    }));
  const pages: CoverflowItem[] = templates
    .filter((item) => item.pro)
    .map((item) => ({
      key: `/templates/${item.slug}`,
      name: item.name,
      subtitle: item.description,
      href: `/templates/${item.slug}`,
      image: item.image,
    }));
  if (components.length === 0) return null;

  // a template after every few components keeps the loop varied
  const every = Math.max(1, Math.round(components.length / (pages.length + 1)));
  const items = components.flatMap((item, index) =>
    (index + 1) % every === 0 && pages.length ? [item, pages.shift()!] : [item],
  );
  items.push(...pages);

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pb-24 sm:px-6 md:pb-32">
      <header className="flex flex-col items-center gap-3 text-center">
        <h2 className="max-w-2xl text-balance font-runde text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
          Go further with Rare UI Pro
        </h2>
        <p className="max-w-lg text-balance text-sm font-medium text-muted-foreground sm:text-base">
          {proComponents.length} bigger components and{" "}
          {templates.filter((item) => item.pro).length} full page templates,
          built for real apps. Every one ships with its source code.
        </p>
      </header>

      <div className="mt-12">
        <ProCoverflow items={items} />
      </div>

      <div className="mt-4 flex justify-center">
        <Link
          href="/components"
          className="font-runde text-sm font-semibold text-muted-foreground underline underline-offset-4 transition-colors duration-150 ease-out hover:text-foreground"
        >
          See all pro components &rarr;
        </Link>
      </div>
    </section>
  );
}

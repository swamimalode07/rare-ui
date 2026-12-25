import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import InstallCommand from "@/components/Description/InstallCommand";
import Footer from "@/components/Footer";
import GooeyNavbar from "@/components/GooeyNavbar";
import TemplatePreview from "@/components/templates/TemplatePreview";
import { fetchStarCount } from "@/lib/github";
import { findTemplate, templates } from "@/lib/templates";

type Props = { params: Promise<{ slug: string }> };

const link =
  "text-foreground underline decoration-foreground/25 underline-offset-4 transition-colors hover:decoration-foreground";

export const generateStaticParams = () =>
  templates.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = findTemplate((await params).slug);
  if (!item) return {};
  return {
    title: `${item.name} Template`,
    description: item.description,
    alternates: { canonical: `/templates/${item.slug}` },
  };
}

export default async function TemplatePage({ params }: Props) {
  const item = findTemplate((await params).slug);
  if (!item) notFound();
  const stars = await fetchStarCount();
  const preview = `/templates/${item.slug}/preview`;

  return (
    <>
      <GooeyNavbar stars={stars} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-24 sm:px-6 md:pt-28">
        <TemplatePreview src={preview} name={item.name} />

        <section className="mt-12 grid gap-8 md:mt-16 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="max-w-md text-pretty font-runde text-xl font-semibold leading-snug tracking-tight">
              {item.description}
            </h2>
            <p className="mt-3 max-w-md text-pretty text-[15px] leading-relaxed text-muted-foreground">
              {item.uses.length > 0 && (
                <>
                  Built with{" "}
                  {item.uses.map(({ name, href }, i) => (
                    <span key={href}>
                      {i > 0 && (i === item.uses.length - 1 ? " and " : ", ")}
                      <Link href={href} className={link}>
                        {name}
                      </Link>
                    </span>
                  ))}
                  .{" "}
                </>
              )}
              The code is yours to change.
            </p>
          </div>
          <div id="install" className="min-w-0 scroll-mt-28">
            <InstallCommand item={item} />
            <p className="mt-3 text-pretty text-sm leading-relaxed text-muted-foreground">
              Adds the page at{" "}
              <code className="text-foreground">{item.route}</code>.
              {item.pro && (
                <>
                  {" "}
                  You need Rare UI Pro for this one.{" "}
                  <Link href="/pricing" className={link}>
                    See pricing
                  </Link>
                  , or{" "}
                  <Link href="/docs/installation" className={link}>
                    set up your key
                  </Link>{" "}
                  if you already have it.
                </>
              )}
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

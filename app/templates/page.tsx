import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import GooeyNavbar from "@/components/GooeyNavbar";
import TemplateCard from "@/components/templates/TemplateCard";
import { fetchStarCount } from "@/lib/github";
import { PRO_ENABLED, proMetadata } from "@/lib/pro";
import { templates } from "@/lib/templates";

export const metadata: Metadata = proMetadata({
  title: "Templates",
  description:
    "Full pages built with Rare UI components. Open one, try it live, and add it with the shadcn CLI.",
  alternates: { canonical: "/templates" },
});

export default async function TemplatesPage() {
  if (!PRO_ENABLED) notFound();
  const stars = await fetchStarCount();

  return (
    <>
      <GooeyNavbar stars={stars} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-24 pt-32 sm:px-6 md:pt-40">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="max-w-2xl text-balance font-runde text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Rare UI templates
          </h1>
          <p className="max-w-lg text-balance text-sm font-medium text-muted-foreground sm:text-base">
            Full pages built with Rare UI components. Open one, try it, and make
            it yours.
          </p>
        </header>

        <div className="mt-12 flex flex-wrap justify-center gap-5">
          {templates.map((item) => (
            <TemplateCard key={item.slug} item={item} />
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}

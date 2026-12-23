import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProDemo from "@/components/pro/ProDemo";
import PreviewActions from "@/components/templates/PreviewActions";
import { findTemplate, templates } from "@/lib/templates";

export const metadata: Metadata = {
  title: "Template preview",
  robots: { index: false },
};

export const generateStaticParams = () =>
  templates.map(({ slug }) => ({ slug }));

export default async function TemplatePreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const item = findTemplate((await params).slug);
  if (!item) notFound();

  return (
    <>
      <PreviewActions href={`/templates/${item.slug}`} pro={item.pro} />
      <ProDemo
        registry={item.registry}
        fallback={
          <p className="m-auto p-6 text-center text-sm text-muted-foreground">
            The preview didn&apos;t load. Refresh to try again.
          </p>
        }
      />
    </>
  );
}

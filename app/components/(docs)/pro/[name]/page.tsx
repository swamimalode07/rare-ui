import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PreviewFallback from "@/components/gallery/PreviewFallback";
import PreviewVideo from "@/components/gallery/PreviewVideo";
import ProDemo from "@/components/pro/ProDemo";
import { proComponents } from "@/lib/pro";
import { componentPageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ name: string }> };

export function generateStaticParams() {
  return proComponents.map((item) => ({ name: item.registry }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return componentPageMetadata(`/components/pro/${(await params).name}`);
}

export default async function ProComponentPage({ params }: Props) {
  const { name } = await params;
  const item = proComponents.find((entry) => entry.registry === name);
  if (!item) notFound();

  // the live demo comes from the pro server; the video stays as the fallback
  return (
    <ProDemo
      registry={name}
      fallback={
        <div className="flex h-full items-center justify-center">
          <div
            className="aspect-4/3 max-h-full w-full max-w-3xl overflow-hidden rounded-3xl"
            style={{ cornerShape: "squircle" } as React.CSSProperties}
          >
            {item.preview ? (
              <PreviewVideo
                src={item.preview}
                scale={item.previewScale}
                autoPlay
              />
            ) : (
              <PreviewFallback />
            )}
          </div>
        </div>
      }
    />
  );
}

import { notFound } from "next/navigation";
import DocsNav from "@/components/docs/DocsNav";
import Footer from "@/components/Footer";
import GooeyNavbar from "@/components/GooeyNavbar";
import { fetchStarCount } from "@/lib/github";
import { PRO_ENABLED } from "@/lib/pro";

export default async function DocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!PRO_ENABLED) notFound();
  const stars = await fetchStarCount();

  return (
    <>
      <GooeyNavbar stars={stars} />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-5 pb-24 pt-32 sm:px-6 md:pt-40 lg:flex-row lg:gap-16">
        <DocsNav />
        <main className="min-w-0 max-w-2xl flex-1">{children}</main>
      </div>
      <Footer />
    </>
  );
}

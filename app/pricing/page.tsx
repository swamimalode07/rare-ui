import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import GooeyNavbar from "@/components/GooeyNavbar";
import ProFaq from "@/components/pro/ProFaq";
import ProPricing from "@/components/pro/ProPricing";
import { fetchStarCount } from "@/lib/github";
import { PRO_ENABLED, proMetadata } from "@/lib/pro";

const DESCRIPTION =
  "Get every Rare UI Pro component, monthly or with one lifetime payment.";

export const metadata = proMetadata({
  title: "Pricing",
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
});

export default async function PricingPage() {
  if (!PRO_ENABLED) notFound();
  const stars = await fetchStarCount();

  return (
    <>
      <GooeyNavbar stars={stars} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-24 pt-32 sm:px-6 md:pt-40">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-balance font-runde text-3xl font-bold tracking-tight sm:text-5xl">
            Pay monthly, or pay once.
          </h1>
          <p className="max-w-md text-balance font-medium text-muted-foreground">
            Both plans unlock every Rare UI Pro component and template, with the
            full source code.
          </p>
        </header>

        <ProPricing />

        <ProFaq />
      </main>

      <Footer />
    </>
  );
}

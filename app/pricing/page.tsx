import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import GooeyNavbar from "@/components/GooeyNavbar";
import ProPricing from "@/components/pro/ProPricing";
import { Faq, type FaqItem } from "@/components/ui/faq";
import { fetchStarCount } from "@/lib/github";
import { PRO_ENABLED, proMetadata } from "@/lib/pro";

const DESCRIPTION =
  "Get every Rare UI Pro component, monthly or with one lifetime payment.";

export const metadata = proMetadata({
  title: "Pricing",
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
});

const QUESTIONS: FaqItem[] = [
  {
    id: "free",
    question: "Are the free components staying free?",
    answer: "Yes. Everything that is free today stays free.",
  },
  {
    id: "code",
    question: "How do I get the code?",
    answer:
      "Your license key arrives by email. Use it to install with the shadcn CLI, or sign in to read and copy the code on the site.",
  },
  {
    id: "cancel",
    question: "What happens when I cancel Monthly?",
    answer:
      "Your key works until the end of the month you paid for. Code you already installed stays in your project.",
  },
  {
    id: "client",
    question: "Can I use Pro in client and commercial work?",
    answer:
      "Yes, in any number of projects. Each license covers one person. You can't resell, share or republish the source code or your license key.",
  },
  {
    id: "refund",
    question: "Can I get a refund?",
    answer:
      "You get the source code straight away, so sales are final. If Pro is faulty or not as described, email us within 7 days of buying Lifetime, or of your first Monthly payment, and we'll fix it or refund you.",
  },
];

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
            Both plans unlock every Rare UI Pro component, with the full source
            code.
          </p>
        </header>

        <ProPricing />

        <section className="mx-auto mt-24 flex max-w-xl flex-col gap-8 md:mt-28">
          <h2 className="text-center font-runde text-2xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
          <Faq
            items={QUESTIONS}
            defaultValue="code"
            accent="#FC4C01"
          />
        </section>
      </main>

      <Footer />
    </>
  );
}

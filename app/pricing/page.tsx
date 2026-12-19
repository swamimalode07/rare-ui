import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Footer from "@/components/Footer";
import ComponentCard from "@/components/gallery/ComponentCard";
import GooeyNavbar from "@/components/GooeyNavbar";
import ProPricing from "@/components/pro/ProPricing";
import { fetchStarCount } from "@/lib/github";
import { PRO_ENABLED, proComponents } from "@/lib/pro";

const DESCRIPTION =
  "Get every Rare UI Pro component, monthly or with one lifetime payment.";

export const metadata: Metadata = {
  title: "Pricing",
  description: DESCRIPTION,
  alternates: { canonical: "/pricing" },
};

const QUESTIONS = [
  {
    question: "Are the free components staying free?",
    answer: "Yes. Everything that is free today stays free.",
  },
  {
    question: "How do I get the code?",
    answer:
      "Your license key arrives by email. Use it to install with the shadcn CLI, or sign in to read and copy the code on the site.",
  },
  {
    question: "What happens when I cancel Monthly?",
    answer:
      "Your key works until the end of the month you paid for. Code you already installed stays in your project.",
  },
  {
    question: "Can I use Pro in client and commercial work?",
    answer:
      "Yes, in any number of projects. Each license covers one person. You can't resell, share or republish the source code or your license key.",
  },
  {
    question: "Can I get a refund?",
    answer:
      "You get the source code straight away, so sales are final. If Pro is faulty or not as described, email us within 14 days of your first payment and we'll fix it or refund you.",
  },
];

export default async function PricingPage() {
  if (!PRO_ENABLED) notFound();
  const stars = await fetchStarCount();

  return (
    <>
      <GooeyNavbar stars={stars} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 pb-24 pt-32 sm:px-6 md:pt-40">
        <header className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-balance font-runde text-3xl font-bold tracking-tight sm:text-4xl">
            Rare UI Pro
          </h1>
          <p className="max-w-lg text-balance font-medium text-muted-foreground">
            {DESCRIPTION}
          </p>
        </header>

        <ProPricing />

        <section className="mt-20">
          <h2 className="font-runde text-2xl font-bold tracking-tight">
            What you get
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {proComponents.map((item) => (
              <ComponentCard key={item.href} item={item} />
            ))}
          </div>
        </section>

        <section className="mt-20">
          <h2 className="font-runde text-2xl font-bold tracking-tight">
            Questions
          </h2>
          <dl className="mt-8 grid gap-x-12 gap-y-8 sm:grid-cols-2">
            {QUESTIONS.map(({ question, answer }) => (
              <div key={question} className="flex flex-col gap-2">
                <dt className="font-runde font-semibold tracking-tight">
                  {question}
                </dt>
                <dd className="text-sm leading-relaxed text-muted-foreground">
                  {answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <Footer />
    </>
  );
}

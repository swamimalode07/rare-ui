import Image from "next/image";
import { Faq, type FaqItem } from "@/components/ui/faq";
import { SUPPORT_EMAIL } from "@/lib/legal";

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
    id: "upgrade",
    question: "Can I switch from Monthly to Lifetime?",
    answer:
      `Yes, anytime. Email ${SUPPORT_EMAIL} and we'll take your latest Monthly payment off the Lifetime price, then cancel your subscription for you.`,
  },
  {
    id: "team",
    question: "Can my team share one license?",
    answer:
      `Each license covers one person, so get one for each developer. Buying for a bigger team? Email ${SUPPORT_EMAIL} for a team price.`,
  },
  {
    id: "ai",
    question: "Does it work with AI coding tools?",
    answer:
      "Yes. Pro is a shadcn registry, so Claude Code, Cursor, Codex and VS Code can install it through the shadcn MCP server once your license key is set. See the MCP page for the setup.",
  },
  {
    id: "refund",
    question: "Can I get a refund?",
    answer:
      "You get the source code straight away, so sales are final. If Pro is faulty or not as described, email us within 7 days of buying Lifetime, or of your first Monthly payment, and we'll fix it or refund you.",
  },
];

export default function ProFaq({
  heading: Heading = "h2",
}: {
  heading?: "h2" | "h3";
}) {
  return (
    <section className="mx-auto mt-24 flex w-full max-w-3xl flex-col gap-8 md:mt-32">
      <Heading className="text-balance text-center font-runde text-3xl font-bold tracking-tight sm:text-4xl">
        Frequently asked questions
      </Heading>
      <Faq
        items={QUESTIONS}
        defaultValue="code"
        accent="#FC4C01"
        className="max-w-none"
        avatar={
          <span className="flex size-full items-center justify-center bg-white">
            <Image src="/logos/Rareui.svg" alt="" width={20} height={20} />
          </span>
        }
      />
    </section>
  );
}

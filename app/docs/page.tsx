import DocsPage from "@/components/docs/DocsPage";
import { DocLink, Section } from "@/components/docs/prose";
import { docMetadata } from "@/lib/docs";

export const metadata = docMetadata("/docs");

export default function IntroductionPage() {
  return (
    <DocsPage href="/docs">
      <p>
        Rare UI Pro is a set of extra components for people with a paid plan.
        Each one is code you add to your own project and can edit. The free
        components stay free and need no key.
      </p>

      <Section title="Two ways to use it">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>
            <DocLink href="/docs/installation">Install with the CLI</DocLink>.
            Best if you plan to use more than one component.
          </li>
          <li>
            <DocLink href="/docs/copy-code">Copy from the site</DocLink>. No
            setup, just sign in.
          </li>
        </ul>
      </Section>

      <Section title="What you need">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>A React project with Tailwind CSS and shadcn</li>
          <li>
            A Rare UI Pro plan. <DocLink href="/pricing">See pricing</DocLink>
          </li>
        </ul>
      </Section>
    </DocsPage>
  );
}

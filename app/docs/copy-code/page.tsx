import DocsPage from "@/components/docs/DocsPage";
import { DocLink, Section } from "@/components/docs/prose";
import { docMetadata } from "@/lib/docs";

export const metadata = docMetadata("/docs/copy-code");

export default function CopyCodePage() {
  return (
    <DocsPage href="/docs/copy-code">
      <Section title="Open the code">
        <ol className="flex list-decimal flex-col gap-2 pl-5">
          <li>
            <DocLink href="/sign-in">Sign in</DocLink> with the email you
            bought Pro with.
          </li>
          <li>
            Open a pro component from the{" "}
            <DocLink href="/components#pro">gallery</DocLink>.
          </li>
          <li>
            Click the code icon in the top-right corner. On a phone, scroll
            down to the code.
          </li>
          <li>Copy it into a new file in your project.</li>
        </ol>
      </Section>

      <Section title="Without signing in">
        <p>
          Paste your license key into the code panel instead. The key is saved
          in that browser until you remove it, so don&apos;t do this on a shared
          computer.
        </p>
      </Section>
    </DocsPage>
  );
}

import DocsPage from "@/components/docs/DocsPage";
import { Code, DocLink, Name, Section } from "@/components/docs/prose";
import { docMetadata } from "@/lib/docs";
import { PRO_REGISTRY, PRO_REGISTRY_CONFIG } from "@/lib/pro";

export const metadata = docMetadata("/docs/installation");

export default function InstallationPage() {
  return (
    <DocsPage href="/docs/installation">
      <Section title="1. Set up shadcn">
        <p>
          Skip this if your project already has a <Name>components.json</Name>.
          If not, run this in the project folder:
        </p>
        <Code>npx shadcn@latest init</Code>
      </Section>

      <Section title="2. Save your license key">
        <p>
          Copy your key from{" "}
          <DocLink href="/account">your account</DocLink> or your purchase
          email, then add it to <Name>.env.local</Name>. Make sure git ignores
          that file, so your key is never pushed.
        </p>
        <Code>RAREUI_PRO_KEY=your-key</Code>
      </Section>

      <Section title="3. Add the registry">
        <p>
          Add this to <Name>components.json</Name>. If you already have a{" "}
          <Name>registries</Name> section, add only the{" "}
          <Name>{PRO_REGISTRY}</Name> part to it. Keep{" "}
          <Name>{"{name}"}</Name> and <Name>{"${RAREUI_PRO_KEY}"}</Name> as
          written.
        </p>
        <Code language="json">{PRO_REGISTRY_CONFIG}</Code>
      </Section>

      <Section title="4. Add a component">
        <p>
          Open any pro component in the{" "}
          <DocLink href="/components#pro">gallery</DocLink> and copy its
          command. It looks like this:
        </p>
        <Code>{`npx shadcn@latest add ${PRO_REGISTRY}/component-name`}</Code>
        <p>
          The file lands in <Name>components/ui</Name>. Something not working?
          See <DocLink href="/docs/troubleshooting">troubleshooting</DocLink>.
        </p>
      </Section>
    </DocsPage>
  );
}

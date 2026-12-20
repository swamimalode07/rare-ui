import DocsPage from "@/components/docs/DocsPage";
import { DocLink, Name, Section } from "@/components/docs/prose";
import { docMetadata } from "@/lib/docs";
import { SUPPORT_EMAIL } from "@/lib/legal";

export const metadata = docMetadata("/docs/troubleshooting");

export default function TroubleshootingPage() {
  return (
    <DocsPage href="/docs/troubleshooting">
      <Section title="Missing or unknown key">
        <p>
          Check that <Name>RAREUI_PRO_KEY</Name> is in{" "}
          <Name>.env.local</Name> with no extra spaces, and that you run the
          command from the project folder.
        </p>
      </Section>

      <Section title="Key is no longer active">
        <p>
          The plan ended, a payment failed or the purchase was refunded. Open{" "}
          <DocLink href="/account">your account</DocLink> and choose Manage
          billing.
        </p>
      </Section>

      <Section title="Too many requests">
        <p>Wait a minute, then run the command again.</p>
      </Section>

      <Section title="Used on too many networks">
        <p>
          Each license covers one person, so a key stops working on new networks
          after 20 in a day. It works again the next day.
        </p>
      </Section>

      <Section title="No pro component with that name">
        <p>Copy the command from the component&apos;s page.</p>
      </Section>

      <Section title="The sign-in link doesn't work">
        <p>
          Each link works once and expires in 10 minutes.{" "}
          <DocLink href="/sign-in">Ask for a new one</DocLink>.
        </p>
      </Section>

      <Section title="Still stuck?">
        <p>
          Email{" "}
          <DocLink href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</DocLink>{" "}
          with the message you see. Never send your license key.
        </p>
      </Section>
    </DocsPage>
  );
}

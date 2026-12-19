import DocsPage from "@/components/docs/DocsPage";
import { DocLink, Section } from "@/components/docs/prose";
import { docMetadata } from "@/lib/docs";
import { PRO_LICENSE } from "@/lib/pro";

export const metadata = docMetadata("/docs/license");

export default function LicensePage() {
  return (
    <DocsPage href="/docs/license">
      <Section title="Find your key">
        <p>
          It arrives by email after you pay. You can also{" "}
          <DocLink href="/sign-in">sign in</DocLink> with the same email and
          copy it from your account.
        </p>
      </Section>

      <Section title="Bought with a different email?">
        <p>
          Sign in with the email you want to use, then enter your license key
          under &quot;Bought with a different email?&quot; in your account.
          Billing still opens only for the email that paid.
        </p>
      </Section>

      <Section title="Billing and cancelling">
        <p>
          Open <DocLink href="/account">your account</DocLink> and choose
          Manage billing. If you cancel Monthly, your key works until the end
          of the month you paid for. Code you already installed stays in your
          project.
        </p>
      </Section>

      <Section title="What you can do with Pro">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          {PRO_LICENSE.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>
    </DocsPage>
  );
}

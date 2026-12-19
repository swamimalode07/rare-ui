import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GooeyNavbar from "@/components/GooeyNavbar";
import SignInForm from "@/components/account/SignInForm";
import { PRO_ENABLED } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to Rare UI to get your Pro license key.",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  if (!PRO_ENABLED) notFound();
  const { error } = await searchParams;

  return (
    <>
      <GooeyNavbar />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center gap-8 px-5 pb-24 pt-32 text-center md:pt-44">
        <header className="flex flex-col gap-3">
          <h1 className="font-runde text-3xl font-bold tracking-tight">
            Sign in to Rare UI
          </h1>
          <p className="text-balance font-medium text-muted-foreground">
            Use the email you bought Pro with. No password needed.
          </p>
        </header>

        <SignInForm failed={Boolean(error)} />

        <p className="text-sm text-muted-foreground">
          No plan yet?{" "}
          <Link
            href="/pricing"
            className="text-foreground underline decoration-foreground/25 underline-offset-4"
          >
            See pricing
          </Link>
        </p>
      </main>
    </>
  );
}

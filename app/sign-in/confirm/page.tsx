import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GooeyNavbar from "@/components/GooeyNavbar";
import ConfirmSignIn from "@/components/account/ConfirmSignIn";
import { PRO_ENABLED } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Finish signing in",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ConfirmSignInPage() {
  if (!PRO_ENABLED) notFound();

  return (
    <>
      <GooeyNavbar />
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center gap-8 px-5 pb-24 pt-32 text-center md:pt-44">
        <header className="flex flex-col gap-3">
          <h1 className="font-runde text-3xl font-bold tracking-tight">
            Finish signing in
          </h1>
          <p className="text-balance font-medium text-muted-foreground">
            Press the button to open your Rare UI account.
          </p>
        </header>
        <ConfirmSignIn />
      </main>
    </>
  );
}

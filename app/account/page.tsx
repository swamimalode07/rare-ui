import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GooeyNavbar from "@/components/GooeyNavbar";
import AccountPanel from "@/components/account/AccountPanel";
import { PRO_ENABLED } from "@/lib/pro";

export const metadata: Metadata = {
  title: "Account",
  description: "Your Rare UI plan, license key and billing.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  if (!PRO_ENABLED) notFound();

  return (
    <>
      <GooeyNavbar />
      <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-24 pt-32 sm:px-6 md:pt-40">
        <h1 className="pb-1 font-runde text-3xl font-bold tracking-tight sm:text-4xl">
          Account
        </h1>
        <AccountPanel />
      </main>
    </>
  );
}

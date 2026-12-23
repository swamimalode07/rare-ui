"use client";

import WaitlistEnvelope from "@/components/ui/waitlist-envelope";

const BRAND = "Acme";
const EMAIL = "hello@example.com";

const STRIPES =
  "repeating-linear-gradient(-55deg, #d8412f 0 14px, transparent 14px 28px, #2f5fa8 28px 42px, transparent 42px 56px)";

async function join(email: string) {
  // save the email to your own list here, and throw if it fails
  void email;
  await new Promise((resolve) => setTimeout(resolve, 900));
}

export default function WaitlistPage() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-[#f6f3ec] text-[#1d1b18] dark:bg-[#131211] dark:text-[#f2eee6]">
      <div
        aria-hidden
        className="h-2 shrink-0 opacity-90"
        style={{ backgroundImage: STRIPES }}
      />

      <header className="flex items-center justify-between px-6 py-6 text-sm font-medium sm:px-10">
        <span className="text-base font-semibold tracking-tight">{BRAND}</span>
        <a
          href={`mailto:${EMAIL}`}
          className="underline decoration-current/25 underline-offset-4 transition-colors hover:decoration-current"
        >
          Say hello
        </a>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 py-6 text-center">
        <h1 className="max-w-xl text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
          Something good is in the post.
        </h1>
        <p className="mt-5 max-w-sm text-balance text-base leading-relaxed text-current/65">
          We are putting the last stamps on it. Leave your email and we will
          write when it is ready.
        </p>
        <WaitlistEnvelope
          onSubmit={join}
          buttonLabel="Write to me"
          successTitle="You are on the list."
          successDescription="Keep an eye on your inbox."
          className="mt-6"
        />
      </main>

      <footer className="px-6 py-6 text-center text-xs text-current/60 sm:px-10">
        One email when we open. Nothing else.
      </footer>
    </div>
  );
}

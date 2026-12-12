"use client";

import WaitlistEnvelope from "@/components/ui/waitlist-envelope";

export default function WaitlistEnvelopePage() {
  return (
    <div className="relative flex h-full items-center justify-center px-6">
      <WaitlistEnvelope
        onSubmit={() => new Promise((resolve) => setTimeout(resolve, 900))}
      />
    </div>
  );
}

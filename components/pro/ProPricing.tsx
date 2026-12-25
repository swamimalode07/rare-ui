import type { CSSProperties } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import SponsorCta from "@/components/sponsors/SponsorCta";
import { MERCHANT_NAME } from "@/lib/legal";
import { PRO_PLANS, type ProPlan } from "@/lib/pro";
import { cn } from "@/lib/utils";
import { LaunchBuy, LaunchPrice } from "./LaunchOffer";
import Petals from "./Petals";

const SQUIRCLE = { cornerShape: "squircle" } as CSSProperties;

const [monthly, lifetime] = PRO_PLANS;

function PlanCard({
  plan,
  note,
  featured,
  heading: Heading,
}: {
  plan: ProPlan;
  note?: string;
  featured?: boolean;
  heading: "h2" | "h3";
}) {
  return (
    <div
      className={cn(
        "group relative isolate flex flex-col gap-10 overflow-hidden rounded-[44px] p-8 sm:p-9",
        featured ? "bg-card dark:bg-muted" : "bg-card/50 dark:bg-muted/50",
      )}
      style={SQUIRCLE}
    >
      {featured && (
        <Petals className="absolute -right-24 -top-28 -z-10 w-64 text-black/[0.035] dark:text-white/[0.04]" />
      )}

      <div className="flex flex-col gap-4">
        <Heading className="font-runde font-semibold tracking-tight">
          {plan.name}
        </Heading>
        {plan.id === "lifetime" ? (
          <LaunchPrice
            fullPrice={plan.price}
            monthlyPrice={monthly.price}
            monthlyName={monthly.name}
          />
        ) : (
          <>
            <p className="font-runde text-5xl font-semibold leading-none tracking-[-0.04em] sm:text-6xl">
              ${plan.price}
            </p>
            <p className="text-sm text-muted-foreground">{note}</p>
          </>
        )}
      </div>

      <ul className="flex flex-1 flex-col gap-3 text-sm text-foreground/80">
        {plan.perks.map((perk) => (
          <li key={perk} className="flex items-center gap-2.5">
            <Check
              aria-hidden
              className="size-3.5 shrink-0 text-muted-foreground"
            />
            {perk}
          </li>
        ))}
      </ul>

      {plan.id === "lifetime" && plan.checkoutUrl ? (
        <LaunchBuy fallbackUrl={plan.checkoutUrl}>Get {plan.name}</LaunchBuy>
      ) : (
        plan.checkoutUrl && (
        <SponsorCta
          href={plan.checkoutUrl}
          variant={featured ? "solid" : "subtle"}
          className="w-full"
        >
          Get {plan.name}
        </SponsorCta>
        )
      )}
    </div>
  );
}

export default function ProPricing({
  heading = "h2",
}: {
  heading?: "h2" | "h3";
}) {
  return (
    <section className="mt-12 flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <PlanCard
          plan={lifetime}
          featured
          heading={heading}
        />
        <PlanCard
          plan={monthly}
          note="Every month, until you cancel."
          heading={heading}
        />
      </div>

      <p className="text-balance text-center text-xs leading-relaxed text-muted-foreground">
        Prices in USD. Tax may be added at checkout. Payments by {MERCHANT_NAME}
        , our merchant of record. By buying, you accept our{" "}
        <Link
          href="/terms"
          className="text-foreground underline decoration-foreground/25 underline-offset-4"
        >
          terms
        </Link>
        .
      </p>

      <p className="text-center text-sm text-muted-foreground">
        Already bought Pro?{" "}
        <Link
          href="/account"
          className="text-foreground underline decoration-foreground/25 underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </section>
  );
}

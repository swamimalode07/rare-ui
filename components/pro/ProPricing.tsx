import Link from "next/link";
import { Check } from "lucide-react";
import SponsorCta from "@/components/sponsors/SponsorCta";
import { MERCHANT_NAME } from "@/lib/legal";
import { PRO_PLANS } from "@/lib/pro";
import { cn } from "@/lib/utils";

export default function ProPricing() {
  return (
    <section className="mt-12 flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PRO_PLANS.map((plan) => (
          <div
            key={plan.id}
            className={cn(
              "flex flex-col gap-6 rounded-[44px] bg-card/60 p-7 dark:bg-muted/60",
              plan.featured && "ring-1 ring-[#FC4C01] dark:bg-muted",
            )}
            style={{ cornerShape: "squircle" } as React.CSSProperties}
          >
            <div className="flex flex-col gap-1.5">
              <h2 className="font-runde text-lg font-bold tracking-tight">
                {plan.name}
              </h2>
              <p className="font-runde text-4xl font-bold tracking-tight">
                ${plan.price}
                <span className="ml-1.5 text-base font-medium text-muted-foreground">
                  {plan.period}
                </span>
              </p>
            </div>

            <ul className="flex flex-1 flex-col gap-2.5 text-sm text-foreground/80">
              {plan.perks.map((perk) => (
                <li key={perk} className="flex items-start gap-2.5">
                  <Check
                    aria-hidden
                    className="mt-0.5 size-3.5 shrink-0 text-[#FC4C01]"
                  />
                  {perk}
                </li>
              ))}
            </ul>

            {plan.checkoutUrl && (
              <SponsorCta
                href={plan.checkoutUrl}
                variant={plan.featured ? "solid" : "subtle"}
                className="w-full"
              >
                Get {plan.name}
              </SponsorCta>
            )}
          </div>
        ))}
      </div>

      <p className="text-balance text-center text-sm text-muted-foreground">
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
    </section>
  );
}

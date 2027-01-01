import type { Metadata } from "next";
import Link from "next/link";
import GooeyNavbar from "@/components/GooeyNavbar";
import { fetchStarCount } from "@/lib/github";
import HeroCta from "@/components/HeroCta";
import HeroIntro from "@/components/HeroIntro";
import BackedBy from "@/components/BackedBy";
import LovedBy from "@/components/LovedBy";
import ComponentsShowcase from "@/components/ComponentsShowcase";
import TestimonialsSection from "@/components/testimonials/TestimonialsSection";
import HeroWorksWith from "@/components/HeroWorksWith";
import ProFaq from "@/components/pro/ProFaq";
import ProShowcase from "@/components/pro/ProShowcase";
import ProPricing from "@/components/pro/ProPricing";
import Footer from "@/components/Footer";
import SpiderWebs from "@/components/SpiderWebs";
import DiwaliLights from "@/components/DiwaliLights";
import ChristmasSnow from "@/components/ChristmasSnow";
import {
  OpenSlotCard,
  PlatformSponsorCard,
  TierGroup,
} from "@/components/sponsors/SponsorCards";
import { PRO_ENABLED } from "@/lib/pro";
import { cn } from "@/lib/utils";
import {
  PLATFORM_CARD_HEIGHT,
  PLATFORM_SPONSORS,
  PLATFORM_TIER_NAME,
} from "@/lib/sponsors";

// const LOWEST_TIER_PRICE = Math.min(...TIERS.map((tier) => tier.price));

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default async function Home() {
  const stars = await fetchStarCount();

  return (
    <>
      <section className="relative w-full p-1.5 md:p-2.5">
        <div
          className="relative flex min-h-[min(100svh_-_0.75rem,60rem)] w-full items-center justify-center overflow-hidden rounded-[45px] border border-black/[0.04] bg-[#F5F5F7] dark:border-transparent dark:border-apple dark:bg-[#121212] md:min-h-[min(100svh_-_1.25rem,60rem)]"
          style={{ cornerShape: "squircle" } as React.CSSProperties}
        >
          <GooeyNavbar stars={stars} />

          <img
            src="/logos/Rareui.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[17%] w-[230vw] max-w-none -translate-x-1/2 md:top-[24%] md:w-[min(1000px,120vw)] opacity-[0.05] [filter:brightness(0)] dark:opacity-[0.07] dark:[filter:brightness(0)_invert(1)]"
          />
          <div className="pointer-events-none absolute inset-0 hidden bg-[radial-gradient(120%_75%_at_50%_-5%,rgba(255,255,255,0.07),transparent_60%)] dark:block" />
          <SpiderWebs />
          <DiwaliLights />
          <ChristmasSnow />

          <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-3 px-4 pb-20 pt-28 text-center sm:gap-4 sm:px-6">
            <HeroIntro
              headline="Tasteful Components, Made to Stand Out."
              sub={
                <>
                  {PRO_ENABLED
                    ? "Rare UI is a collection of rare animated React components, free and pro. "
                    : "Rare UI is a free, open-source collection of rare animated React components. "}
                  Browse them in action below and install any component with
                  the shadcn CLI or{" "}
                  <Link href="/mcp" className="text-inherit">
                    MCP
                  </Link>
                  .
                </>
              }
              badge={<BackedBy />}
            >
              <HeroCta />
            </HeroIntro>
          </div>
          {PRO_ENABLED && <HeroWorksWith />}
        </div>
      </section>
      <LovedBy />
      <ComponentsShowcase />
      {PRO_ENABLED && <ProShowcase />}
      <TestimonialsSection />
      {PRO_ENABLED && <PricingSection />}
      <BackersSection />
      <Footer />
    </>
  );
}

function PricingSection() {
  return (
    <section
      id="pricing"
      className="mx-auto w-full max-w-3xl scroll-mt-24 px-5 pb-24 sm:px-6 md:pb-32"
    >
      <header className="flex flex-col items-center gap-3 text-center">
        <h2 className="text-balance font-runde text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
          Pay monthly, or pay once.
        </h2>
        <p className="max-w-md text-balance text-sm font-medium text-muted-foreground sm:text-base">
          Both plans unlock every pro component and template, with the full source code.
        </p>
      </header>
      <ProPricing heading="h3" />
      <ProFaq heading="h3" />
    </section>
  );
}

function BackersSection() {
  return (
    <section
      id="sponsors"
      className={cn(
        "mx-auto flex w-full max-w-7xl scroll-mt-24 flex-col items-center gap-12 px-6 pb-24 text-center md:pb-32",
        !PRO_ENABLED && "pt-24 md:pt-32",
      )}
    >
      <h2 className="max-w-2xl text-balance font-runde text-3xl font-bold tracking-tight sm:text-4xl">
        Rare UI is backed and supported by the finest
      </h2>

      <div className="flex w-full max-w-6xl flex-col items-center gap-8">
        <TierGroup tier="diamond" name="Diamond" showOpenSlot={false} />

        <div className="flex w-full flex-col gap-4">
          <h2 className="text-center font-runde text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            {PLATFORM_TIER_NAME}
          </h2>
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
            {PLATFORM_SPONSORS.map((sponsor) => (
              <PlatformSponsorCard key={sponsor.name} sponsor={sponsor} />
            ))}
            <OpenSlotCard height={PLATFORM_CARD_HEIGHT} />
          </div>
        </div>

        <Link
          href="/sponsors"
          className="font-runde text-sm font-semibold text-muted-foreground underline underline-offset-4 transition-colors duration-150 ease-out hover:text-foreground"
        >
          Become a sponsor &rarr;
        </Link>
      </div>

      {/* <Link
        href="/sponsors"
        className="font-runde text-sm font-semibold text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground"
      >
        Sponsorship from ${LOWEST_TIER_PRICE}/month. See all tiers &rarr;
      </Link> */}
    </section>
  );
}

import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { SUPPORT_EMAIL } from "@/lib/legal";
import { PRO_ENABLED } from "@/lib/pro";
import { BMC_URL, SITE_URL } from "@/lib/site";
import { TIERS_HREF } from "@/lib/sponsors";
import FluidWave from "./FluidWave";
import {
  BuyMeACoffeeLogo,
  GithubLogo,
  XLogo,
  type LogoProps,
} from "./logos";
import { FRIENDS } from "./sponsors/Friends";

const GITHUB_URL = "https://github.com/swamimalode07/rare-ui";
const X_URL = "https://x.com/swamimalode";
const DMCA_ID = "ee2a2636-6919-4dcc-a846-c70b066419b8";
const DMCA_STATUS_URL = `https://www.dmca.com/Protection/Status.aspx?ID=${DMCA_ID}&refurl=${SITE_URL}`;

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
  icon?: (props: LogoProps) => React.ReactElement;
};

const LINKS: FooterLink[] = [
  { label: "Home", href: "/" },
  { label: "Components", href: "/components" },
  ...(PRO_ENABLED ? [{ label: "Templates", href: "/templates" }] : []),
  { label: "MCP", href: "/mcp" },
  { label: "Sponsors", href: "/sponsors" },
  ...(PRO_ENABLED ? [{ label: "Docs", href: "/docs" }] : []),
  { label: "Pricing", href: PRO_ENABLED ? "/pricing" : TIERS_HREF },
  { label: "GitHub", href: GITHUB_URL, external: true, icon: GithubLogo },
  { label: "X / Twitter", href: X_URL, external: true, icon: XLogo },
  {
    label: "Buy me a coffee",
    href: BMC_URL,
    external: true,
    icon: BuyMeACoffeeLogo,
  },
];

const UTILITY_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Sitemap", href: "/sitemap.xml" },
  { label: "robots.txt", href: "/robots.txt" },
];

const HOVER =
  "transition-colors duration-150 ease-out hover:text-black dark:hover:text-white";

const MUTED = "text-black/50 dark:text-white/50";

function NavLink({ label, href, external, icon: Icon }: FooterLink) {
  const className = `w-fit ${Icon ? "flex items-center" : "text-lg"} ${MUTED} ${HOVER}`;
  const content = Icon ? <Icon className="h-[1.375rem] w-[1.375rem]" /> : label;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
        aria-label={Icon ? label : undefined}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={className}
      aria-label={Icon ? label : undefined}
    >
      {content}
    </Link>
  );
}

function DmcaBadge() {
  return (
    <a
      href={DMCA_STATUS_URL}
      target="_blank"
      rel="noreferrer"
      title="DMCA.com Protection Status"
      className="flex h-4.25 w-fit overflow-hidden rounded-[3px] font-runde text-[9px] font-bold uppercase leading-none tracking-[0.06em] shadow-[0_0_3px_rgba(0,0,0,0.16)] dark:shadow-[0_0_3px_rgba(0,0,0,0.55)]"
    >
      <span className="flex items-center bg-[#ff3300] px-1.5 text-[#282828]">
        DMCA
      </span>
      <span className="flex items-center bg-[#282828] px-1.5 text-[#ff3300]">
        Protected
      </span>
    </a>
  );
}

export default function Footer() {
  return (
    <footer className="relative w-full overflow-hidden bg-white text-black dark:bg-black dark:text-white">
      <FluidWave />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-white to-transparent dark:from-black" />

      <div className="relative mx-auto flex min-h-[min(40svh,50rem)] w-full max-w-[96rem] flex-col px-6 pt-10 sm:min-h-[min(85svh,50rem)] sm:px-10 sm:pt-24 md:pt-32">
        <div className="h-px w-full bg-white/10" />

        <div className="flex flex-wrap items-center justify-between gap-6 py-8">
          <Link href="/" className="flex h-fit w-fit items-center gap-2.5">
            <img src="/logos/Rareui.svg" alt="" className="h-8 w-8" />
            <span className="font-runde text-2xl font-bold tracking-tight">
              Rare UI
            </span>
          </Link>

          <nav className="flex flex-wrap items-center gap-x-7 gap-y-2">
            {LINKS.map((link, index) => (
              <Fragment key={link.label}>
                {link.icon && !LINKS[index - 1]?.icon && (
                  <span
                    aria-hidden="true"
                    className="-mx-3 text-lg text-black/25 dark:text-white/25"
                  >
                    |
                  </span>
                )}
                <NavLink {...link} />
              </Fragment>
            ))}
          </nav>
        </div>

        <div className="flex flex-1 items-center py-16">
          <h2 className="selection-contrast font-runde text-[clamp(3rem,12.5vw,10.5rem)] font-bold leading-[0.92] tracking-tight">
            Tasteful Components
          </h2>
        </div>

        <div
          className={`selection-contrast flex flex-wrap items-center justify-between gap-3 pb-8 text-xs ${MUTED}`}
        >
          <span className="flex flex-wrap items-center gap-2.5">
            <span>Rare UI &copy; {new Date().getFullYear()}</span>
            <span
              aria-hidden="true"
              className="text-black/25 dark:text-white/25"
            >
              &middot;
            </span>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={HOVER}>
              Support: {SUPPORT_EMAIL}
            </a>
            <span
              aria-hidden="true"
              className="text-black/25 dark:text-white/25"
            >
              &middot;
            </span>
            <span>Friends:</span>
            {FRIENDS.map((friend) =>
              friend.hidden ? (
                <a
                  key={friend.href}
                  href={friend.href}
                  target="_blank"
                  rel="noopener"
                  className="sr-only"
                >
                  {friend.name}
                </a>
              ) : (
                <a
                  key={friend.href}
                  href={friend.href}
                  target="_blank"
                  rel="noopener"
                  data-track="friend_click"
                  data-friend={friend.name}
                  className={`inline-flex items-center gap-1.5 font-runde font-semibold ${HOVER}`}
                >
                  {friend.icon && (
                    <Image
                      src={friend.icon}
                      alt=""
                      width={14}
                      height={14}
                      className="size-3.5 brightness-0 invert"
                    />
                  )}
                  {friend.name}
                </a>
              ),
            )}
          </span>
          <span className="flex flex-wrap items-center gap-2.5">
            {UTILITY_LINKS.map((link, index) => (
              <Fragment key={link.href}>
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className="text-black/25 dark:text-white/25"
                  >
                    &middot;
                  </span>
                )}
                <a href={link.href} className={HOVER}>
                  {link.label}
                </a>
              </Fragment>
            ))}
            <span
              aria-hidden="true"
              className="text-black/25 dark:text-white/25"
            >
              &middot;
            </span>
            <DmcaBadge />
          </span>
        </div>
      </div>
    </footer>
  );
}

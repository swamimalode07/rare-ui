"use client";

import { Fragment, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import NavAccount, { NavGetPro } from "@/components/account/NavAccount";
import NavLogo from "@/components/NavLogo";
import SnowCap from "@/components/SnowCap";
import ThemeToggle from "@/components/ThemeToggle";
import { PRO_ENABLED } from "@/lib/pro";
import { useStarCount } from "@/lib/use-star-count";
import { cn } from "@/lib/utils";

const LINKS = [
  ...(PRO_ENABLED ? [] : [{ label: "Home", href: "/" }]),
  { label: "Components", href: "/components" },
  ...(PRO_ENABLED
    ? [
        { label: "Templates", href: "/templates" },
        { label: "Pricing", href: "/pricing" },
        { label: "Docs", href: "/docs" },
      ]
    : []),
  { label: "Sponsors", href: "/sponsors" },
];

const MENU_LINKS = PRO_ENABLED
  ? [...LINKS, { label: "Account", href: "/account" }]
  : LINKS;

const GITHUB_URL = "https://github.com/swamimalode07/rare-ui";

const GithubIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.75 2.69 1.25 3.35.95.1-.74.4-1.25.72-1.53-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.04 11.04 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.35.77 1.05.77 2.12 0 1.53-.01 2.76-.01 3.14 0 .3.2.66.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const StarIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 800 800"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path d="M305.105 180.279C347.327 104.538 368.437 66.6667 400 66.6667C431.563 66.6667 452.673 104.537 494.893 180.279L505.817 199.874C517.817 221.398 523.813 232.16 533.17 239.26C542.523 246.361 554.17 248.997 577.47 254.268L598.683 259.068C680.67 277.619 721.667 286.894 731.42 318.258C741.173 349.62 713.227 382.303 657.33 447.663L642.87 464.573C626.987 483.147 619.043 492.433 615.47 503.923C611.9 515.413 613.1 527.803 615.5 552.587L617.687 575.147C626.137 662.353 630.363 705.957 604.83 725.34C579.293 744.723 540.91 727.05 464.143 691.707L444.283 682.56C422.47 672.517 411.563 667.493 400 667.493C388.437 667.493 377.53 672.517 355.717 682.56L335.857 691.707C259.089 727.05 220.706 744.723 195.172 725.34C169.637 705.957 173.863 662.353 182.313 575.147L184.499 552.587C186.901 527.803 188.102 515.413 184.529 503.923C180.956 492.433 173.014 483.147 157.131 464.573L142.67 447.663C86.7749 382.303 58.8272 349.62 68.5806 318.258C78.3339 286.894 119.329 277.619 201.318 259.068L222.53 254.268C245.828 248.997 257.478 246.361 266.831 239.26C276.185 232.16 282.184 221.398 294.182 199.874L305.105 180.279Z" />
  </svg>
);

const SparkleIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
  >
    <path d="M12 0l2.5 9.5L24 12l-9.5 2.5L12 24l-2.5-9.5L0 12l9.5-2.5L12 0z" />
  </svg>
);

const pill =
  "rounded-full border border-black/[0.06] bg-white shadow-sm dark:border-transparent dark:border-apple dark:bg-neutral-900";

const action =
  "relative h-9 rounded-full text-neutral-600 after:absolute after:-inset-x-px after:-inset-y-1.5 transition-colors duration-150 ease-out hover:bg-black/[0.05] hover:text-neutral-900 dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white";

// all five links do not fit beside the pro buttons on tablets
const isTight = (href: string) => PRO_ENABLED && href === "/sponsors";

const isCurrent = (pathname: string, href: string) =>
  pathname === href ||
  (["/docs", "/templates"].includes(href) && pathname.startsWith(`${href}/`));

export default function GooeyNavbar({ stars }: { stars?: number | null }) {
  const pathname = usePathname();
  const liveStars = useStarCount(stars);
  const [scrolled, setScrolled] = useState(false);
  const [starHovered, setStarHovered] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [linksHovered, setLinksHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const morphSpring = { type: "spring", stiffness: 250, damping: 24 } as const;
  const popSpring = { type: "spring", stiffness: 320, damping: 15 } as const;
  const fade = { duration: 0.3, ease: "easeOut" } as const;
  const morphTransition = {
    scale: morphSpring,
    rotate: morphSpring,
    opacity: fade,
    filter: fade,
  } as const;
  const popTransition = {
    scale: popSpring,
    rotate: popSpring,
    opacity: fade,
    filter: fade,
  } as const;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const spring = { type: "spring", stiffness: 300, damping: 30 } as const;
  // without the dependency, the scroll reset between pages animates the whole bar
  const layoutProps = {
    layout: !reduceMotion,
    layoutDependency: scrolled,
    transition: spring,
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 md:top-4 z-50 flex justify-center px-5  sm:px-6 md:top-7.5">
      <motion.nav
        {...layoutProps}
        className={cn(
          "relative z-10 flex items-center",
          scrolled
            ? "w-full max-w-3xl justify-between md:w-auto md:gap-2"
            : "w-full max-w-3xl justify-between",
          // the pro buttons outweigh the logo, so only a grid keeps the links centered
          PRO_ENABLED && "lg:max-w-[1120px]",
          PRO_ENABLED && !scrolled && "md:grid md:grid-cols-[1fr_auto_1fr]",
        )}
      >
        <motion.div {...layoutProps} className="pointer-events-auto md:justify-self-start">
          <Link
            href="/"
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            onFocus={() => setLogoHovered(true)}
            onBlur={() => setLogoHovered(false)}
            className={cn(
              pill,
              "relative flex h-12 shrink-0 items-center gap-2 px-4",
            )}
          >
            <SnowCap shake={logoHovered} />
            <NavLogo hovered={logoHovered} />
            <span className="whitespace-nowrap font-runde text-md font-semibold text-neutral-900 dark:text-white">
              Rare UI
            </span>
          </Link>
        </motion.div>

        <motion.div
          {...layoutProps}
          onPointerEnter={() => setLinksHovered(true)}
          onPointerLeave={() => setLinksHovered(false)}
          className={cn(
            pill,
            "pointer-events-auto relative hidden h-12 items-center px-2.5 md:flex",
          )}
        >
          <SnowCap shake={linksHovered} />
          {LINKS.map((link, i) => (
            <Fragment key={link.href}>
              {i > 0 && (
                <span
                  className={cn(
                    "h-4 w-px bg-black/10 dark:bg-white/15",
                    isTight(link.href) && "md:max-lg:hidden",
                  )}
                />
              )}
              <Link
                href={link.href}
                className={cn(
                  "flex h-full items-center px-3 text-sm md:max-lg:px-2.5",
                  isTight(link.href) && "md:max-lg:hidden",
                  isCurrent(pathname, link.href)
                    ? "text-neutral-900 dark:text-white"
                    : "text-neutral-500 transition-colors duration-150 ease-out hover:text-neutral-900 dark:text-white/60 dark:hover:text-white",
                )}
              >
                {link.label}
              </Link>
            </Fragment>
          ))}
        </motion.div>

        <motion.div
          {...layoutProps}
          className="pointer-events-auto hidden items-center gap-2 md:flex md:justify-self-end"
        >
          <div
            className={cn(pill, "relative flex h-12 items-center gap-1 px-1.5")}
          >
            <SnowCap shake={starHovered} />
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              onMouseEnter={() => setStarHovered(true)}
              onMouseLeave={() => setStarHovered(false)}
              onFocus={() => setStarHovered(true)}
              onBlur={() => setStarHovered(false)}
              className={cn(action, "flex items-center")}
            >
              <span className="relative flex size-9 items-center justify-center">
                <motion.span
                  initial={false}
                  animate={{
                    scale: starHovered ? 0.25 : 1,
                    opacity: starHovered ? 0 : 1,
                    rotate: reduceMotion ? 0 : starHovered ? -60 : 0,
                    filter: starHovered ? "blur(4px)" : "blur(0px)",
                  }}
                  transition={reduceMotion ? { duration: 0 } : morphTransition}
                  className="flex items-center justify-center"
                >
                  <GithubIcon className="size-5" />
                </motion.span>
                <motion.span
                  initial={false}
                  animate={{
                    scale: starHovered ? 1 : 0.25,
                    opacity: starHovered ? 1 : 0,
                    rotate: reduceMotion ? 0 : starHovered ? 0 : -150,
                    filter: starHovered ? "blur(0px)" : "blur(4px)",
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : starHovered
                        ? popTransition
                        : morphTransition
                  }
                  className="absolute inset-0 flex items-center justify-center text-[#FFC83D]"
                >
                  <StarIcon className="size-6" />
                </motion.span>
                <motion.span
                  initial={false}
                  animate={{
                    scale: starHovered && !reduceMotion ? 1 : 0,
                    opacity: starHovered ? 1 : 0,
                    rotate: reduceMotion ? 0 : starHovered ? 0 : -90,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : starHovered
                        ? {
                            scale: { ...popSpring, delay: 0.1 },
                            rotate: { ...popSpring, delay: 0.1 },
                            opacity: { ...fade, delay: 0.1 },
                          }
                        : { duration: 0.15 }
                  }
                  className="absolute right-1 top-1 text-[#FFE9A8]"
                >
                  <SparkleIcon className="h-2 w-2" />
                </motion.span>
                <motion.span
                  initial={false}
                  animate={{
                    scale: starHovered && !reduceMotion ? 1 : 0,
                    opacity: starHovered ? 1 : 0,
                    rotate: reduceMotion ? 0 : starHovered ? 0 : 90,
                  }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : starHovered
                        ? {
                            scale: { ...popSpring, delay: 0.18 },
                            rotate: { ...popSpring, delay: 0.18 },
                            opacity: { ...fade, delay: 0.18 },
                          }
                        : { duration: 0.15 }
                  }
                  className="absolute bottom-1.5 left-1 text-[#FFE9A8]"
                >
                  <SparkleIcon className="h-1.5 w-1.5" />
                </motion.span>
              </span>

              {liveStars != null && (
                <span className="pr-3 font-runde text-sm font-medium tabular-nums">
                  {liveStars}
                </span>
              )}
            </a>

            <span className="h-4 w-px bg-black/10 dark:bg-white/15" />
            <ThemeToggle
              className={cn(
                action,
                "flex w-9 items-center justify-center bg-transparent p-0",
              )}
            />

            {PRO_ENABLED && <NavAccount className={action} />}
          </div>
          {PRO_ENABLED && <NavGetPro />}
        </motion.div>

        <motion.button
          {...layoutProps}
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className={cn(
            pill,
            "pointer-events-auto relative flex h-12 w-12 items-center justify-center md:hidden",
          )}
        >
          <SnowCap />
          <span className="flex h-4 w-5 flex-col justify-between">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                initial={false}
                animate={{
                  rotate: menuOpen ? (i === 0 ? 45 : i === 2 ? -45 : 0) : 0,
                  y: menuOpen ? (i === 0 ? 7 : i === 2 ? -7 : 0) : 0,
                  opacity: menuOpen && i === 1 ? 0 : 1,
                }}
                transition={reduceMotion ? { duration: 0 } : morphSpring}
                className="h-0.5 w-full bg-neutral-900 dark:bg-white"
              />
            ))}
          </span>
        </motion.button>
      </motion.nav>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: "easeOut" }}
            className="pointer-events-auto fixed inset-0 z-0 bg-[#F5F5F7]/85 backdrop-blur-2xl md:hidden dark:bg-neutral-950/85"
          >
            <div className="flex h-full flex-col items-center justify-center gap-7 px-6">
              {MENU_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { ...popSpring, delay: 0.06 + i * 0.06 }
                  }
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "font-runde text-3xl font-semibold transition-colors duration-150 ease-out",
                      isCurrent(pathname, link.href)
                        ? "text-neutral-900 dark:text-white"
                        : "text-neutral-400 dark:text-white/50",
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { ...popSpring, delay: 0.06 + MENU_LINKS.length * 0.06 }
                }
                className="mt-3 flex items-center gap-2"
              >
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className={cn(
                    pill,
                    "flex h-12 w-12 items-center justify-center text-neutral-900 dark:text-white",
                  )}
                >
                  <GithubIcon className="h-6 w-6" />
                </a>
                <ThemeToggle
                  className={cn(
                    pill,
                    "flex h-12 w-12 items-center justify-center p-0 text-neutral-600 dark:text-white/80 [&_svg]:h-6 [&_svg]:w-6",
                  )}
                />
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

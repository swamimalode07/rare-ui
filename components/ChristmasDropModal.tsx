"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type TargetAndTransition,
  type Transition,
} from "motion/react";
import ChristmasPill from "@/components/gallery/ChristmasPill";
import StretchSquircleBg from "@/components/StretchSquircleBg";
import { useChristmas } from "@/lib/christmas";
import { CHRISTMAS_DROP_MODAL_ENABLED, isQuietPage } from "@/lib/site";

// read by the star prompt so the two never stack on the same visit
export const DROP_SHOWING_KEY = "rareui:christmas-drop-showing";
const SEEN_KEY = "rareui:christmas-drop-2026-shown";
const MAX_SHOWS = 2;
const DROP_HREF = "/components#new";
const DELAY = 1_200;
// shows on every load while developing, so it can be tested without clearing storage
const EVERY_LOAD = process.env.NODE_ENV === "development";
// the shake doubles as the loader, so it runs long enough to read as one before the pop
const SHAKE_MS = 1_100;
// long enough to watch the box tear apart before the page changes
const POP_MS = 900;

const PANEL = { type: "spring", stiffness: 380, damping: 30 } as const;

// one jagged rip down the middle, shared by both halves so they meet without a seam
const TEAR = Array.from({ length: 19 }, (_, i) => {
  const x = i === 0 || i === 18 ? 50 : i % 2 ? 46.5 : 53.5;
  return `${x}% ${(i / 18) * 100}%`;
});
const LEFT_CLIP = `polygon(0 0, ${TEAR.join(", ")}, 0 100%)`;
const RIGHT_CLIP = `polygon(100% 0, ${TEAR.join(", ")}, 100% 100%)`;
const TEAR_DELAY = 0.05;
const SNAP = [0.2, 0.8, 0.3, 1] as const;

type Phase = "wrapped" | "shaking" | "popping";

const GIFT_MOTION: Record<
  Phase,
  { animate: TargetAndTransition; transition: Transition }
> = {
  wrapped: {
    animate: { rotate: [0, -3, 3, -2, 0, 0], y: [0, -6, 0, 0, 0, 0] },
    transition: {
      duration: 2.8,
      ease: "easeInOut",
      repeat: Infinity,
      times: [0, 0.12, 0.24, 0.34, 0.44, 1],
    },
  },
  shaking: {
    animate: { rotate: [0, -8, 7, -6, 6, -4, 0], y: [0, -5, 0, -4, 0, -2, 0] },
    transition: { duration: 0.5, ease: "easeInOut", repeat: Infinity },
  },
  popping: {
    animate: { rotate: 0, y: 0 },
    transition: { duration: 0.15, ease: "easeOut" },
  },
};

export function ChristmasDropModal() {
  const show = useChristmas(CHRISTMAS_DROP_MODAL_ENABLED);
  const reduceMotion = useReducedMotion();
  const router = useRouter();
  const quiet = isQuietPage(usePathname());
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("wrapped");
  const [ctaHovered, setCtaHovered] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (!show || quiet) return;
    const shown = Number(localStorage.getItem(SEEN_KEY)) || 0;
    if (!EVERY_LOAD && shown >= MAX_SHOWS) return;
    sessionStorage.setItem(DROP_SHOWING_KEY, "1");
    const timer = setTimeout(() => {
      localStorage.setItem(SEEN_KEY, String(shown + 1));
      returnFocus.current = document.activeElement as HTMLElement | null;
      setPhase("wrapped");
      setOpen(true);
    }, DELAY);
    return () => {
      clearTimeout(timer);
      setOpen(false);
    };
  }, [show, quiet]);

  useEffect(() => {
    if (!open) return;
    panel.current?.focus({ preventScroll: true });
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      returnFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const close = () => setOpen(false);

  const leave = () => {
    returnFocus.current = null;
    setOpen(false);
    router.push(DROP_HREF);
  };

  const seeTheDrop = () => {
    if (phase !== "wrapped") return;
    router.prefetch("/components");
    if (reduceMotion) {
      leave();
      return;
    }
    setPhase("shaking");
    timers.current.push(
      window.setTimeout(() => setPhase("popping"), SHAKE_MS),
      window.setTimeout(leave, SHAKE_MS + POP_MS),
    );
  };

  const busy = phase !== "wrapped";
  const gift = GIFT_MOTION[phase];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="christmas-drop"
          className="fixed inset-0 z-[60] grid place-items-center p-3 font-runde"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
        >
          <div
            aria-hidden
            onClick={busy ? undefined : close}
            className="absolute inset-0 bg-black/45 backdrop-blur-[3px]"
          />
          <motion.div
            ref={panel}
            tabIndex={-1}
            role="dialog"
            aria-modal
            aria-labelledby="christmas-drop-title"
            aria-describedby="christmas-drop-body"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: 12,
                    scale: 0.98,
                    transition: { duration: 0.18 },
                  }
            }
            transition={reduceMotion ? { duration: 0.15 } : PANEL}
            style={{ cornerShape: "squircle" } as React.CSSProperties}
            className="relative max-h-[calc(100dvh-24px)] w-full max-w-[400px] overflow-y-auto overflow-x-hidden rounded-[32px] bg-white p-4 text-center shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_30px_80px_-20px_rgba(0,0,0,0.45)] outline-none sm:p-5 dark:bg-[#1c1c1e] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_80px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-start justify-between gap-3">
              <ChristmasPill className="mt-1" />
              <button
                type="button"
                aria-label="Close"
                onClick={close}
                disabled={busy}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-[#A1A0AB] outline-none transition-[background-color,color,opacity] hover:bg-[#F4F4F9] hover:text-black focus-visible:ring-2 focus-visible:ring-[#c8102e]/60 disabled:pointer-events-none disabled:opacity-0 motion-reduce:transition-none dark:text-[#6E6D78] dark:hover:bg-[#2C2C2E] dark:hover:text-white"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M7 7l10 10M17 7L7 17" />
                </svg>
              </button>
            </div>

            <h2
              id="christmas-drop-title"
              className="mt-3 text-[22px] font-bold leading-[26px] tracking-[-0.03em] text-black dark:text-white"
            >
              Something&apos;s under the tree.
            </h2>
            <p
              id="christmas-drop-body"
              className="mt-1.5 text-[13px] font-medium leading-[18px] text-[#868593]"
            >
              Our Christmas drop just landed. Four new components are inside.
            </p>

            <button
              type="button"
              onClick={seeTheDrop}
              tabIndex={-1}
              aria-hidden
              className="group relative mt-3 grid h-[220px] w-full cursor-pointer place-items-center outline-none"
            >
              <motion.span
                aria-hidden
                animate={{ opacity: phase === "popping" ? 0 : 1 }}
                className="absolute bottom-6 h-5 w-36 rounded-[50%] bg-black/20 blur-md dark:bg-black/60"
              />
              <motion.span
                className="relative block"
                animate={reduceMotion ? undefined : gift.animate}
                transition={gift.transition}
              >
                <span className="relative block h-[180px] w-[156px] transition-transform duration-200 ease-out group-hover:scale-[1.04] group-active:scale-[0.97] motion-reduce:transition-none">
                  {[
                    { side: -1, clip: LEFT_CLIP },
                    { side: 1, clip: RIGHT_CLIP },
                  ].map(({ side, clip }) => (
                    <motion.span
                      key={side}
                      className="absolute inset-0"
                      initial={false}
                      animate={
                        phase !== "popping"
                          ? { x: 0, y: 0, rotate: 0, opacity: 1 }
                          : {
                              x: [0, side * 3, side * 16],
                              rotate: [0, side * 4, side * 22],
                              opacity: [1, 1, 1, 0],
                            }
                      }
                      transition={{
                        duration: 0.7,
                        ease: SNAP,
                        delay: TEAR_DELAY,
                        times: [0, 0.3, 1],
                        opacity: {
                          duration: 0.8,
                          delay: TEAR_DELAY,
                          times: [0, 0.5, 0.75, 1],
                        },
                      }}
                      style={{
                        clipPath: clip,
                        transformOrigin: side < 0 ? "0% 100%" : "100% 100%",
                      }}
                    >
                      <Image
                        src="/christmas/gift.png"
                        alt=""
                        width={156}
                        height={180}
                        priority
                        className="h-[180px] w-[156px]"
                      />
                    </motion.span>
                  ))}
                </span>
              </motion.span>
            </button>

            <motion.div
              className="group relative mt-1 w-full"
              onHoverStart={() => setCtaHovered(true)}
              onHoverEnd={() => setCtaHovered(false)}
            >
              <StretchSquircleBg
                hovered={ctaHovered && !busy}
                bgClassName="bg-[#c8102e] transition-colors duration-150 ease-out group-hover:bg-[#b00d27]"
              />
              <button
                type="button"
                onClick={seeTheDrop}
                disabled={busy}
                aria-live="polite"
                className="relative flex h-12 w-full cursor-pointer items-center justify-center overflow-hidden px-6 text-sm font-semibold text-white outline-none focus-visible:rounded-2xl focus-visible:ring-2 focus-visible:ring-[#c8102e]/50 focus-visible:ring-offset-2 disabled:cursor-default dark:focus-visible:ring-offset-[#1c1c1e]"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={busy ? "busy" : "idle"}
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 12, filter: "blur(4px)" }
                    }
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -12, filter: "blur(4px)" }
                    }
                    transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                    className="flex items-center gap-1.5"
                  >
                    {busy ? "Unwrapping…" : "See the drop"}
                    {!busy && (
                      <svg
                        viewBox="0 0 24 24"
                        className="size-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    )}
                  </motion.span>
                </AnimatePresence>
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

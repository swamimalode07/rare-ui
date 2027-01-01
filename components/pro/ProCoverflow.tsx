"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "motion/react";
import PreviewVideo from "@/components/gallery/PreviewVideo";
import ProBadge from "@/components/pro/ProBadge";
import { cn } from "@/lib/utils";

export type CoverflowItem = {
  key: string;
  name: string;
  subtitle: string;
  href: string;
  video?: string;
  image?: { light: string; dark: string };
};

const VISIBLE = 3;
const HOLD_MS = 3200;
const SPREAD = [0, 0.6, 0.98, 1.3];
const TILT = [0, 42, 50, 54];
const spring = { type: "spring", stiffness: 260, damping: 32 } as const;
const squircle = { cornerShape: "squircle" } as React.CSSProperties;

const CARD =
  "relative block aspect-4/3 overflow-hidden rounded-[28px] border border-black/[0.06] bg-white dark:border-transparent dark:bg-neutral-950";

// shortest signed distance around the loop, so cards wrap instead of sweeping across
function offset(index: number, active: number, total: number) {
  const half = Math.floor(total / 2);
  return ((index - active + total + half) % total) - half;
}

function useCardWidth() {
  const [width, setWidth] = useState(460);
  useEffect(() => {
    const large = window.matchMedia("(min-width: 1024px)");
    const small = window.matchMedia("(min-width: 640px)");
    const update = () =>
      setWidth(large.matches ? 460 : small.matches ? 360 : 250);
    update();
    large.addEventListener("change", update);
    small.addEventListener("change", update);
    return () => {
      large.removeEventListener("change", update);
      small.removeEventListener("change", update);
    };
  }, []);
  return width;
}

export default function ProCoverflow({ items }: { items: CoverflowItem[] }) {
  const reduceMotion = useReducedMotion();
  const width = useCardWidth();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const swipe = useRef<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { amount: 0.5 });
  const total = items.length;

  const go = (step: number) => setActive((a) => (a + step + total) % total);

  useEffect(() => {
    if (paused || reduceMotion || !inView) return;
    const timer = setInterval(
      () => setActive((a) => (a + 1) % total),
      HOLD_MS,
    );
    return () => clearInterval(timer);
  }, [paused, reduceMotion, inView, total]);

  const current = items[active];

  return (
    <div
      className="flex flex-col items-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Rare UI Pro components and templates"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") go(1);
          if (event.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(event) => (swipe.current = event.clientX)}
        onPointerUp={(event) => {
          if (swipe.current === null) return;
          const moved = event.clientX - swipe.current;
          swipe.current = null;
          if (Math.abs(moved) > 40) go(moved < 0 ? 1 : -1);
        }}
        className="relative w-full touch-pan-y overflow-hidden rounded-[32px] outline-none [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] [perspective:1000px] focus-visible:ring-2 focus-visible:ring-[#FC4C01]/40"
        style={{ height: width * 0.75 + 80 }}
      >
        {items.map((item, index) => {
          const d = offset(index, active, total);
          const distance = Math.min(Math.abs(d), VISIBLE + 1);
          const side = Math.sign(d);
          const isActive = d === 0;
          const shown = Math.abs(d) <= VISIBLE;
          const x =
            side *
            width *
            (SPREAD[distance] ?? SPREAD[VISIBLE] + (distance - VISIBLE) * 0.3);

          const frame = (
            <>
              {item.video ? (
                <PreviewVideo src={item.video} playing={isActive} />
              ) : item.image ? (
                (["light", "dark"] as const).map((theme) => (
                  <Image
                    key={theme}
                    src={item.image![theme]}
                    alt=""
                    fill
                    unoptimized
                    className={cn(
                      "object-cover object-top",
                      theme === "light" ? "dark:hidden" : "hidden dark:block",
                    )}
                  />
                ))
              ) : null}
              {isActive && (
                <ProBadge className="pointer-events-none absolute right-3 top-3" />
              )}
            </>
          );

          return (
            <motion.div
              key={item.key}
              initial={false}
              animate={{
                x,
                rotateY: -side * (TILT[distance] ?? TILT[VISIBLE]),
                scale: 1 - distance * 0.09,
                opacity: shown ? 1 : 0,
              }}
              transition={reduceMotion ? { duration: 0 } : spring}
              className="absolute left-1/2 top-4 -ml-[var(--half)]"
              style={
                {
                  width,
                  zIndex: 20 - distance,
                  "--half": `${width / 2}px`,
                  pointerEvents: shown ? "auto" : "none",
                } as React.CSSProperties
              }
              aria-hidden={!isActive || undefined}
            >
              {isActive ? (
                <Link
                  href={item.href}
                  className={cn(CARD, "shadow-[0_40px_80px_-24px_rgba(0,0,0,0.45),0_12px_24px_-12px_rgba(0,0,0,0.3)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_30px_70px_-30px_rgba(255,255,255,0.16)]")}
                  style={squircle}
                >
                  {frame}
                </Link>
              ) : (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => go(d)}
                  className={cn(CARD, "w-full cursor-pointer shadow-[0_28px_56px_-24px_rgba(0,0,0,0.4)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_24px_56px_-28px_rgba(255,255,255,0.1)]")}
                  style={squircle}
                >
                  {frame}
                </button>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="mt-3 flex min-h-20 max-w-md flex-col items-center gap-1.5 px-5 text-center" aria-live="polite">
        <Link
          href={current.href}
          className="font-runde text-base font-semibold tracking-tight"
        >
          {current.name}
        </Link>
        <p className="text-balance text-sm text-muted-foreground">
          {current.subtitle}
        </p>
      </div>
    </div>
  );
}

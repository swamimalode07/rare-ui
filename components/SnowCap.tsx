"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useChristmas } from "@/lib/christmas";
import { CHRISTMAS_SNOW_ENABLED } from "@/lib/site";
import { cn } from "@/lib/utils";

const RADIUS = 24;
const END_ANGLE = (56 * Math.PI) / 180;
const BASE = 3;
const TAPER = 20;
// snow sinks this far into the pill so it reads as resting on it, not floating above
const SINK = 2.5;
const PAD = 12;

// deterministic so the clumps don't reshuffle on every resize
const noise = (n: number) => {
  const s = Math.sin(n * 12.9898) * 43758.5453;
  return s - Math.floor(s);
};

// overlapping rounded clumps, so the top reads as packed snow rather than a jagged ridge
const clumps = (width: number) =>
  Array.from({ length: Math.ceil(width / 8) + 2 }, (_, i) => ({
    cx: i * 8 - 4 + noise(i) * 4,
    r: 4.5 + noise(i + 50) * 3.5,
  }));

const surface = (x: number, width: number) => {
  if (x < RADIUS) return RADIUS - Math.sqrt(RADIUS ** 2 - (RADIUS - x) ** 2);
  if (x > width - RADIUS)
    return RADIUS - Math.sqrt(RADIUS ** 2 - (x - (width - RADIUS)) ** 2);
  return 0;
};

const build = (width: number) => {
  const start = RADIUS - RADIUS * Math.cos(END_ANGLE);
  const end = width - start;
  const bumps = clumps(width);
  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = start; x <= end + 0.01; x += 1) {
    const edge = Math.min(x - start, end - x);
    // smoothstep, so the drift thins out softly onto the curve instead of stopping in a step
    const t = Math.min(1, edge / Math.min(TAPER, (end - start) / 3));
    const taper = t * t * (3 - 2 * t);
    let rise = 0;
    for (const b of bumps) {
      const dx = x - b.cx;
      if (Math.abs(dx) < b.r)
        rise = Math.max(rise, Math.sqrt(b.r ** 2 - dx ** 2) * 0.55);
    }
    const y = surface(x, width);
    top.push(
      `${(x + PAD).toFixed(1)} ${(y - taper * (BASE + rise) + PAD).toFixed(1)}`,
    );
    bottom.unshift(
      `${(x + PAD).toFixed(1)} ${(y + SINK * taper + PAD).toFixed(1)}`,
    );
  }
  return {
    shape: `M${top.join(" L")} L${bottom.join(" L")} Z`,
    crest: `M${top.join(" L")}`,
    base: `M${[...bottom].reverse().join(" L")}`,
  };
};

// what spills off each end when the pill is nudged: a few clumps plus fine powder
const SPILL = [
  { size: 4.5, out: 8, drop: 30, delay: 0, spin: 60, clump: true },
  { size: 3.5, out: 12, drop: 38, delay: 0.09, spin: -45, clump: true },
  { size: 2.5, out: 5, drop: 26, delay: 0.18, spin: 80, clump: true },
  { size: 1.6, out: 15, drop: 34, delay: 0.04, spin: 0, clump: false },
  { size: 1.2, out: 10, drop: 42, delay: 0.14, spin: 0, clump: false },
  { size: 1, out: 4, drop: 24, delay: 0.24, spin: 0, clump: false },
];
const EDGE = RADIUS - RADIUS * Math.sin(END_ANGLE);

export default function SnowCap({
  shake = false,
  className,
}: {
  shake?: boolean;
  className?: string;
}) {
  const id = useId();
  const show = useChristmas(CHRISTMAS_SNOW_ENABLED);
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry.contentRect.width)),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [show]);

  if (!show) return null;

  const snow = width >= RADIUS * 2 ? build(width) : null;

  return (
    <span
      ref={ref}
      aria-hidden
      data-slot="snow-cap"
      className={cn(
        "pointer-events-none absolute -inset-x-px -top-px z-10",
        className,
      )}
    >
      {snow && (
        <svg
          width={width + PAD * 2}
          height={RADIUS + PAD}
          viewBox={`0 0 ${width + PAD * 2} ${RADIUS + PAD}`}
          className="absolute overflow-visible [filter:drop-shadow(0_0_0.5px_rgba(100,116,139,0.35))] dark:[filter:none]"
          style={{ left: -PAD, top: -PAD }}
        >
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0.3"
                className="[stop-color:#FFFFFF] dark:[stop-color:#EEF2F7]"
              />
              <stop
                offset="0.7"
                className="[stop-color:#F2F6FA] dark:[stop-color:#D9E1EB]"
              />
              <stop
                offset="1"
                className="[stop-color:#C6D3E3] dark:[stop-color:#8C9DB3]"
              />
            </linearGradient>
            <filter
              id={`${id}-soft`}
              x="-10%"
              y="-100%"
              width="120%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <filter
              id={`${id}-tight`}
              x="-10%"
              y="-100%"
              width="120%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="0.6" />
            </filter>
            <filter
              id={`${id}-fine`}
              x="-10%"
              y="-100%"
              width="120%"
              height="300%"
            >
              <feGaussianBlur stdDeviation="0.9" />
            </filter>
            <clipPath id={`${id}-clip`}>
              <path d={snow.shape} />
            </clipPath>
          </defs>

          {/* a wide soft shadow plus a tight dark one right at the contact line */}
          <path
            d={snow.shape}
            transform="translate(0 3)"
            filter={`url(#${id}-soft)`}
            className="fill-slate-900/10 dark:fill-black/50"
          />
          <path
            d={snow.base}
            transform="translate(0 0.8)"
            fill="none"
            strokeWidth={1.6}
            filter={`url(#${id}-tight)`}
            className="stroke-slate-900/25 dark:stroke-black/80"
          />
          <path d={snow.shape} fill={`url(#${id}-fill)`} />
          {/* occlusion where the snow presses against the pill */}
          <g clipPath={`url(#${id}-clip)`}>
            <path
              d={snow.base}
              fill="none"
              stroke="#8EA4C0"
              strokeOpacity={0.35}
              strokeWidth={3}
              filter={`url(#${id}-fine)`}
            />
            <path
              d={snow.crest}
              transform="translate(0 0.6)"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.9}
              strokeWidth={1}
            />
          </g>
        </svg>
      )}

      <AnimatePresence>
        {shake && !reduceMotion && snow && (
          <span key="spill" className="absolute inset-0">
            {[-1, 1].flatMap((side) =>
              SPILL.map((bit, i) => (
                <motion.span
                  key={`${side}-${i}`}
                  className={cn(
                    "absolute",
                    bit.clump
                      ? "rounded-[45%_55%_50%_50%] bg-[radial-gradient(circle_at_35%_30%,#FFFFFF,#D3DEEA)] shadow-[0_1px_1.5px_rgba(15,23,42,0.35)]"
                      : "rounded-full bg-white/90",
                  )}
                  style={{
                    left: side < 0 ? EDGE : width - EDGE,
                    top: EDGE - bit.size,
                    width: bit.size,
                    height: bit.size * 0.85,
                    marginLeft: -bit.size / 2,
                  }}
                  initial={{ x: -side * 4, y: -2, opacity: 0, rotate: 0 }}
                  animate={{
                    x: [-side * 4, 0, side * bit.out],
                    y: [-2, 1, bit.drop],
                    opacity: [0, 1, 1, 0],
                    rotate: [0, 0, bit.spin * side],
                  }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{
                    delay: bit.delay,
                    // slides off the edge first, then gravity takes over
                    x: { duration: 0.9, times: [0, 0.25, 1], ease: "easeOut" },
                    y: {
                      duration: 0.9,
                      times: [0, 0.25, 1],
                      ease: [0.45, 0, 0.9, 0.6],
                    },
                    rotate: { duration: 0.9, times: [0, 0.25, 1] },
                    opacity: { duration: 0.9, times: [0, 0.1, 0.75, 1] },
                  }}
                />
              )),
            )}
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}

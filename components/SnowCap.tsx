"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useChristmas } from "@/lib/christmas";
import { CHRISTMAS_SNOW_ENABLED } from "@/lib/site";
import { cn } from "@/lib/utils";

const RADIUS = 24;
const END_ANGLE = (56 * Math.PI) / 180;
const DEPTH = 7;
const TAPER = 20;
// snow sinks this far into the pill so it reads as resting on it, not floating above
const SINK = 2.5;
const PAD = 12;

// waves out of step so the lumpy edge never visibly repeats
const lump = (x: number) =>
  1.6 * Math.sin(x / 7.3) +
  1.1 * Math.sin(x / 3.1 + 1.7) +
  0.6 * Math.sin(x / 1.7);

const surface = (x: number, width: number) => {
  if (x < RADIUS) return RADIUS - Math.sqrt(RADIUS ** 2 - (RADIUS - x) ** 2);
  if (x > width - RADIUS)
    return RADIUS - Math.sqrt(RADIUS ** 2 - (x - (width - RADIUS)) ** 2);
  return 0;
};

const build = (width: number) => {
  const start = RADIUS - RADIUS * Math.cos(END_ANGLE);
  const end = width - start;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let x = start; x <= end + 0.01; x += 1.5) {
    const edge = Math.min(x - start, end - x);
    // smoothstep, so the drift thins out softly onto the curve instead of stopping in a step
    const t = Math.min(1, edge / Math.min(TAPER, (end - start) / 3));
    const taper = t * t * (3 - 2 * t);
    const y = surface(x, width);
    top.push(
      `${(x + PAD).toFixed(1)} ${(y - taper * (DEPTH + lump(x)) + PAD).toFixed(1)}`,
    );
    bottom.unshift(
      `${(x + PAD).toFixed(1)} ${(y + SINK * taper + PAD).toFixed(1)}`,
    );
  }
  return `M${top.join(" L")} L${bottom.join(" L")} Z`;
};

const FLAKES = [
  { at: 0.24, drift: -5, delay: 0, size: 3 },
  { at: 0.5, drift: 4, delay: 0.12, size: 3.5 },
  { at: 0.72, drift: -3, delay: 0.22, size: 2.5 },
  { at: 0.38, drift: 6, delay: 0.34, size: 2.5 },
];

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

  const flat = Math.max(0, width - RADIUS * 2);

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
      {width >= RADIUS * 2 && (
        <svg
          width={width + PAD * 2}
          height={RADIUS + PAD}
          viewBox={`0 0 ${width + PAD * 2} ${RADIUS + PAD}`}
          className="absolute overflow-visible [filter:drop-shadow(0_1px_1.5px_rgba(15,23,42,0.18))] dark:[filter:drop-shadow(0_1px_1.5px_rgba(0,0,0,0.55))]"
          style={{ left: -PAD, top: -PAD }}
        >
          <defs>
            <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="1" stopColor="#E4EBF4" />
            </linearGradient>
          </defs>
          <path
            d={build(width)}
            fill={`url(#${id}-fill)`}
            stroke="rgba(148,163,184,0.35)"
            strokeWidth={0.75}
            strokeLinejoin="round"
          />
        </svg>
      )}

      <AnimatePresence>
        {shake && !reduceMotion && (
          <span key="flakes" className="absolute inset-x-0 top-0">
            {FLAKES.map((flake) => (
              <motion.span
                key={flake.at}
                className="absolute top-0 rounded-full bg-white shadow-[0_0_0_0.5px_rgba(148,163,184,0.5)]"
                style={{
                  left: RADIUS + flat * flake.at,
                  width: flake.size,
                  height: flake.size,
                }}
                initial={{ y: 0, x: 0, opacity: 0 }}
                animate={{
                  y: [0, 18, 40],
                  x: [0, flake.drift, flake.drift / 2],
                  opacity: [0, 1, 0],
                }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{
                  duration: 1.1,
                  delay: flake.delay,
                  ease: "easeOut",
                  times: [0, 0.35, 1],
                }}
              />
            ))}
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}

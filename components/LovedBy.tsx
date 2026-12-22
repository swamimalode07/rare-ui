"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { COMPANIES, type Company } from "@/lib/testimonials";

const SLOTS = 6;
const HOLD_MS = 1500;
const SPIN = { duration: 0.7, ease: [0.23, 1, 0.32, 1] } as const;

const START = {
  shown: COMPANIES.slice(0, SLOTS),
  waiting: COMPANIES.slice(SLOTS),
  slot: 0,
};

function swapNext({ shown, waiting, slot }: typeof START): typeof START {
  const [incoming, ...rest] = waiting;
  return {
    shown: shown.map((company, i) => (i === slot ? incoming : company)),
    waiting: [...rest, shown[slot]],
    slot: (slot + 1) % SLOTS,
  };
}

function Logo({ company }: { company: Company }) {
  return (
    <img
      src={company.logo}
      alt={company.name}
      style={{ height: company.height }}
      className="w-auto max-w-none opacity-55 dark:invert"
    />
  );
}

export default function LovedBy() {
  const row = useRef<HTMLDivElement>(null);
  const inView = useInView(row);
  const [hovered, setHovered] = useState(false);
  const [{ shown }, setLogos] = useState(START);

  useEffect(() => {
    if (!inView || hovered) return;
    const timer = setInterval(() => setLogos(swapNext), HOLD_MS);
    return () => clearInterval(timer);
  }, [inView, hovered]);

  return (
    <section className="mx-auto w-full max-w-6xl px-5 pt-16 sm:px-6 md:pt-20">
      <h2 className="text-center text-sm font-medium text-muted-foreground">
        Loved by developers at
      </h2>
      <ul className="sr-only motion-reduce:not-sr-only motion-reduce:mt-8 motion-reduce:flex motion-reduce:flex-wrap motion-reduce:items-center motion-reduce:justify-center motion-reduce:gap-x-12 motion-reduce:gap-y-8">
        {COMPANIES.map((company) => (
          <li key={company.name}>
            <Logo company={company} />
          </li>
        ))}
      </ul>
      <div
        ref={row}
        aria-hidden="true"
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 motion-reduce:hidden sm:grid-cols-3 lg:grid-cols-6"
      >
        {shown.map((company, slot) => (
          <div key={slot} className="relative h-14 [perspective:500px]">
            <AnimatePresence initial={false}>
              <motion.div
                key={company.name}
                initial={{
                  opacity: 0,
                  y: 18,
                  rotateX: -70,
                  filter: "blur(8px)",
                }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -18, rotateX: 70, filter: "blur(8px)" }}
                transition={SPIN}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Logo company={company} />
              </motion.div>
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}

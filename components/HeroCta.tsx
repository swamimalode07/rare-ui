"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import CopyButton from "@/components/CopyButton";
import StretchSquircleBg, {
  STRETCH_SIDE_SHIFT as SIDE_SHIFT,
  STRETCH_SPRING as spring,
} from "@/components/StretchSquircleBg";
import { REGISTRY_REPO } from "@/lib/components";

const INSTALL_COMMAND = `npx shadcn@latest add ${REGISTRY_REPO}/fluid-orb`;

export default function HeroCta() {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<"pill" | "cta" | null>(null);
  const shift = (px: number) => (reduceMotion ? 0 : px);

  return (
    <div className="mt-4 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
      <motion.div
        initial={false}
        animate={{ x: hovered === "cta" ? shift(-SIDE_SHIFT) : 0 }}
        transition={spring}
        onHoverStart={() => setHovered("pill")}
        onHoverEnd={() => setHovered((h) => (h === "pill" ? null : h))}
        className="relative min-w-0 max-w-[75vw] sm:max-w-full"
      >
        <StretchSquircleBg
          hovered={hovered === "pill"}
          className="drop-shadow-sm dark:drop-shadow-none"
          bgClassName="bg-white dark:bg-neutral-900"
        />
        <CopyButton
          value={INSTALL_COMMAND}
          label="Copy command"
          className="relative h-12 w-full max-w-full flex-row-reverse gap-2 px-4 text-neutral-400 hover:text-neutral-900 sm:w-auto sm:pl-5 dark:text-white/50 dark:hover:text-white"
        >
          <code className="min-w-0 flex-1 truncate font-mono text-xs font-semibold text-neutral-900 sm:flex-none sm:text-sm dark:text-white">
            npx shadcn@latest add {REGISTRY_REPO}
            <span className="font-normal text-neutral-400 dark:text-white/50">
              /fluid-orb
            </span>
          </code>
        </CopyButton>
      </motion.div>

      <motion.div
        initial={false}
        animate={{ x: hovered === "pill" ? shift(SIDE_SHIFT) : 0 }}
        transition={spring}
        onHoverStart={() => setHovered("cta")}
        onHoverEnd={() => setHovered((h) => (h === "cta" ? null : h))}
        className="group relative shrink-0"
      >
        <StretchSquircleBg
          hovered={hovered === "cta"}
          bgClassName="bg-[#FC4C01] transition-colors duration-150 ease-out group-hover:bg-[#e64500]"
        />
        <Link
          href="/components"
          className="relative flex h-12 items-center px-6 text-sm font-semibold font-rund text-white"
        >
          Quick Start
        </Link>
      </motion.div>
    </div>
  );
}

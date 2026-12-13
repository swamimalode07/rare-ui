"use client";

import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const PETALS = [
  "M155.726 142.646C146.149 139.871 142.461 128.258 148.681 120.466L187.804 71.4521C197.894 58.8118 216.188 56.4448 229.162 66.1009L255.614 85.7874C261.744 90.3494 264.325 98.2844 262.053 105.58L251.408 139.759C246.55 155.357 230.105 164.2 214.415 159.653L155.726 142.646Z",
  "M143.404 115.886C137.806 124.137 125.622 124.056 120.132 115.732L85.6075 63.3779C76.7038 49.876 80.1057 31.7465 93.2985 22.3909L120.196 3.31712C126.428 -1.1029 134.773 -1.10601 141.009 3.30938L170.226 23.9958C183.559 33.4357 186.888 51.808 177.715 65.3256L143.404 115.886Z",
  "M115.051 118.12C121.167 125.995 117.326 137.557 107.713 140.206L47.2524 156.862C31.6599 161.158 15.4689 152.32 10.648 136.882L0.819439 105.408C-1.45817 98.1138 1.11742 90.1769 7.2438 85.6103L35.9463 64.2156C49.0442 54.4526 67.546 56.964 77.5674 69.8653L115.051 118.12Z",
  "M109.654 146.532C119.096 143.328 128.766 150.741 128.123 160.691L124.084 223.274C123.043 239.413 109.394 251.822 93.2286 251.327L60.2704 250.318C52.6329 250.085 45.9754 245.054 43.6643 237.771L32.8367 203.649C27.8957 188.078 36.3217 171.416 51.7915 166.166L109.654 146.532Z",
  "M133.079 159.806C132.95 149.836 142.988 142.93 152.253 146.616L210.525 169.796C225.553 175.774 233.137 192.589 227.67 207.811L216.526 238.844C213.944 246.035 207.102 250.813 199.461 250.76L163.663 250.513C147.327 250.401 134.085 237.238 133.872 220.903L133.079 159.806Z",
];

// the cap is drawn level, with its brim centred on the origin, then placed and tilted onto the top-right petal
const CAP_X = 196;
const CAP_Y = 8;
const CAP_TILT = 34;
const CAP_SCALE = 1.35;

// the fur brim's top edge is a row of small bumps, so it reads as fluffy trim and not a flat band
const FUR_BUMPS = [-56, -40, -24, -8, 8, 24, 40, 56];

const FLAKES = [
  { x: -14, drift: -6, delay: 0, size: 5 },
  { x: 2, drift: 5, delay: 0.18, size: 4 },
  { x: 16, drift: -4, delay: 0.32, size: 5 },
  { x: -4, drift: 7, delay: 0.5, size: 3 },
  { x: 10, drift: -7, delay: 0.66, size: 4 },
];

const Snowflake = ({ size }: { size: number }) => (
  <svg
    viewBox="0 0 12 12"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
  >
    <path d="M6 0.8v10.4M1.5 3.4l9 5.2M1.5 8.6l9-5.2" />
  </svg>
);

export default function ChristmasLogo({ hovered }: { hovered: boolean }) {
  const reduceMotion = useReducedMotion();
  const id = useId();
  const playful = hovered && !reduceMotion;

  return (
    <span className="relative flex h-5 w-5 items-center justify-center">
      <motion.svg
        viewBox="0 0 263 252"
        aria-hidden
        className="h-6 w-6 shrink-0 overflow-visible"
        initial={false}
        animate={{ scale: playful ? 1.08 : 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
      >
        <defs>
          <linearGradient
            id={`${id}-felt`}
            gradientUnits="userSpaceOnUse"
            x1="-60"
            y1="-90"
            x2="70"
            y2="20"
          >
            <stop offset="0" stopColor="#F2373C" />
            <stop offset="0.6" stopColor="#D61F26" />
            <stop offset="1" stopColor="#A9141B" />
          </linearGradient>
          <linearGradient
            id={`${id}-fur`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="-22"
            x2="0"
            y2="18"
          >
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E6DFD2" />
          </linearGradient>
          <radialGradient
            id={`${id}-pom`}
            gradientUnits="objectBoundingBox"
            cx="0.38"
            cy="0.34"
            r="0.7"
          >
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#DDD5C6" />
          </radialGradient>
        </defs>

        <g fill="#FC4C01">
          {PETALS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>

        <g
          transform={`translate(${CAP_X} ${CAP_Y}) rotate(${CAP_TILT}) scale(${CAP_SCALE})`}
        >
          {/* hover tips the cap back from the brim, the way a hat sits when someone looks up */}
          <motion.g
            initial={false}
            animate={{ rotate: playful ? [0, -9, -6] : 0 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            style={{ originX: "0px", originY: "0px" }}
          >
            <path
              d="M-58 -10C-52 -62 -8 -96 32 -86C58 -80 74 -54 80 -22C83 -4 82 14 76 30L64 26C66 6 62 -14 52 -30C46 -16 36 -10 30 -10Z"
              fill={`url(#${id}-felt)`}
            />
            {/* a soft fold where the felt bends over toward the pompom */}
            <path
              d="M40 -78C56 -66 66 -46 68 -22"
              fill="none"
              stroke="#8E0F15"
              strokeOpacity={0.35}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <path
              d="M-40 -40C-28 -66 -4 -80 18 -80"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={0.22}
              strokeWidth={6}
              strokeLinecap="round"
            />

            {/* the pompom hangs from the tip, so it swings a beat behind the cap */}
            <motion.g
              initial={false}
              animate={{ rotate: playful ? [0, 16, -10, 6, 0] : 0 }}
              transition={{ duration: 0.9, ease: "easeInOut" }}
              style={{ originX: "70px", originY: "28px" }}
            >
              <circle cx="72" cy="44" r="19" fill={`url(#${id}-pom)`} />
            </motion.g>

            <rect
              x="-66"
              y="-16"
              width="132"
              height="32"
              rx="16"
              fill={`url(#${id}-fur)`}
            />
            <g fill="#FFFFFF">
              {FUR_BUMPS.map((x) => (
                <circle key={x} cx={x} cy="-13" r="7" />
              ))}
            </g>
            <path
              d="M-56 9H56"
              stroke="#CFC6B6"
              strokeOpacity={0.6}
              strokeWidth={3}
              strokeLinecap="round"
            />
          </motion.g>
        </g>
      </motion.svg>

      <AnimatePresence>
        {playful && (
          <span key="snow" className="pointer-events-none absolute inset-0">
            {FLAKES.map((flake, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="absolute left-1/2 top-1/2 text-white"
                initial={{ x: flake.x, y: -18, opacity: 0, rotate: 0 }}
                animate={{
                  x: [flake.x, flake.x + flake.drift, flake.x],
                  y: [-18, 2, 22],
                  opacity: [0, 1, 0],
                  rotate: [0, 90, 180],
                }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={{
                  duration: 1.4,
                  delay: flake.delay,
                  ease: "easeOut",
                  times: [0, 0.4, 1],
                }}
              >
                <Snowflake size={flake.size} />
              </motion.span>
            ))}
          </span>
        )}
      </AnimatePresence>
    </span>
  );
}

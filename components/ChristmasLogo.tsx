"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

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

// overlapping tufts of uneven size along both edges, so the trim reads as fur and not a row of beads
const FUR_TUFTS = [
  { x: -58, y: -10, r: 10 },
  { x: -44, y: -14, r: 9 },
  { x: -30, y: -11, r: 11 },
  { x: -14, y: -15, r: 9 },
  { x: 1, y: -12, r: 11 },
  { x: 17, y: -15, r: 9 },
  { x: 32, y: -11, r: 10 },
  { x: 47, y: -14, r: 9 },
  { x: 60, y: -9, r: 9 },
  { x: -50, y: 10, r: 9 },
  { x: -30, y: 13, r: 9 },
  { x: -10, y: 12, r: 10 },
  { x: 11, y: 13, r: 9 },
  { x: 31, y: 12, r: 10 },
  { x: 51, y: 9, r: 9 },
];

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
          <filter
            id={`${id}-cast`}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feDropShadow
              dx="-6"
              dy="12"
              stdDeviation="8"
              floodColor="#3A0A00"
              floodOpacity="0.45"
            />
          </filter>
          <filter
            id={`${id}-blur`}
            x="-50%"
            y="-50%"
            width="200%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="5" />
          </filter>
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

        <g filter={`url(#${id}-cast)`}>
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
                <circle
                  cx="70"
                  cy="50"
                  r="18"
                  fill="#5A0A0E"
                  fillOpacity={0.35}
                  filter={`url(#${id}-blur)`}
                />
                <circle cx="72" cy="44" r="19" fill={`url(#${id}-pom)`} />
              </motion.g>

              {/* the felt darkens where it tucks under the fur */}
              <path
                d="M-58 -16H62"
                stroke="#5A0A0E"
                strokeOpacity={0.55}
                strokeWidth={12}
                strokeLinecap="round"
                filter={`url(#${id}-blur)`}
              />
              <rect
                x="-64"
                y="-14"
                width="128"
                height="28"
                rx="14"
                fill={`url(#${id}-fur)`}
              />
              <g fill={`url(#${id}-fur)`}>
                {FUR_TUFTS.map((tuft) => (
                  <circle
                    key={`${tuft.x}${tuft.y}`}
                    cx={tuft.x}
                    cy={tuft.y}
                    r={tuft.r}
                  />
                ))}
              </g>
              <path
                d="M-52 14C-20 22 20 22 54 12"
                fill="none"
                stroke="#B9AD98"
                strokeOpacity={0.55}
                strokeWidth={6}
                strokeLinecap="round"
                filter={`url(#${id}-blur)`}
              />
            </motion.g>
          </g>
        </g>
      </motion.svg>
    </span>
  );
}

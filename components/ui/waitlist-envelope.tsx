"use client";

import {
  useEffect,
  useId,
  useState,
  type ComponentProps,
  type FormEvent,
} from "react";
import {
  animate as animateValue,
  motion,
  useAnimate,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const WIDTH = 240;
const HEIGHT = 150;
const FLAP = 87;
const SIDE_APEX = 82;
const BOTTOM_APEX = 63;
const LETTER_RISE = 72;
const DROP = 46;
// the flap tip is rounded by easing off each edge a few px before the point
const TIP_DX = 4.9;
const TIP_DY = 3.5;
const FLAP_PATH = `M0 0 H${WIDTH} L${WIDTH / 2 + TIP_DX} ${FLAP - TIP_DY} Q${WIDTH / 2} ${FLAP} ${WIDTH / 2 - TIP_DX} ${FLAP - TIP_DY} Z`;
const FLAP_EDGE = `M0 0 L${WIDTH / 2 - TIP_DX} ${FLAP - TIP_DY} Q${WIDTH / 2} ${FLAP} ${WIDTH / 2 + TIP_DX} ${FLAP - TIP_DY} L${WIDTH} 0`;
const LINING_PATH = `M0 ${FLAP} H${WIDTH} L${WIDTH / 2 + TIP_DX} ${TIP_DY} Q${WIDTH / 2} 0 ${WIDTH / 2 - TIP_DX} ${TIP_DY} Z`;
const CARD_WIDTH = WIDTH - 12;
const CARD_HEIGHT = 142;
// two families of waves in opposite phase braid into the rope pattern printed on certificates
const GUILLOCHE = Array.from({ length: 26 }, (_, index) => {
  const row = Math.floor(index / 2);
  const phase = (index % 2) * Math.PI + row * 0.55;
  const base = 6 + row * 10.5;
  const points = Array.from({ length: 58 }, (_, step) => {
    const x = (step / 57) * CARD_WIDTH;
    const y =
      base +
      4.5 * Math.sin((x / CARD_WIDTH) * Math.PI * 6 + phase) +
      1.5 * Math.sin((x / CARD_WIDTH) * Math.PI * 2 - row * 0.4);
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });
  return `M${points.join(" L")}`;
});
// where the field's top edge sits, measured from the envelope's resting top
const SLOT_LINE = 126;
const SLOT_SHADOW = 56;
// room around the envelope so its rotated corners stay inside the slot shadow layer
const BLEED = 20;

const SHAKE = [0, -7, 6, -4, 2, 0];
const SHEEN_SECONDS = 7;

const VALID = "#34C759";
const INVALID = "#FF3B30";

// light mode gets a charcoal envelope and key, dark mode silver ones, so both always contrast
const PALETTE = [
  "[--we-flap-a:#4a4a4f] [--we-flap-hi:#5a5a60] [--we-flap-b:#232326]",
  "[--we-side-a:#3a3a3f] [--we-side-hi:#47474c] [--we-side-b:#1c1c1f]",
  "[--we-bottom-a:#1e1e21] [--we-bottom-b:#3f3f44]",
  "[--we-inside-a:#18181a] [--we-inside-b:#0a0a0b] [--we-lining-a:#3a3a3f] [--we-lining-b:#1b1b1e]",
  "[--we-edge:rgba(255,255,255,0.16)]",
  "[--wf-edge:#d4d4d8] [--wf-dim:#a1a1aa] [--wf-shine:#ffffff]",
  "[--wg-edge:#9fdcb0] [--wg-dim:#4fb26f] [--wg-shine:#f0fff4] [--wr-edge:#f3a9a4] [--wr-dim:#d9534b] [--wr-shine:#fff2f1]",
  "[--wf-bg-a:#ffffff] [--wf-bg-b:#f6f6f7]",
  "[--wb-a:#4b4b51] [--wb-b:#1c1c1f] [--wb-text:#fafafa] [--wb-sweep:rgba(255,255,255,0.22)]",
  "dark:[--we-flap-a:#e6e6e9] dark:[--we-flap-hi:#f6f6f7] dark:[--we-flap-b:#a6a6ac]",
  "dark:[--we-side-a:#c6c6cb] dark:[--we-side-hi:#dcdce0] dark:[--we-side-b:#8a8a90]",
  "dark:[--we-bottom-a:#929298] dark:[--we-bottom-b:#d8d8dc]",
  "dark:[--we-inside-a:#8c8c92] dark:[--we-inside-b:#626268] dark:[--we-lining-a:#b9b9be] dark:[--we-lining-b:#8a8a90]",
  "dark:[--we-edge:rgba(255,255,255,0.5)]",
  "dark:[--wf-edge:#3a3a3f] dark:[--wf-dim:#1f1f22] dark:[--wf-shine:#e4e4e7]",
  "dark:[--wg-edge:#2c6b41] dark:[--wg-dim:#133a22] dark:[--wg-shine:#a6f5bd] dark:[--wr-edge:#7a2e2a] dark:[--wr-dim:#3d1513] dark:[--wr-shine:#ffb4ad]",
  "dark:[--wf-bg-a:#1a1a1c] dark:[--wf-bg-b:#111113]",
  "dark:[--wb-a:#f7f7f8] dark:[--wb-b:#c2c2c8] dark:[--wb-text:#121214] dark:[--wb-sweep:rgba(255,255,255,0.9)]",
].join(" ");

const LIFT_SPRING = { type: "spring", stiffness: 300, damping: 22 } as const;
const LETTER_SPRING = { type: "spring", duration: 0.6, bounce: 0.12 } as const;
const KEY_SPRING = { type: "spring", duration: 0.3, bounce: 0 } as const;
type Bezier = [number, number, number, number];
const EASE_OUT_QUINT: Bezier = [0.23, 1, 0.32, 1];
const EASE_IN_OUT_CUBIC: Bezier = [0.645, 0.045, 0.355, 1];
const SETTLE_EASE: Bezier = [0.3, 1.35, 0.5, 1];

// a small dip as the email lands in the slot, a lift, then a settle into place
const DROP_TRANSITION: Transition = {
  duration: 0.85,
  times: [0, 0.14, 0.45, 1],
  ease: ["easeOut", EASE_OUT_QUINT, SETTLE_EASE],
  delay: 0.1,
};
// one cause and effect chain: the email leaves, the envelope takes it, opens, and the letter answers
const FIELD_SECONDS = 0.3;
const FLAP_DELAY = 0.78;
const FLAP_SECONDS = 0.6;
// these count from the moment the flap finishes opening, never from the submit
const TITLE_DELAY = 0.18;
const CAPTION_DELAY = 0.32;

type Status = "idle" | "pending" | "error" | "success";

// the rotated envelope's outline, in the unrotated layer's pixels
const silhouette = (degrees: number) => {
  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const cx = WIDTH / 2 + BLEED;
  const cy = HEIGHT / 2 + BLEED;
  const corners = [
    [-WIDTH / 2, -HEIGHT / 2],
    [WIDTH / 2, -HEIGHT / 2],
    [WIDTH / 2, HEIGHT / 2],
    [-WIDTH / 2, HEIGHT / 2],
  ].map(
    ([x, y]) =>
      `${(cx + x * cos - y * sin).toFixed(2)}px ${(cy + x * sin + y * cos).toFixed(2)}px`,
  );
  return `polygon(${corners.join(", ")})`;
};

// one brushed-metal ring; the tinted rim reuses it with green or red stops
const metal = (prefix: string, angle: number) =>
  `conic-gradient(from ${angle}deg at 50% 50%, var(--${prefix}-edge) 0deg, var(--${prefix}-shine) 30deg, var(--${prefix}-edge) 70deg, var(--${prefix}-dim) 140deg, var(--${prefix}-edge) 190deg, var(--${prefix}-shine) 215deg, var(--${prefix}-edge) 255deg, var(--${prefix}-dim) 320deg, var(--${prefix}-edge) 360deg)`;

function Reveal({
  text,
  show,
  delay,
  reduce,
}: {
  text: string;
  show: boolean;
  delay: number;
  reduce: boolean;
}) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      {index > 0 && " "}
      <motion.span
        initial={false}
        animate={
          show
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: 5, filter: "blur(5px)" }
        }
        transition={
          reduce
            ? { duration: 0 }
            : {
                duration: 0.45,
                ease: EASE_OUT_QUINT,
                delay: show ? delay + index * 0.05 : 0,
              }
        }
        className="inline-block"
      >
        {word}
      </motion.span>
    </span>
  ));
}

export type WaitlistEnvelopeProps = Omit<ComponentProps<"div">, "onSubmit"> & {
  onSubmit?: (email: string) => void | Promise<unknown>;
  placeholder?: string;
  buttonLabel?: string;
  pendingLabel?: string;
  successTitle?: string;
  successDescription?: string;
};

export function WaitlistEnvelope({
  onSubmit,
  placeholder = "Enter your email",
  buttonLabel = "Join waitlist",
  pendingLabel = "Joining…",
  successTitle = "You joined the waitlist.",
  successDescription = "We will let you know when it is your turn.",
  className,
  ...props
}: WaitlistEnvelopeProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [focused, setFocused] = useState(false);
  const [flapOpen, setFlapOpen] = useState(false);
  const [shakeScope, animate] = useAnimate<HTMLDivElement>();
  const reduceMotion = Boolean(useReducedMotion());
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");

  const sheen = useMotionValue(0);
  const rim = useTransform(sheen, (angle) => metal("wf", angle));
  const tintedRim = useTransform(sheen, (angle) => metal("wt", angle));

  const bodyY = useMotionValue(0);
  const bodyRotate = useMotionValue(-4);
  const slotLine = useTransform(bodyY, (y) => SLOT_LINE + BLEED - y);
  const slotFade = useTransform(slotLine, (line) => line - SLOT_SHADOW);
  const slotShade = useMotionTemplate`linear-gradient(180deg, transparent ${slotFade}px, rgba(0,0,0,0.18) calc(${slotFade}px + ${SLOT_SHADOW * 0.6}px), rgba(0,0,0,0.5) ${slotLine}px)`;
  const slotClip = useTransform(bodyRotate, silhouette);
  const slotY = useTransform(bodyY, (y) => -y);

  const valid = EMAIL.test(email.trim());
  const success = status === "success";
  const opened = success && flapOpen;
  const pending = status === "pending";
  const error = status === "error";
  const tone = error ? INVALID : valid ? VALID : null;
  const ready = valid && !pending;

  useEffect(() => {
    if (reduceMotion || success) return;
    const controls = animateValue(sheen, [sheen.get(), sheen.get() + 360], {
      duration: SHEEN_SECONDS,
      ease: "linear",
      repeat: Infinity,
    });
    return () => controls.stop();
  }, [reduceMotion, success, sheen]);

  const motionOf = (transition: Transition): Transition =>
    reduceMotion ? { duration: 0 } : transition;

  // pending lifts the envelope highest, so it is already waiting at the slot when the reply lands
  const lift = error
    ? { y: 6, rotate: -4.5 }
    : pending
      ? { y: -20, rotate: -1.5 }
      : valid
        ? { y: -14, rotate: -2.5 }
        : focused
          ? { y: -6, rotate: -3.5 }
          : { y: 0, rotate: -4 };

  const fail = () => {
    setStatus("error");
    if (!reduceMotion && shakeScope.current) {
      animate(
        shakeScope.current,
        { x: SHAKE },
        { duration: 0.4, ease: "easeOut" },
      );
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending || success) return;
    if (!valid) {
      fail();
      return;
    }
    setStatus("pending");
    try {
      await onSubmit?.(email.trim());
      setStatus("success");
    } catch {
      fail();
    }
  };

  return (
    <div
      data-slot="waitlist-envelope"
      data-status={status}
      className={cn(
        "relative h-[320px] w-full max-w-[420px]",
        PALETTE,
        className,
      )}
      {...props}
    >
      <motion.div
        aria-hidden
        data-slot="waitlist-envelope-glow"
        initial={false}
        animate={{ opacity: success ? 0 : valid ? 1 : focused ? 0.8 : 0.55 }}
        transition={motionOf({ duration: 0.4 })}
        className="pointer-events-none absolute left-1/2 top-[150px] h-20 w-[400px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,176,96,0.3),rgba(255,176,96,0.08)_60%,transparent)] dark:bg-[radial-gradient(closest-side,rgba(255,196,128,0.4),rgba(255,196,128,0.1)_60%,transparent)]"
      />

      <motion.div
        aria-hidden
        data-slot="waitlist-envelope-ground"
        initial={false}
        animate={{ opacity: success ? 1 : 0, scaleX: success ? 1 : 0.6 }}
        transition={motionOf({
          duration: 0.6,
          ease: EASE_OUT_QUINT,
          delay: success ? 0.6 : 0,
        })}
        className="pointer-events-none absolute left-1/2 top-[250px] h-6 w-[250px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(0,0,0,0.3),transparent)] dark:bg-[radial-gradient(closest-side,rgba(0,0,0,0.75),transparent)]"
      />

      {/* light escaping the envelope as the flap lifts, then settling to a faint halo */}
      <motion.div
        aria-hidden
        data-slot="waitlist-envelope-flash"
        initial={false}
        animate={{ opacity: success ? [0, 0.9, 0.35] : 0 }}
        transition={motionOf({
          duration: 1.4,
          times: [0, 0.3, 1],
          ease: [EASE_OUT_QUINT, "easeInOut"],
          delay: success ? FLAP_DELAY + 0.2 : 0,
        })}
        className="pointer-events-none absolute left-1/2 top-[56px] h-[120px] w-[320px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,180,100,0.28),transparent)] dark:bg-[radial-gradient(closest-side,rgba(255,206,150,0.32),transparent)]"
      />

      {/* shadows live on this unrotated layer, so they always fall straight down whatever the tilt */}
      <motion.div
        aria-hidden
        data-slot="waitlist-envelope-body"
        initial={false}
        animate={
          success ? { x: 0, y: [null, -16, -34, DROP] } : { x: 10, y: lift.y }
        }
        transition={motionOf(success ? DROP_TRANSITION : LIFT_SPRING)}
        className="absolute left-1/2 top-16 [filter:drop-shadow(0_0.5px_0.5px_rgba(0,0,0,0.22))_drop-shadow(0_3px_4px_rgba(0,0,0,0.1))_drop-shadow(0_12px_18px_rgba(0,0,0,0.14))] dark:[filter:drop-shadow(0_0.5px_0.5px_rgba(0,0,0,0.7))_drop-shadow(0_4px_6px_rgba(0,0,0,0.45))_drop-shadow(0_18px_28px_rgba(0,0,0,0.6))]"
        style={{
          y: bodyY,
          width: WIDTH,
          height: HEIGHT,
          marginLeft: -WIDTH / 2,
        }}
      >
        <motion.div
          initial={false}
          animate={
            success
              ? { rotate: [null, -1.5, -0.8, 0] }
              : { rotate: lift.rotate }
          }
          transition={motionOf(success ? DROP_TRANSITION : LIFT_SPRING)}
          className="absolute inset-0"
          style={{ rotate: bodyRotate, perspective: 700 }}
        >
          <div
            className="absolute inset-0 rounded-[7px] shadow-[inset_0_8px_14px_-6px_rgba(0,0,0,0.5)]"
            style={{
              background:
                "linear-gradient(180deg, var(--we-inside-a), var(--we-inside-b))",
            }}
          />

          <motion.div
            data-slot="waitlist-envelope-flap"
            initial={false}
            // a few degrees past open, then back, the way paper flexes on its crease
            animate={{ rotateX: success ? [0, 186, 180] : 0 }}
            onAnimationComplete={() => setFlapOpen(success)}
            transition={motionOf({
              duration: FLAP_SECONDS,
              times: [0, 0.78, 1],
              ease: [EASE_IN_OUT_CUBIC, "easeOut"],
              delay: FLAP_DELAY,
            })}
            className="absolute inset-x-0 top-0 origin-top [transform-style:preserve-3d]"
            // the open flap must sit behind the letter, but only once it has swung clear
            style={{ height: FLAP, zIndex: flapOpen ? 1 : 5 }}
          >
            <svg
              viewBox={`0 0 ${WIDTH} ${FLAP}`}
              className="absolute inset-0 size-full overflow-visible [backface-visibility:hidden]"
            >
              <defs>
                <linearGradient
                  id={`${id}-flap`}
                  x1="0"
                  y1="0"
                  x2="0.35"
                  y2="1"
                >
                  <stop offset="0" style={{ stopColor: "var(--we-flap-a)" }} />
                  <stop
                    offset="0.4"
                    style={{ stopColor: "var(--we-flap-hi)" }}
                  />
                  <stop offset="1" style={{ stopColor: "var(--we-flap-b)" }} />
                </linearGradient>
                <filter
                  id={`${id}-flap-shadow`}
                  x="-10%"
                  y="-10%"
                  width="120%"
                  height="150%"
                >
                  <feDropShadow
                    dx="0"
                    dy="1"
                    stdDeviation="0.8"
                    floodColor="#000"
                    floodOpacity="0.35"
                  />
                  <feDropShadow
                    dx="0"
                    dy="4"
                    stdDeviation="4"
                    floodColor="#000"
                    floodOpacity="0.28"
                  />
                </filter>
                <clipPath id={`${id}-flap-clip`}>
                  <rect width={WIDTH} height={FLAP + 20} rx={7} />
                </clipPath>
              </defs>
              <g filter={`url(#${id}-flap-shadow)`}>
                <path
                  d={FLAP_PATH}
                  fill={`url(#${id}-flap)`}
                  clipPath={`url(#${id}-flap-clip)`}
                />
              </g>
              {/* one stroke that follows the rounded tip, so the edge light never breaks at the point */}
              <path
                d={FLAP_EDGE}
                fill="none"
                strokeWidth={0.75}
                strokeLinecap="round"
                strokeLinejoin="round"
                clipPath={`url(#${id}-flap-clip)`}
                style={{ stroke: "var(--we-edge)" }}
              />
              <motion.path
                d={FLAP_PATH}
                clipPath={`url(#${id}-flap-clip)`}
                fill="#000"
                initial={false}
                animate={{ opacity: success ? 0.45 : 0 }}
                transition={motionOf({
                  duration: FLAP_SECONDS / 2,
                  delay: success ? FLAP_DELAY : 0,
                })}
              />
            </svg>
            {/* drawn tip up so its own flip lands it on top of the front face */}
            <svg
              viewBox={`0 0 ${WIDTH} ${FLAP}`}
              className="absolute inset-0 size-full [backface-visibility:hidden] [transform:rotateX(180deg)]"
            >
              <defs>
                <linearGradient
                  id={`${id}-flap-in`}
                  x1="0"
                  y1="1"
                  x2="0"
                  y2="0"
                >
                  <stop
                    offset="0"
                    style={{ stopColor: "var(--we-lining-b)" }}
                  />
                  <stop
                    offset="1"
                    style={{ stopColor: "var(--we-lining-a)" }}
                  />
                </linearGradient>
                <clipPath id={`${id}-lining-clip`}>
                  {/* wider than the card's margin, so no sliver of the open flap peeks past its edges */}
                  <rect y={-20} width={WIDTH} height={FLAP + 20} rx={16} />
                </clipPath>
              </defs>
              <path
                d={LINING_PATH}
                fill={`url(#${id}-flap-in)`}
                clipPath={`url(#${id}-lining-clip)`}
              />
              <path
                d={`M4 ${FLAP - 0.5} H${WIDTH - 4}`}
                strokeWidth={1}
                strokeOpacity={0.4}
                style={{ stroke: "var(--we-edge)" }}
              />
              <motion.path
                d={LINING_PATH}
                clipPath={`url(#${id}-lining-clip)`}
                fill="#000"
                initial={false}
                animate={{ opacity: success ? 0 : 0.5 }}
                transition={motionOf({
                  duration: FLAP_SECONDS / 2,
                  delay: success ? FLAP_DELAY + FLAP_SECONDS / 2 : 0,
                })}
              />
            </svg>
          </motion.div>

          <motion.div
            data-slot="waitlist-envelope-letter"
            initial={false}
            animate={
              opened ? { y: -LETTER_RISE, scale: 1 } : { y: 0, scale: 0.98 }
            }
            transition={motionOf(LETTER_SPRING)}
            className="absolute inset-x-1.5 top-[6px] z-[2] overflow-hidden rounded-[3px] bg-[linear-gradient(180deg,#fdfdfb,#f3f2ee)] shadow-[0_0_0_0.5px_rgba(0,0,0,0.1),0_1px_1px_rgba(0,0,0,0.06),0_8px_16px_-8px_rgba(0,0,0,0.35)]"
            style={{ height: CARD_HEIGHT }}
          >
            <svg className="pointer-events-none absolute inset-0 size-full opacity-[0.07] mix-blend-multiply">
              <rect width="100%" height="100%" filter={`url(#${id}-grain)`} />
            </svg>
            <svg
              viewBox={`0 0 ${CARD_WIDTH} ${CARD_HEIGHT}`}
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 size-full [mask-image:radial-gradient(ellipse_62%_40%_at_50%_30%,transparent_40%,black_85%)]"
            >
              {GUILLOCHE.map((d, index) => (
                <path
                  key={index}
                  d={d}
                  fill="none"
                  stroke="#958e80"
                  strokeOpacity={0.3}
                  strokeWidth={0.45}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute inset-[5px] rounded-[1.5px] border border-black/[0.07]" />
            <div className="pointer-events-none absolute inset-[7px] rounded-[1px] border border-black/[0.04]" />
            <div className="relative flex flex-col items-center px-7 pt-[19px] text-center">
              <motion.p
                initial={false}
                animate={{ opacity: opened ? 1 : 0 }}
                transition={motionOf({
                  duration: 0.4,
                  ease: EASE_OUT_QUINT,
                  delay: opened ? TITLE_DELAY : 0,
                })}
                className="max-w-full truncate font-mono text-[10px] tracking-wide text-neutral-400"
              >
                {email.trim()}
              </motion.p>
              <motion.span
                initial={false}
                animate={{ scaleX: opened ? 1 : 0 }}
                transition={motionOf({
                  duration: 0.5,
                  ease: EASE_OUT_QUINT,
                  delay: opened ? TITLE_DELAY + 0.04 : 0,
                })}
                className="my-2.5 h-px w-8 bg-neutral-300"
              />
              <p className="text-[15px] font-medium leading-snug tracking-[-0.015em] text-neutral-900 [text-wrap:balance]">
                <Reveal
                  text={successTitle}
                  show={opened}
                  delay={TITLE_DELAY + 0.06}
                  reduce={reduceMotion}
                />
              </p>
            </div>
          </motion.div>

          <div className="absolute inset-0 z-[4] overflow-hidden rounded-[7px] shadow-[inset_1px_0_0_rgba(255,255,255,0.18),inset_-1px_0_0_rgba(0,0,0,0.18),inset_0_-1px_0_rgba(0,0,0,0.3)]">
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="size-full">
              <defs>
                <linearGradient
                  id={`${id}-left`}
                  x1="0"
                  y1="0.2"
                  x2="1"
                  y2="0.6"
                >
                  <stop offset="0" style={{ stopColor: "var(--we-side-a)" }} />
                  <stop
                    offset="0.35"
                    style={{ stopColor: "var(--we-side-hi)" }}
                  />
                  <stop offset="1" style={{ stopColor: "var(--we-side-b)" }} />
                </linearGradient>
                <linearGradient
                  id={`${id}-right`}
                  x1="1"
                  y1="0.2"
                  x2="0"
                  y2="0.6"
                >
                  <stop offset="0" style={{ stopColor: "var(--we-side-b)" }} />
                  <stop
                    offset="0.4"
                    style={{ stopColor: "var(--we-side-a)" }}
                  />
                  <stop offset="1" style={{ stopColor: "var(--we-side-hi)" }} />
                </linearGradient>
                <linearGradient
                  id={`${id}-bottom`}
                  x1="0.3"
                  y1="1"
                  x2="0.5"
                  y2="0"
                >
                  <stop
                    offset="0"
                    style={{ stopColor: "var(--we-bottom-a)" }}
                  />
                  <stop
                    offset="1"
                    style={{ stopColor: "var(--we-bottom-b)" }}
                  />
                </linearGradient>
                <radialGradient id={`${id}-light`} cx="0.2" cy="0" r="1">
                  <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
                  <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
                </radialGradient>
                {/* a tight contact line plus a soft occlusion, for every fold that overlaps another */}
                <filter
                  id={`${id}-fold`}
                  x="-10%"
                  y="-20%"
                  width="120%"
                  height="140%"
                >
                  <feDropShadow
                    dx="0"
                    dy="-0.5"
                    stdDeviation="0.6"
                    floodColor="#000"
                    floodOpacity="0.3"
                  />
                  <feDropShadow
                    dx="0"
                    dy="-2"
                    stdDeviation="3"
                    floodColor="#000"
                    floodOpacity="0.22"
                  />
                </filter>
                <filter id={`${id}-grain`}>
                  <feTurbulence
                    type="fractalNoise"
                    baseFrequency="0.9"
                    numOctaves="2"
                    stitchTiles="stitch"
                  />
                  <feColorMatrix type="saturate" values="0" />
                </filter>
              </defs>
              <g filter={`url(#${id}-fold)`}>
                <path
                  d={`M0 0 L${WIDTH / 2} ${SIDE_APEX} L0 ${HEIGHT} Z`}
                  fill={`url(#${id}-left)`}
                />
                <path
                  d={`M${WIDTH} 0 L${WIDTH / 2} ${SIDE_APEX} L${WIDTH} ${HEIGHT} Z`}
                  fill={`url(#${id}-right)`}
                />
              </g>
              <path
                d={`M0 0.5 L${WIDTH / 2} ${SIDE_APEX} M${WIDTH} 0.5 L${WIDTH / 2} ${SIDE_APEX}`}
                fill="none"
                strokeWidth={0.5}
                strokeOpacity={0.6}
                style={{ stroke: "var(--we-edge)" }}
              />
              <path
                d={`M-2 ${HEIGHT} L${WIDTH / 2 - 5} ${BOTTOM_APEX + 3} Q${WIDTH / 2} ${BOTTOM_APEX} ${WIDTH / 2 + 5} ${BOTTOM_APEX + 3} L${WIDTH + 2} ${HEIGHT} Z`}
                fill={`url(#${id}-bottom)`}
                filter={`url(#${id}-fold)`}
              />
              <path
                d={`M0 ${HEIGHT - 0.5} L${WIDTH / 2 - 5} ${BOTTOM_APEX + 3.5} Q${WIDTH / 2} ${BOTTOM_APEX + 0.5} ${WIDTH / 2 + 5} ${BOTTOM_APEX + 3.5} L${WIDTH} ${HEIGHT - 0.5}`}
                fill="none"
                strokeWidth={0.75}
                style={{ stroke: "var(--we-edge)" }}
              />
              <rect width={WIDTH} height={HEIGHT} fill={`url(#${id}-light)`} />
              <rect
                width={WIDTH}
                height={HEIGHT}
                filter={`url(#${id}-grain)`}
                opacity={0.06}
                style={{ mixBlendMode: "overlay" }}
              />
            </svg>
          </div>
        </motion.div>

        {/* the field's shadow on the envelope stays level with the field, clipped to the tilted outline */}
        <motion.div
          initial={false}
          animate={{ opacity: success ? 0 : 1 }}
          transition={motionOf({ duration: 0.35 })}
          className="pointer-events-none absolute"
          style={{
            inset: -BLEED,
            y: slotY,
            backgroundImage: slotShade,
            clipPath: slotClip,
          }}
        />
      </motion.div>

      <motion.div
        data-slot="waitlist-envelope-field"
        initial={false}
        animate={
          success
            ? { opacity: 0, y: 8, scale: 0.98, filter: "blur(8px)" }
            : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
        }
        transition={motionOf({
          duration: FIELD_SECONDS,
          ease: EASE_OUT_QUINT,
          delay: success ? 0.06 : 0,
        })}
        inert={success}
        className="absolute inset-x-0 top-[190px] z-10"
      >
        <div ref={shakeScope}>
          <motion.div
            data-slot="waitlist-envelope-rim"
            className="relative rounded-[10px] p-px shadow-[0_1px_1px_rgba(0,0,0,0.08),0_14px_30px_-12px_rgba(0,0,0,0.35)] dark:shadow-[0_1px_1px_rgba(0,0,0,0.6),0_18px_36px_-12px_rgba(0,0,0,0.8)]"
            style={{ backgroundImage: rim }}
          >
            {/* the same moving metal, recolored, so a valid or wrong email tints the rim instead of drawing a border */}
            <motion.div
              aria-hidden
              initial={false}
              animate={{
                opacity: tone ? 1 : 0,
                boxShadow: tone
                  ? `0 0 16px -4px ${tone}59`
                  : `0 0 0px 0px ${VALID}00`,
              }}
              transition={motionOf({ duration: 0.35, ease: EASE_OUT_QUINT })}
              className={cn(
                "pointer-events-none absolute inset-0 rounded-[10px]",
                error
                  ? "[--wt-dim:var(--wr-dim)] [--wt-edge:var(--wr-edge)] [--wt-shine:var(--wr-shine)]"
                  : "[--wt-dim:var(--wg-dim)] [--wt-edge:var(--wg-edge)] [--wt-shine:var(--wg-shine)]",
              )}
              style={{ backgroundImage: tintedRim }}
            />
            <form
              noValidate
              onSubmit={handleSubmit}
              onFocus={() => setFocused(true)}
              onBlur={(event) => {
                if (
                  !event.currentTarget.contains(event.relatedTarget as Node)
                ) {
                  setFocused(false);
                }
              }}
              className="relative flex h-12 items-center gap-2 rounded-[9px] pl-4 pr-2 font-runde text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(0,0,0,0.04)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),inset_0_-1px_0_rgba(0,0,0,0.5)]"
              style={{
                background:
                  "linear-gradient(180deg, var(--wf-bg-a), var(--wf-bg-b))",
              }}
            >
              <motion.div
                initial={false}
                animate={
                  success
                    ? { y: -18, opacity: 0, filter: "blur(4px)" }
                    : { y: 0, opacity: 1, filter: "blur(0px)" }
                }
                transition={motionOf({
                  duration: FIELD_SECONDS,
                  ease: EASE_OUT_QUINT,
                })}
                className="flex min-w-0 flex-1"
              >
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  spellCheck={false}
                  value={email}
                  placeholder={placeholder}
                  aria-label={placeholder}
                  aria-invalid={error}
                  readOnly={pending}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (error) setStatus("idle");
                  }}
                  // the endless background delay keeps chrome's autofill fill from ever painting in
                  className="min-w-0 flex-1 bg-transparent font-medium tracking-[-0.01em] text-black caret-black outline-none [transition:opacity_200ms,background-color_0s_600000s] placeholder:font-normal placeholder:text-black/40 read-only:opacity-60 selection:bg-black/10 autofill:[-webkit-text-fill-color:currentColor] dark:text-white dark:caret-white dark:placeholder:text-white/35 dark:selection:bg-white/15"
                />
              </motion.div>
              <motion.button
                type="submit"
                disabled={pending}
                aria-busy={pending}
                whileHover={reduceMotion || pending ? undefined : { y: -0.5 }}
                whileTap={reduceMotion ? undefined : { scale: 0.97, y: 0.5 }}
                transition={KEY_SPRING}
                data-slot="waitlist-envelope-button"
                className="relative flex h-8 shrink-0 items-center overflow-hidden rounded-[6px] px-3 font-runde text-[13px] font-semibold tracking-[-0.01em] outline-none transition-[filter] hover:brightness-110 focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-1 disabled:cursor-default disabled:hover:brightness-100 dark:focus-visible:ring-white/30 dark:focus-visible:ring-offset-[#151517] shadow-[0_0_0_0.5px_rgba(0,0,0,0.5),0_1px_1px_rgba(0,0,0,0.2),0_3px_8px_-2px_rgba(0,0,0,0.35)] dark:shadow-[0_0_0_0.5px_rgba(0,0,0,0.8),0_1px_1px_rgba(0,0,0,0.6),0_4px_10px_-2px_rgba(0,0,0,0.7)]"
                style={{
                  background:
                    "linear-gradient(180deg, var(--wb-a), var(--wb-b))",
                  color: "var(--wb-text)",
                }}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[6px] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(0,0,0,0.3)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(0,0,0,0.18)]"
                />
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={{
                    x: ready && !reduceMotion ? ["-160%", "260%"] : "-160%",
                  }}
                  transition={{
                    duration: 1.1,
                    ease: EASE_IN_OUT_CUBIC,
                    repeat: ready && !reduceMotion ? Infinity : 0,
                    repeatDelay: 1.6,
                  }}
                  className="pointer-events-none absolute inset-y-0 left-0 w-1/2 -skew-x-12"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, var(--wb-sweep), transparent)",
                  }}
                />
                {/* both labels share one cell, so the button keeps its width when the label swaps */}
                <span className="relative grid justify-items-center">
                  {[buttonLabel, pendingLabel].map((label, index) => {
                    const shown = (index === 1) === pending;
                    return (
                      <motion.span
                        key={index}
                        aria-hidden={!shown}
                        initial={false}
                        animate={
                          shown
                            ? { opacity: 1, y: 0, filter: "blur(0px)" }
                            : {
                                opacity: 0,
                                y: index === 1 ? 6 : -6,
                                filter: "blur(2px)",
                              }
                        }
                        transition={motionOf({
                          duration: 0.2,
                          ease: EASE_OUT_QUINT,
                        })}
                        className="col-start-1 row-start-1 whitespace-nowrap"
                      >
                        {label}
                      </motion.span>
                    );
                  })}
                </span>
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={{
                    width: ready || pending ? 14 : 0,
                    marginLeft: ready || pending ? 6 : 0,
                  }}
                  transition={motionOf(KEY_SPRING)}
                  className="relative grid h-3.5 shrink-0 place-items-center"
                >
                  <motion.svg
                    viewBox="0 0 16 16"
                    initial={false}
                    animate={{
                      opacity: ready ? 1 : 0,
                      x: ready ? 0 : pending ? 6 : -6,
                    }}
                    transition={motionOf({
                      duration: 0.2,
                      ease: EASE_OUT_QUINT,
                    })}
                    className="col-start-1 row-start-1 size-3.5"
                  >
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </motion.svg>
                  <motion.svg
                    viewBox="0 0 16 16"
                    initial={false}
                    animate={{
                      opacity: pending ? 1 : 0,
                      scale: pending ? 1 : 0.6,
                      rotate: pending && !reduceMotion ? [0, 360] : 0,
                    }}
                    transition={{
                      opacity: motionOf({
                        duration: 0.2,
                        ease: EASE_OUT_QUINT,
                      }),
                      scale: motionOf({ duration: 0.2, ease: EASE_OUT_QUINT }),
                      rotate: pending
                        ? { duration: 0.75, ease: "linear", repeat: Infinity }
                        : { duration: 0 },
                    }}
                    className="col-start-1 row-start-1 size-3.5"
                  >
                    <circle
                      cx="8"
                      cy="8"
                      r="5.75"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity={0.25}
                      strokeWidth={1.75}
                    />
                    <path
                      d="M8 2.25 A5.75 5.75 0 0 1 13.75 8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.75}
                      strokeLinecap="round"
                    />
                  </motion.svg>
                </motion.span>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </motion.div>

      <p
        aria-hidden
        data-slot="waitlist-envelope-caption"
        className="pointer-events-none absolute inset-x-0 top-[278px] text-center text-sm tracking-tight text-black/55 dark:text-white/55"
      >
        <Reveal
          text={successDescription}
          show={opened}
          delay={CAPTION_DELAY}
          reduce={reduceMotion}
        />
      </p>

      <p role="status" className="sr-only">
        {success ? `${successTitle} ${successDescription}` : ""}
      </p>
    </div>
  );
}

export default WaitlistEnvelope;

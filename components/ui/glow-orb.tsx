"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";

export type GlowOrbState = "idle" | "listening" | "thinking" | "speaking";

export type GlowOrbProps = ComponentProps<"div"> & {
  state?: GlowOrbState;
  level?: number;
  size?: number;
  colors?: string[];
  rim?: string;
  labels?: Partial<Record<GlowOrbState, string>>;
};

const STATES: GlowOrbState[] = ["idle", "listening", "thinking", "speaking"];

const LABELS: Record<GlowOrbState, string> = {
  idle: "Idle",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const DEFAULT_COLORS = ["#ff9a2e", "#ffe83d", "#ff5fb4"];
const DEFAULT_RIM = "#ff5a0a";

// the first lobe sits up and to the left, the rest spread evenly clockwise
const FIRST_LOBE = (-110 * Math.PI) / 180;

const AURA = 1.5;
const LOBE = 1.25;
const RIM = 1.06;

// alpha noise used as a mask, so the grain works on any background
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 1.8 0 0 0 -0.35'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>",
)}")`;

// the orb's edge sits at 40% of the masked box, which is 2.5 orbs wide
const CORE = "radial-gradient(circle closest-side, #000 42%, transparent 64%)";

const ATTACK = 0.25;
const RELEASE = 0.07;
const BLEND = 0.06;

type Params = {
  spin: number;
  spread: number;
  bloom: number;
  glow: number;
  orb: number;
  // 1 bunches every lobe into one arc that chases its own tail
  gather: number;
};

type Frame = {
  aura: CSSProperties;
  rim: CSSProperties;
  orb: CSSProperties;
  lobes: CSSProperties[];
};

// products of raised sines, so the envelope never has a corner that reads as a snap
function listeningEnvelope(t: number) {
  const slow = 0.5 + 0.5 * Math.sin(t * 0.62 + 0.4);
  const fast = 0.5 + 0.5 * Math.sin(t * 1.9 + 1.1);
  return 0.2 + 0.8 * (0.45 + 0.55 * slow) * fast;
}

function speakingEnvelope(t: number) {
  const syllable = 0.5 + 0.5 * Math.sin(t * 7.1);
  const phrase = 0.5 + 0.5 * Math.sin(t * 1.9 + 0.8);
  return 0.12 + 0.88 * syllable * (0.35 + 0.65 * phrase);
}

function paramsFor(state: GlowOrbState, amp: number, t: number): Params {
  if (state === "listening") {
    return {
      spin: 0.4,
      spread: 0.14 + 0.2 * amp,
      bloom: 0.82 + 0.3 * amp,
      glow: 0.8 + 0.2 * amp,
      orb: 1,
      gather: 0,
    };
  }
  if (state === "thinking") {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    return {
      spin: 3.4,
      spread: 0.36,
      bloom: 0.95,
      glow: 0.9 + 0.1 * pulse,
      orb: 0.975 + 0.012 * pulse,
      gather: 1,
    };
  }
  if (state === "speaking") {
    return {
      spin: 0.3,
      spread: 0.06,
      bloom: 0.78 + 0.4 * amp,
      glow: 0.7 + 0.3 * amp,
      orb: 0.985 + 0.045 * amp,
      gather: 0,
    };
  }
  const breath = Math.sin(t * 0.9);
  return {
    spin: 0.12,
    spread: 0.12 + 0.02 * breath,
    bloom: 0.95 + 0.04 * breath,
    glow: 0.65,
    orb: 1,
    gather: 0,
  };
}

function frameFor(
  p: Params,
  rotation: number,
  t: number,
  size: number,
  lobes: number,
): Frame {
  return {
    aura: {
      transform: `rotate(${-rotation * 0.5}rad) scale(${p.bloom})`,
      opacity: 0.3 * p.glow,
    },
    rim: {
      transform: `rotate(${rotation}rad) scale(${1 + (p.bloom - 0.9) * 0.25})`,
      opacity: 0.9 * p.glow,
    },
    orb: { transform: `scale(${p.orb})` },
    lobes: Array.from({ length: lobes }, (_, i) => {
      const loose = 1 - p.gather;
      const angle =
        FIRST_LOBE +
        (i / lobes) * Math.PI * 2 * loose -
        i * 0.45 * p.gather +
        rotation +
        0.35 * loose * Math.sin(t * 0.5 + i * 2.1);
      const r = p.spread * size * (1 + 0.12 * Math.sin(t * 0.8 + i * 1.7));
      return {
        transform: `translate(${Math.cos(angle) * r}px, ${Math.sin(angle) * r}px) scale(${p.bloom})`,
        opacity: 0.85 * p.glow * (1 - 0.25 * i * p.gather),
      };
    }),
  };
}

function blend(weights: Record<GlowOrbState, number>, amp: number, t: number) {
  const out: Params = {
    spin: 0,
    spread: 0,
    bloom: 0,
    glow: 0,
    orb: 0,
    gather: 0,
  };
  for (const s of STATES) {
    const w = weights[s];
    if (w < 0.001) continue;
    const p = paramsFor(s, amp, t);
    out.spin += p.spin * w;
    out.spread += p.spread * w;
    out.bloom += p.bloom * w;
    out.glow += p.glow * w;
    out.orb += p.orb * w;
    out.gather += p.gather * w;
  }
  return out;
}

function disc(diameter: number, blur: number): CSSProperties {
  return {
    position: "absolute",
    left: "50%",
    top: "50%",
    width: diameter,
    height: diameter,
    marginLeft: -diameter / 2,
    marginTop: -diameter / 2,
    borderRadius: "50%",
    filter: blur ? `blur(${blur}px)` : undefined,
    willChange: "transform, opacity",
  };
}

// lobe colors land at their own lobe's angle on the rim, rim color between them
function rimGradient(rim: string, colors: string[]) {
  const stops = colors.flatMap((c, i) => {
    const at =
      ((FIRST_LOBE * 180) / Math.PI + 90 + (i * 360) / colors.length + 360) %
      360;
    const gap = 180 / colors.length;
    return [
      `${rim} ${at - gap}deg`,
      `color-mix(in oklab, ${rim} 45%, ${c}) ${at}deg`,
      `${rim} ${at + gap}deg`,
    ];
  });
  return `conic-gradient(from 0deg, ${rim}, ${stops.join(", ")}, ${rim})`;
}

export function GlowOrb({
  state = "idle",
  level,
  size = 200,
  colors = DEFAULT_COLORS,
  rim = DEFAULT_RIM,
  labels,
  className,
  style,
  children,
  ...props
}: GlowOrbProps) {
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS;
  const auraRef = useRef<HTMLDivElement>(null);
  const rimRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const lobeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stateRef = useRef(state);
  const levelRef = useRef(level);
  const redrawRef = useRef<(() => void) | null>(null);

  // computed once so re-renders never fight the transforms the loop writes
  const [initial] = useState(() =>
    frameFor(paramsFor(state, 0, 0), 0, 0, size, palette.length),
  );

  useEffect(() => {
    stateRef.current = state;
    levelRef.current = level;
    redrawRef.current?.();
  }, [state, level]);

  useEffect(() => {
    const write = (f: Frame) => {
      if (auraRef.current) Object.assign(auraRef.current.style, f.aura);
      if (rimRef.current) Object.assign(rimRef.current.style, f.rim);
      if (orbRef.current) Object.assign(orbRef.current.style, f.orb);
      f.lobes.forEach((s, i) => {
        const el = lobeRefs.current[i];
        if (el) Object.assign(el.style, s);
      });
    };

    // a non-finite level would stick in the smoother forever
    const levelAt = (current: GlowOrbState, t: number) => {
      const v = levelRef.current;
      if (v !== undefined && Number.isFinite(v))
        return Math.min(1, Math.max(0, v));
      if (current === "listening") return listeningEnvelope(t);
      if (current === "speaking") return speakingEnvelope(t);
      return 0.3;
    };

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduce) {
      redrawRef.current = () => {
        const current = stateRef.current;
        const v = levelRef.current;
        const amp =
          v !== undefined && Number.isFinite(v)
            ? Math.min(1, Math.max(0, v))
            : 0.5;
        write(frameFor(paramsFor(current, amp, 0), 0, 0, size, palette.length));
      };
      redrawRef.current();
      return () => {
        redrawRef.current = null;
      };
    }

    const weights: Record<GlowOrbState, number> = {
      idle: 0,
      listening: 0,
      thinking: 0,
      speaking: 0,
    };
    weights[stateRef.current] = 1;

    let t = 0;
    let rotation = 0;
    let amp = 0;
    let last = performance.now();
    let raf = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      const current = stateRef.current;
      const target = levelAt(current, t);
      const rate = target > amp ? ATTACK : RELEASE;
      amp += (target - amp) * (1 - Math.pow(1 - rate, dt * 60));

      // per-state weights, so a change mid-blend starts from what is on screen
      const step = 1 - Math.pow(1 - BLEND, dt * 60);
      for (const s of STATES) {
        weights[s] += ((s === current ? 1 : 0) - weights[s]) * step;
      }

      const p = blend(weights, amp, t);
      rotation += p.spin * dt;
      write(frameFor(p, rotation, t, size, palette.length));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => cancelAnimationFrame(raf);
    // state stays out of the deps on purpose: the loop retargets, it never restarts
  }, [size, palette.length]);

  return (
    <div
      data-slot="glow-orb"
      data-state={state}
      className={cn("relative isolate shrink-0", className)}
      style={{ width: size, height: size, ...style }}
      {...props}
    >
      <div
        aria-hidden
        className="absolute"
        style={{
          // blur spills past the aura, and the mask clips anything outside this box
          inset: -size * 0.75,
          // solid core near the orb, and only noise further out, so the fade turns grainy
          maskImage: `${CORE}, ${GRAIN}`,
          WebkitMaskImage: `${CORE}, ${GRAIN}`,
          maskSize: "100% 100%, 160px",
          WebkitMaskSize: "100% 100%, 160px",
          maskRepeat: "no-repeat, repeat",
          WebkitMaskRepeat: "no-repeat, repeat",
        }}
      >
        <div
          ref={auraRef}
          aria-hidden
          style={{
            ...disc(size * AURA, size * 0.16),
            ...initial.aura,
            background: `conic-gradient(from 0deg, ${[...palette, rim, palette[0]].join(", ")})`,
          }}
        />
        {palette.map((color, i) => (
          <div
            key={i}
            ref={(el) => {
              lobeRefs.current[i] = el;
            }}
            aria-hidden
            style={{
              ...disc(size * LOBE, size * 0.1),
              ...initial.lobes[i],
              background: `radial-gradient(circle closest-side, ${color} 0%, ${color} 50%, transparent 100%)`,
            }}
          />
        ))}
        <div
          ref={rimRef}
          aria-hidden
          style={{
            ...disc(size * RIM, size * 0.025),
            ...initial.rim,
            background: rimGradient(rim, palette),
          }}
        />
      </div>
      <div
        ref={orbRef}
        style={{
          ...disc(size, 0),
          ...initial.orb,
          background:
            "radial-gradient(circle at 50% 32%, #ffffff 0%, #ffffff 58%, #f7f5f3 100%)",
          boxShadow: `inset 0 ${-size * 0.02}px ${size * 0.06}px color-mix(in oklab, ${rim} 10%, transparent)`,
        }}
        className="flex items-center justify-center text-neutral-900"
      >
        {children}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {labels?.[state] ?? LABELS[state]}
      </span>
    </div>
  );
}

export default GlowOrb;

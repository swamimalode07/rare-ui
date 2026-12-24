"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";

// one cell is 100 units, and every length below is in the same units
const CELL = 100;
// half of a side, as [along the edge, away from it]; the other half mirrors it
const KNOB = [
  [-20, -4],
  [-11, -2.6],
  [-5.5, -1.7],
  [-5.5, 3.5],
  [-8, 8.5],
  [-12, 16],
  [-8.5, 24],
  [0, 24],
] as const;
// where a side starts to bend, measured from its corner
const BEND = 14;
const CORNER = 3;
const BLEED = 32;
const MARGIN = 50;
const TOP = 28;
const RAIL = 19;
const TRAY_GAP = 50;
const TRAY_PITCH = 76;
const TRAY_SCALE = 0.56;
const HELD_SCALE = 1.05;
const THICK = 3;
const SHOW_FIRST = 700;
const SNAP = 38;
const TAP_SLOP = 4;

const MOVE = { type: "spring", stiffness: 320, damping: 30 } as const;
const CLICK_IN = { type: "spring", stiffness: 520, damping: 30 } as const;
const LIFT = { type: "spring", stiffness: 480, damping: 32 } as const;
const DEAL = { type: "spring", stiffness: 150, damping: 19 } as const;
const RETURN = { type: "spring", stiffness: 210, damping: 21 } as const;
const SWING = { type: "spring", stiffness: 180, damping: 16 } as const;
const INSTANT: Transition = { duration: 0 };

type Point = { x: number; y: number };
// which way the knob points, and how far it sits from the middle of the edge
type Edge = { way: number; shift: number };
type Edges = { top: Edge; right: Edge; bottom: Edge; left: Edge };

export type JigsawProps = Omit<ComponentProps<"div">, "children"> & {
  image: string;
  alt: string;
  rows?: number;
  cols?: number;
  seed?: number;
  guide?: boolean;
  sound?: boolean;
  defaultPlaced?: number[];
  onPlace?: (placed: number[], total: number) => void;
  onComplete?: () => void;
};

type Voice = {
  length: number;
  // frequency, level, decay in seconds
  partials: [number, number, number][];
  noise?: { level: number; cutoff: number; decay: number };
};

const VOICES = {
  lift: {
    length: 0.09,
    partials: [[430, 0.25, 0.012]],
    noise: { level: 1.6, cutoff: 1700, decay: 0.016 },
  },
  snap: {
    length: 0.08,
    partials: [[1280, 0.35, 0.007], [690, 0.8, 0.012]],
    noise: { level: 1.8, cutoff: 3200, decay: 0.004 },
  },
  seat: {
    length: 0.26,
    partials: [[172, 1, 0.05], [318, 0.45, 0.032], [540, 0.18, 0.016]],
    noise: { level: 1.4, cutoff: 750, decay: 0.012 },
  },
  knock: {
    length: 0.22,
    partials: [[128, 1, 0.045], [207, 0.55, 0.03]],
    noise: { level: 1.8, cutoff: 480, decay: 0.011 },
  },
  bar: {
    length: 0.9,
    partials: [[523.25, 1, 0.22], [2093, 0.22, 0.05], [5190, 0.05, 0.016]],
    noise: { level: 0.5, cutoff: 1400, decay: 0.004 },
  },
} satisfies Record<string, Voice>;

function render(context: AudioContext, { length, partials, noise }: Voice) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(length * rate), rate);
  const data = buffer.getChannelData(0);
  const smooth = noise ? 1 - Math.exp((-2 * Math.PI * noise.cutoff) / rate) : 0;
  let low = 0;
  let peak = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    let v = 0;
    for (const [frequency, level, decay] of partials) {
      v += Math.sin(2 * Math.PI * frequency * t) * level * Math.exp(-t / decay);
    }
    if (noise) {
      low += (Math.random() * 2 - 1 - low) * smooth;
      v += low * noise.level * Math.exp(-t / noise.decay);
    }
    // a hard edge at either end is heard as a cheap click
    data[i] = v * Math.min(1, t / 0.0008, (length - t) / (length * 0.25));
    peak = Math.max(peak, Math.abs(data[i]));
  }
  for (let i = 0; i < data.length; i++) data[i] *= 0.9 / peak;
  return buffer;
}

function createSounds() {
  let context: AudioContext | null = null;
  let output: GainNode;
  const takes = new Map<string, AudioBuffer>();

  const play = async (notes: [voice: keyof typeof VOICES, after: number, level: number, pitch?: number][]) => {
    const asked = performance.now();
    // before the first click or key press the browser would only refuse it
    if (!context && navigator.userActivation?.hasBeenActive !== false) {
      context = new AudioContext({ latencyHint: "interactive" });
      output = new GainNode(context, { gain: 0.5 });
      output
        .connect(new DynamicsCompressorNode(context, { threshold: -12, ratio: 6, attack: 0.002, release: 0.1 }))
        .connect(context.destination);
      for (const [name, voice] of Object.entries<Voice>(VOICES)) takes.set(name, render(context, voice));
    }
    if (!context) return;
    if (context.state !== "running") await context.resume().catch(() => {});
    // a sound that had to wait would no longer match what is on screen
    if (context.state !== "running" || performance.now() - asked > 150) return;
    for (const [voice, after, level, pitch = 1] of notes) {
      const source = new AudioBufferSourceNode(context, {
        buffer: takes.get(voice),
        playbackRate: pitch * (1 + (Math.random() - 0.5) * 0.05 * (voice === "bar" ? 0 : 1)),
      });
      source.connect(new GainNode(context, { gain: level })).connect(output);
      source.start(context.currentTime + after);
    }
  };

  return {
    lift: () => play([["lift", 0, 0.3]]),
    // a little higher with every piece, so the puzzle seems to tighten
    fit: (progress: number) =>
      play([
        ["snap", 0.05, 0.5, 1 + progress * 0.2],
        ["seat", 0.075, 0.9, 1 + progress * 0.2],
      ]),
    wrong: () =>
      play([
        ["knock", 0.06, 0.75],
        ["knock", 0.19, 0.45, 0.88],
      ]),
    deal: (count: number) =>
      play(
        Array.from({ length: count }, (_, i) => [
          "lift",
          dealDelay(i, count) + 0.03,
          0.16 + Math.random() * 0.12,
          0.85 + Math.random() * 0.4,
        ]),
      ),
    finish: () =>
      play([1, 1.25, 1.5, 2].map((pitch, i) => ["bar", 0.42 + i * 0.1, 0.32, pitch])),
    close: () => void context?.close(),
  };
}

// a big puzzle is dealt faster, so the wait stays about the same
const dealDelay = (spot: number, count: number) => (spot / count) * 0.5;

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

// seeded, so the server and the browser cut and shuffle the same puzzle
function random(seed: number) {
  let s = (seed * 2654435761) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cut(rows: number, cols: number, seed: number) {
  const next = random(seed);
  const flat: Edge = { way: 0, shift: 0 };
  const knob = (): Edge => ({
    way: next() > 0.5 ? 1 : -1,
    shift: Math.round((next() - 0.5) * 18),
  });
  const across = (edge: Edge): Edge => ({ way: -edge.way, shift: edge.shift });
  const count = rows * cols;
  const right = Array.from({ length: count }, knob);
  const bottom = Array.from({ length: count }, knob);

  const edges: Edges[] = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols);
    const col = i % cols;
    return {
      top: row === 0 ? flat : across(bottom[i - cols]),
      right: col === cols - 1 ? flat : right[i],
      bottom: row === rows - 1 ? flat : bottom[i],
      left: col === 0 ? flat : across(right[i - 1]),
    };
  });

  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const tilt = Array.from({ length: count }, () => Math.round((next() - 0.5) * 26));
  const stray = Array.from({ length: count }, () => ({
    x: (next() - 0.5) * 8,
    y: (next() - 0.5) * 12,
  }));
  return { edges, order, tilt, stray };
}

function side(from: Point, to: Point, { way, shift }: Edge) {
  if (!way) return `L${to.x} ${to.y}`;
  const dx = Math.sign(to.x - from.x);
  const dy = Math.sign(to.y - from.y);
  const mid = {
    x: (from.x + to.x) / 2 + Math.abs(dx) * shift,
    y: (from.y + to.y) / 2 + Math.abs(dy) * shift,
  };
  const at = (along: number, out: number) =>
    `${(mid.x + dx * along + dy * out * way).toFixed(2)} ${(mid.y + dy * along - dx * out * way).toFixed(2)}`;
  const rise = KNOB.map(([along, out]) => at(along, out));
  const fall = KNOB.slice(0, -1).map(([along, out]) => at(-along, out)).reverse();
  const leave = `${from.x + dx * BEND} ${from.y + dy * BEND}`;
  const arrive = `${to.x - dx * BEND} ${to.y - dy * BEND}`;
  return `L${from.x} ${from.y}C${[leave, ...rise, ...fall, arrive].join(" ")} ${to.x} ${to.y}`;
}

function outline({ top, right, bottom, left }: Edges) {
  const a = CORNER;
  const b = CELL - CORNER;
  const c = CELL;
  return [
    `M${a} 0`,
    side({ x: a, y: 0 }, { x: b, y: 0 }, top),
    `Q${c} 0 ${c} ${a}`,
    side({ x: c, y: a }, { x: c, y: b }, right),
    `Q${c} ${c} ${b} ${c}`,
    side({ x: b, y: c }, { x: a, y: c }, bottom),
    `Q0 ${c} 0 ${b}`,
    side({ x: 0, y: b }, { x: 0, y: a }, left),
    `Q0 0 ${a} 0Z`,
  ].join("");
}

// each inner cut is drawn once, or the dashes of two neighbours would fill each other in
function cuts(edges: Edges[], rows: number, cols: number) {
  const lines: string[] = [];
  edges.forEach((edge, i) => {
    const x = (i % cols) * CELL;
    const y = Math.floor(i / cols) * CELL;
    if (edge.right.way) {
      const from = { x: x + CELL, y };
      lines.push(`M${from.x} ${from.y}${side(from, { x: from.x, y: y + CELL }, edge.right)}`);
    }
    if (edge.bottom.way) {
      const from = { x: x + CELL, y: y + CELL };
      lines.push(`M${from.x} ${from.y}${side(from, { x, y: from.y }, edge.bottom)}`);
    }
  });
  return lines.join("");
}

function layout(rows: number, cols: number) {
  const count = rows * cols;
  const width = Math.max(cols * CELL + MARGIN * 2, TRAY_PITCH * 4);
  const perRow = Math.min(count, Math.floor((width - 4) / TRAY_PITCH));
  const trayRows = Math.ceil(count / perRow);
  const board = { x: (width - cols * CELL) / 2, y: TOP };
  const trayTop = TOP + rows * CELL + TRAY_GAP;
  return {
    width,
    height: trayTop + trayRows * TRAY_PITCH,
    board,
    slot: (i: number): Point => ({
      x: board.x + ((i % cols) + 0.5) * CELL,
      y: board.y + (Math.floor(i / cols) + 0.5) * CELL,
    }),
    tray: (place: number): Point => {
      const row = Math.floor(place / perRow);
      const inRow = row === trayRows - 1 ? count - row * perRow : perRow;
      return {
        x: width / 2 + ((place % perRow) - (inRow - 1) / 2) * TRAY_PITCH,
        y: trayTop + (row + 0.5) * TRAY_PITCH,
      };
    },
  };
}

type Layout = ReturnType<typeof layout>;

function Piece({
  index,
  total,
  path,
  image,
  broken,
  cols,
  rows,
  home,
  tilt,
  target,
  placed,
  waiting,
  delay,
  held,
  misses,
  solved,
  stageRef,
  stageWidth,
  buttonRef,
  onGrab,
  onHover,
  onDrop,
  onTap,
  onActivate,
  onKeyDown,
  onBlur,
  helpId,
}: {
  index: number;
  total: number;
  path: string;
  image: string;
  broken: boolean;
  cols: number;
  rows: number;
  home: Point;
  tilt: number;
  target: Point | null;
  placed: boolean;
  waiting: boolean;
  delay: number;
  held: boolean;
  misses: number;
  solved: boolean;
  stageRef: RefObject<HTMLDivElement | null>;
  stageWidth: number;
  buttonRef: (el: HTMLDivElement | null) => void;
  onGrab: () => void;
  onHover: (center: Point) => void;
  onDrop: (center: Point | null) => "fits" | "away" | Point;
  onTap: () => void;
  onActivate: () => void;
  onKeyDown: (e: ReactKeyboardEvent) => void;
  onBlur: (e: ReactFocusEvent) => void;
  helpId: string;
}) {
  const clipId = useId();
  const reduced = useReducedMotion() ?? false;
  const rest = target ?? home;
  const lifted = target !== null;

  const x = useMotionValue(rest.x);
  const y = useMotionValue(rest.y);
  // the point the piece hangs from, measured from its middle
  const ax = useMotionValue(0);
  const ay = useMotionValue(0);
  const scale = useMotionValue(lifted ? 1 : TRAY_SCALE);
  const rotate = useMotionValue(lifted ? 0 : tilt);
  const warn = useMotionValue(0);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{
    id: number;
    x: number;
    time: number;
    from: Point;
    moved: boolean;
    wasHeld: boolean;
  } | null>(null);
  const run = useRef(0);
  const flung = useRef<Point>(undefined);
  const swing = useRef<ReturnType<typeof setTimeout>>(undefined);

  const transform = useTransform(
    [x, y, ax, ay, scale, rotate],
    ([px, py, pax, pay, s, r]: number[]) =>
      `translate(calc(${px} * var(--u)), calc(${py} * var(--u))) rotate(${r}deg) scale(${s}) translate(calc(${-pax} * var(--u)), calc(${-pay} * var(--u)))`,
  );

  const center = (): Point => {
    const a = (rotate.get() * Math.PI) / 180;
    const s = scale.get();
    const dx = ax.get() * s;
    const dy = ay.get() * s;
    return {
      x: x.get() - (dx * Math.cos(a) - dy * Math.sin(a)),
      y: y.get() - (dx * Math.sin(a) + dy * Math.cos(a)),
    };
  };

  const settle = (to: Point, up: boolean, spring: Transition = MOVE, velocity?: Point, after = 0) => {
    run.current += 1;
    const how = (v?: number): Transition =>
      reduced ? INSTANT : ({ ...spring, delay: after, ...(v !== undefined && { velocity: v }) } as Transition);
    animate(x, to.x, how(velocity?.x));
    animate(y, to.y, how(velocity?.y));
    animate(scale, up ? 1 : TRAY_SCALE, how());
    animate(rotate, up ? 0 : tilt, how());
  };

  // comes to rest askew on top of the slot and shakes its head
  const jam = (at: Point, then: () => void) => {
    const mine = (run.current += 1);
    const lean = at.x < x.get() ? -1 : 1;
    animate(warn, [0, 1, 1, 0], { duration: 0.75, times: [0, 0.1, 0.6, 1] });
    animate(y, at.y, { duration: 0.12, ease: "easeOut" });
    animate(scale, 0.98, { duration: 0.12, ease: "easeOut" });
    animate(rotate, [rotate.get(), lean * 5, lean * 3, lean * 4.5, lean * 4], { duration: 0.44 });
    animate(x, [x.get(), at.x + 5, at.x - 5, at.x + 3.5, at.x - 1.5, at.x], {
      duration: 0.44,
      ease: "easeInOut",
    }).then(() => {
      if (run.current === mine) then();
    });
  };

  const toss = () => {
    settle(home, false, RETURN, { x: 0, y: -900 });
  };

  const key = `${rest.x}:${rest.y}:${lifted}`;
  const settledOn = useRef(key);
  const waited = useRef(waiting);
  useEffect(() => {
    const dealing = waited.current && !waiting;
    waited.current = waiting;
    if (settledOn.current === key) return;
    settledOn.current = key;
    if (drag.current) return;
    if (dealing) {
      settle(rest, lifted, DEAL, { x: 0, y: -420 }, delay);
      return;
    }
    settle(rest, lifted, placed ? CLICK_IN : MOVE, flung.current);
    flung.current = undefined;
  });

  const locate = (e: ReactPointerEvent) => {
    const box = stageRef.current!.getBoundingClientRect();
    const unit = box.width / stageWidth;
    return { x: (e.clientX - box.left) / unit, y: (e.clientY - box.top) / unit };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (placed || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    run.current += 1;
    for (const value of [x, y, scale, rotate]) value.stop();

    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      time: e.timeStamp,
      from: { x: e.clientX, y: e.clientY },
      moved: false,
      wasHeld: held,
    };
    const p = locate(e);
    const c = center();
    const a = (-rotate.get() * Math.PI) / 180;
    const dx = (p.x - c.x) / scale.get();
    const dy = (p.y - c.y) / scale.get();
    // hang it from the finger, so growing and swinging never pull it out from under the pointer
    ax.jump(dx * Math.cos(a) - dy * Math.sin(a));
    ay.jump(dx * Math.sin(a) + dy * Math.cos(a));
    x.jump(p.x);
    y.jump(p.y);
    animate(scale, HELD_SCALE, reduced ? INSTANT : LIFT);
    animate(rotate, 0, reduced ? INSTANT : SWING);
    setDragging(true);
    onGrab();
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - d.from.x, e.clientY - d.from.y) > TAP_SLOP) d.moved = true;
    const p = locate(e);
    x.set(p.x);
    y.set(p.y);
    const elapsed = Math.max(e.timeStamp - d.time, 1);
    if (!reduced && elapsed > 30) {
      const speed = (e.clientX - d.x) / elapsed;
      animate(rotate, clamp(speed * 12, -16, 16), SWING);
      d.x = e.clientX;
      d.time = e.timeStamp;
    }
    clearTimeout(swing.current);
    if (!reduced) swing.current = setTimeout(() => drag.current && animate(rotate, 0, SWING), 80);
    onHover(center());
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    const at = center();
    const velocity = { x: x.getVelocity(), y: y.getVelocity() };
    x.jump(at.x);
    y.jump(at.y);
    ax.jump(0);
    ay.jump(0);
    // tapping a piece that is already over a slot lets go of it there
    if (e.type !== "pointercancel" && !d.moved && !d.wasHeld) {
      onDrop(null);
      onTap();
      return;
    }
    const result = onDrop(e.type === "pointercancel" ? null : at);
    // the slot becomes the new target, so the effect above clicks it in
    if (result === "fits") {
      flung.current = velocity;
      // a new game during the drag may already have settled on this slot
      settledOn.current = "";
      return;
    }
    if (reduced && result !== "away") {
      animate(warn, [1, 0], { duration: 0.8, delay: 0.2 });
    }
    if (result === "away" || reduced) {
      settle(home, false, MOVE, velocity);
      return;
    }
    // part of the way to the slot, where the knobs would catch
    jam({ x: at.x + (result.x - at.x) * 0.6, y: at.y + (result.y - at.y) * 0.6 }, toss);
  };

  const missed = useRef(misses);
  useEffect(() => {
    if (missed.current === misses) return;
    missed.current = misses;
    if (!held) return;
    if (reduced) animate(warn, [1, 0], { duration: 0.8 });
    else jam(rest, () => settle(rest, true));
  });

  const col = index % cols;
  const row = Math.floor(index / cols);
  const up = dragging || held;

  // the seams fade from the top left corner to the bottom right
  const dissolve = { transitionDelay: solved ? `${300 + (col + row) * 90}ms` : undefined };

  const picture = (
    <g clipPath={`url(#${clipId})`}>
      <path d={path} className="fill-neutral-200 dark:fill-neutral-800" />
      {!broken && (
        <image
          href={image}
          x={-col * CELL}
          y={-row * CELL}
          width={cols * CELL}
          height={rows * CELL}
          preserveAspectRatio="xMidYMid slice"
        />
      )}
    </g>
  );

  return (
    <motion.div
      ref={buttonRef}
      role={placed ? undefined : "button"}
      aria-hidden={placed || undefined}
      aria-label={placed ? undefined : `Piece ${index + 1} of ${total}`}
      aria-pressed={placed ? undefined : held}
      aria-describedby={placed ? undefined : helpId}
      tabIndex={placed ? -1 : 0}
      data-placed={placed || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={(e) => !drag.current && onKeyDown(e)}
      onBlur={onBlur}
      // screen readers press with a click that has no pointer behind it
      onClick={(e) => e.detail === 0 && onActivate()}
      style={{
        transform,
        zIndex: up ? 30 : placed ? 1 : 10,
        width: `calc(${CELL} * var(--u))`,
        height: `calc(${CELL} * var(--u))`,
        left: `calc(${-CELL / 2} * var(--u))`,
        top: `calc(${-CELL / 2} * var(--u))`,
      }}
      className={cn(
        "group/piece pointer-events-none absolute outline-none",
        !placed && (dragging ? "touch-none cursor-grabbing" : "touch-none cursor-grab"),
      )}
    >
      <svg
        aria-hidden
        viewBox={`${-BLEED} ${-BLEED} ${CELL + BLEED * 2} ${CELL + BLEED * 2}`}
        className={cn(
          "absolute max-w-none overflow-visible transition-[filter] duration-200 ease-out motion-reduce:transition-none",
          placed
            ? "drop-shadow-none"
            : up
              ? "drop-shadow-[0_2px_1px_rgb(0_0_0/0.2)] drop-shadow-[0_10px_7px_rgb(0_0_0/0.24)]"
              : "drop-shadow-[0_2px_2px_rgb(0_0_0/0.24)]",
        )}
        style={{
          width: `calc(${CELL + BLEED * 2} * var(--u))`,
          height: `calc(${CELL + BLEED * 2} * var(--u))`,
          left: `calc(${-BLEED} * var(--u))`,
          top: `calc(${-BLEED} * var(--u))`,
        }}
      >
        <clipPath id={clipId}>
          <path d={path} />
        </clipPath>
        <path
          d={path}
          strokeWidth="9"
          className="fill-none stroke-transparent group-focus-visible/piece:stroke-foreground/70"
        />
        <g
          className={cn(
            "transition-transform duration-200 ease-out motion-reduce:transition-none",
            !up && !placed && "[@media(hover:hover)]:group-hover/piece:-translate-y-[5px]",
          )}
        >
          {/* the cut side of the card, which sinks out of sight once the piece is seated */}
          <g
            style={{ transform: `translateY(${placed ? 0 : THICK}px)` }}
            className="transition-transform delay-75 duration-150 ease-out motion-reduce:transition-none"
          >
            <path d={path} className="fill-[#a79e90] dark:fill-[#8d8476]" />
          </g>
          {picture}
          <g clipPath={`url(#${clipId})`} fill="none" strokeWidth="1.7">
            <path
              d={path}
              stroke="#000"
              transform="translate(-0.5 -0.75)"
              style={dissolve}
              className={cn("transition-opacity duration-400", solved ? "opacity-0" : "opacity-30")}
            />
            <path
              d={path}
              stroke="#fff"
              transform="translate(0.5 0.75)"
              style={dissolve}
              className={cn(
                "transition-opacity duration-400",
                solved ? "opacity-0" : placed ? "opacity-20" : "opacity-55",
              )}
            />
            <motion.path
              d={path}
              strokeWidth="3.5"
              style={{ opacity: warn }}
              className="stroke-red-500"
            />
          </g>
        </g>
        {!placed && (
          <rect
            x={-12}
            y={-12}
            width={CELL + 24}
            height={CELL + 24}
            fill="transparent"
            className="pointer-events-auto touch-none"
          />
        )}
      </svg>
    </motion.div>
  );
}

// a wooden tray: four rails mitred at the corners, with the grain running along each
function Tray({ width: w, height: h, style }: { width: number; height: number; style: CSSProperties }) {
  const id = useId();
  const r = RAIL;
  const rails = [
    { d: `M${-r} ${-r}H${w + r}L${w} 0H0Z`, grain: "h", shade: "fill-white/8" },
    { d: `M${-r} ${h + r}H${w + r}L${w} ${h}H0Z`, grain: "h", shade: "fill-black/10" },
    { d: `M${-r} ${-r}L0 0V${h}L${-r} ${h + r}Z`, grain: "v", shade: "fill-black/2" },
    { d: `M${w + r} ${-r}L${w} 0V${h}L${w + r} ${h + r}Z`, grain: "v", shade: "fill-black/16" },
  ];
  const outer = { x: -r, y: -r, width: w + r * 2, height: h + r * 2, rx: 7 };

  return (
    <svg
      aria-hidden
      viewBox={`${-BLEED} ${-BLEED} ${w + BLEED * 2} ${h + BLEED * 2}`}
      className="pointer-events-none absolute max-w-none overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.25)] drop-shadow-[0_14px_16px_rgb(0_0_0/0.28)] [--wood:#b98556] dark:[--wood:#80553a]"
      style={style}
    >
      <defs>
        {(["h", "v"] as const).map((way) => (
          <filter key={way} id={`${id}${way}`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            <feTurbulence
              type="fractalNoise"
              baseFrequency={way === "h" ? "0.007 0.24" : "0.24 0.007"}
              numOctaves="4"
              seed={way === "h" ? 4 : 11}
            />
            {/* the noise becomes dark streaks of uneven strength */}
            <feColorMatrix values="0 0 0 0 0.13  0 0 0 0 0.06  0 0 0 0 0.02  2.6 0.9 0 0 -1.35" />
          </filter>
        ))}
        <clipPath id={`${id}outer`}>
          <rect {...outer} />
        </clipPath>
        {rails.map(({ d }, i) => (
          <clipPath key={i} id={`${id}${i}`}>
            <path d={d} />
          </clipPath>
        ))}
      </defs>
      <g clipPath={`url(#${id}outer)`}>
        <rect {...outer} fill="var(--wood)" />
        {rails.map(({ d, grain, shade }, i) => (
          <g key={i} clipPath={`url(#${id}${i})`}>
            <rect {...outer} filter={`url(#${id}${grain})`} opacity="0.75" />
            <path d={d} className={shade} />
          </g>
        ))}
        <path
          d={`M${-r} ${-r}L0 0M${w + r} ${-r}L${w} 0M${-r} ${h + r}L0 ${h}M${w + r} ${h + r}L${w} ${h}`}
          stroke="#1c0e06"
          strokeOpacity="0.55"
          strokeWidth="0.8"
        />
        {/* rounded over on the outside, cut square on the inside */}
        <rect {...outer} fill="none" stroke="#1c0e06" strokeOpacity="0.5" strokeWidth="1.4" />
        <path
          d={`M${-r + 7} ${-r + 1.3}H${w + r - 7}`}
          stroke="#fff"
          strokeOpacity="0.38"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path d={`M-1 ${h + 0.9}H${w + 1}`} stroke="#fff" strokeOpacity="0.3" strokeWidth="1.1" />
        <path d={`M-0.8 ${h}V-0.8H${w + 0.8}V${h}`} fill="none" stroke="#1c0e06" strokeOpacity="0.6" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

function Board({
  rows,
  cols,
  lines,
  paths,
  image,
  guide,
  over,
  active,
  geometry,
}: {
  rows: number;
  cols: number;
  lines: string;
  paths: string[];
  image: string;
  guide: boolean;
  over: number | null;
  active: boolean;
  geometry: Layout;
}) {
  const W = cols * CELL;
  const H = rows * CELL;
  const wellId = useId();
  const { board } = geometry;
  const w = W + BLEED * 2;
  const h = H + BLEED * 2;
  const box: CSSProperties = {
    left: `calc(${board.x - BLEED} * var(--u))`,
    top: `calc(${board.y - BLEED} * var(--u))`,
    width: `calc(${w} * var(--u))`,
    height: `calc(${h} * var(--u))`,
  };
  const shift = (i: number) =>
    `translate(${(i % cols) * CELL} ${Math.floor(i / cols) * CELL})`;

  return (
    <>
      <Tray width={W} height={H} style={box} />
      <svg
        aria-hidden
        viewBox={`${-BLEED} ${-BLEED} ${w} ${h}`}
        className="pointer-events-none absolute max-w-none"
        style={box}
      >
        <defs>
          <linearGradient id={`${wellId}top`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopOpacity="0.5" />
            <stop offset="0.35" stopOpacity="0.16" />
            <stop offset="1" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${wellId}side`}>
            <stop offset="0" stopOpacity="0.32" />
            <stop offset="1" stopOpacity="0" />
          </linearGradient>
          <clipPath id={wellId}>
            <rect width={W} height={H} rx={CORNER} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${wellId})`}>
          <rect
            data-well
            width={W}
            height={H}
            className="fill-neutral-200 dark:fill-[#121214]"
          />
          {guide && (
            <image
              href={image}
              width={W}
              height={H}
              preserveAspectRatio="xMidYMid slice"
              className="opacity-22 dark:opacity-14"
            />
          )}
          {/* the rails stand above the floor and shade its edges */}
          <rect width={W} height="16" fill={`url(#${wellId}top)`} />
          <rect width="8" height={H} fill={`url(#${wellId}side)`} />
          {paths.map((d, i) => (
            <path
              key={i}
              d={d}
              transform={shift(i)}
              className={cn(
                "fill-black/[0.06] transition-opacity duration-150 ease-out dark:fill-white/10",
                over === i ? "opacity-100" : "opacity-0",
              )}
            />
          ))}
          {/* each cut is a groove: a dark line with a lit lower lip */}
          <g fill="none" strokeWidth="1.2">
            <path d={lines} transform="translate(0 1)" className="stroke-white/70 dark:stroke-white/8" />
            <path
              d={lines}
              className={cn(
                "transition-[stroke] duration-200 ease-out",
                active ? "stroke-black/45 dark:stroke-black" : "stroke-black/25 dark:stroke-black/80",
              )}
            />
          </g>
        </g>
      </svg>
    </>
  );
}

export default function Jigsaw({
  image,
  alt,
  rows = 3,
  cols = 3,
  seed = 1,
  guide = true,
  sound = false,
  defaultPlaced,
  onPlace,
  onComplete,
  className,
  ...props
}: JigsawProps) {
  const total = rows * cols;
  const reduced = useReducedMotion() ?? false;
  const { edges, order, tilt, stray } = useMemo(() => cut(rows, cols, seed), [rows, cols, seed]);
  const paths = useMemo(() => edges.map(outline), [edges]);
  const lines = useMemo(() => cuts(edges, rows, cols), [edges, rows, cols]);
  const geometry = useMemo(() => layout(rows, cols), [rows, cols]);

  const stageRef = useRef<HTMLDivElement>(null);
  const pieceRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [placed, setPlaced] = useState<number[]>(() =>
    [...new Set(defaultPlaced)].filter((i) => i in order),
  );
  const [grabbed, setGrabbed] = useState(false);
  const [over, setOver] = useState<number | null>(null);
  const [held, setHeld] = useState<{ piece: number; slot: number } | null>(null);
  const [message, setMessage] = useState("");
  const [misses, setMisses] = useState(0);

  const [loaded, setLoaded] = useState<{ image: string; ok: boolean }>();
  const ready = loaded?.image === image;
  const broken = ready && !loaded.ok;
  useEffect(() => {
    const probe = new Image();
    probe.onload = () => setLoaded({ image, ok: true });
    probe.onerror = () => setLoaded({ image, ok: false });
    probe.src = image;
    return () => {
      probe.onload = probe.onerror = null;
    };
  }, [image]);

  const helpId = useId();
  const game = `${rows}:${cols}:${seed}:${image}`;
  const [playing, setPlaying] = useState(game);
  if (playing !== game) {
    setPlaying(game);
    setPlaced([]);
    setHeld(null);
    setOver(null);
    setGrabbed(false);
    setMessage("");
  }

  const solved = placed.length === total;

  const sounds = useRef<ReturnType<typeof createSounds>>(null);
  useEffect(() => {
    if (!sound) return;
    const made = createSounds();
    sounds.current = made;
    return () => {
      made.close();
      sounds.current = null;
    };
  }, [sound]);

  // the picture is shown whole first, then breaks up into the tray once it is in view
  const [dealtGame, setDealtGame] = useState("");
  const dealt = dealtGame === game;
  useEffect(() => {
    const stage = stageRef.current;
    if (dealt || !ready || !stage) return;
    let timer: ReturnType<typeof setTimeout>;
    const sight = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = setTimeout(() => {
          setDealtGame(game);
          if (!reduced) sounds.current?.deal(total);
        }, reduced ? 0 : SHOW_FIRST);
      },
      { threshold: 0.4 },
    );
    sight.observe(stage);
    return () => {
      clearTimeout(timer);
      sight.disconnect();
    };
  }, [dealt, ready, game, total, reduced]);

  const colOf = (i: number) => i % cols;
  const rowOf = (i: number) => Math.floor(i / cols);

  // the pieces around a new one give way a little as it presses in
  const nudge = (piece: number) => {
    if (reduced) return;
    const unit = (stageRef.current?.clientWidth ?? 0) / geometry.width;
    for (const i of placed) {
      const dx = colOf(i) - colOf(piece);
      const dy = rowOf(i) - rowOf(piece);
      if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
      pieceRefs.current[i]?.animate(
        [
          { translate: "0 0", easing: "ease-out" },
          { translate: `${dx * 2 * unit}px ${dy * 2 * unit}px`, offset: 0.3, easing: "ease-in-out" },
          { translate: "0 0" },
        ],
        { duration: 260, delay: 70 },
      );
    }
  };

  const place = (piece: number) => {
    const next = [...placed, piece];
    setPlaced(next);
    nudge(piece);
    setMessage(
      next.length === total
        ? "Puzzle complete"
        : `Piece ${piece + 1} fits. ${total - next.length} left`,
    );
    sounds.current?.fit(next.length / total);
    onPlace?.(next, total);
    if (next.length < total) return;
    sounds.current?.finish();
    onComplete?.();
  };

  const slotAt = (p: Point) => {
    const col = Math.floor((p.x - geometry.board.x) / CELL);
    const row = Math.floor((p.y - geometry.board.y) / CELL);
    if (col < 0 || row < 0 || col >= cols || row >= rows) return null;
    const slot = row * cols + col;
    return placed.includes(slot) ? null : slot;
  };

  const drop = (piece: number, at: Point | null) => {
    setGrabbed(false);
    setOver(null);
    if (!at) return "away" as const;
    const goal = geometry.slot(piece);
    if (slotAt(at) === piece || Math.hypot(at.x - goal.x, at.y - goal.y) < SNAP) {
      // a placed piece is hidden from screen readers, so it must not keep focus
      pieceRefs.current[piece]?.blur();
      place(piece);
      return "fits" as const;
    }
    const wrong = slotAt(at);
    if (wrong === null) return "away" as const;
    sounds.current?.wrong();
    return geometry.slot(wrong);
  };

  const hold = (piece: number, slot: number, fresh = false) => {
    setHeld({ piece, slot });
    const where = `Row ${Math.floor(slot / cols) + 1}, column ${(slot % cols) + 1}`;
    setMessage(fresh ? `Picked up piece ${piece + 1}. ${where}` : where);
  };

  const pickUp = (piece: number) => {
    const free = order.map((_, i) => i).find((i) => !placed.includes(i));
    if (free === undefined) return;
    // a tap has already been heard as the piece was grabbed
    if (!grabbed) sounds.current?.lift();
    hold(piece, free, true);
  };

  const attempt = (piece: number, slot: number) => {
    if (slot !== piece) {
      if (held?.slot !== slot) hold(piece, slot);
      setMisses((n) => n + 1);
      sounds.current?.wrong();
      // a live region stays silent when its text does not change
      setMessage(`Does not fit here${misses % 2 ? "" : "."}`);
      return;
    }
    setHeld(null);
    place(piece);
    const next = order.find((i) => i !== piece && !placed.includes(i));
    (next === undefined ? stageRef.current : pieceRefs.current[next])?.focus({
      preventScroll: true,
    });
  };

  const activate = (piece: number) => {
    if (grabbed || placed.includes(piece)) return;
    if (held?.piece === piece) attempt(piece, held.slot);
    else pickUp(piece);
  };

  const onKey = (piece: number, e: ReactKeyboardEvent) => {
    if (grabbed || placed.includes(piece)) return;
    const holding = held?.piece === piece ? held : null;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!e.repeat) activate(piece);
      return;
    }
    if (!holding) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setHeld(null);
      setMessage("Piece returned");
      return;
    }
    const move = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key];
    if (!move) return;
    e.preventDefault();
    let col = holding.slot % cols;
    let row = Math.floor(holding.slot / cols);
    col = clamp(col + move[0], 0, cols - 1);
    row = clamp(row + move[1], 0, rows - 1);
    hold(piece, row * cols + col);
  };

  return (
    <div
      data-slot="jigsaw"
      data-solved={solved || undefined}
      role="group"
      aria-label={`${alt}, jigsaw puzzle with ${total} pieces`}
      className={cn("@container relative isolate w-[400px] max-w-full font-sans select-none", className)}
      {...props}
    >
      <div
        ref={stageRef}
        tabIndex={-1}
        className="relative w-full outline-none"
        style={
          {
            "--u": `calc(100cqw / ${geometry.width})`,
            height: `calc(${geometry.height} * var(--u))`,
          } as CSSProperties
        }
      >
        <Board
          rows={rows}
          cols={cols}
          lines={lines}
          paths={paths}
          image={image}
          guide={guide && !broken}
          over={over ?? held?.slot ?? null}
          active={grabbed || held !== null}
          geometry={geometry}
        />

        {order.map((piece, spot) => {
          const isPlaced = placed.includes(piece);
          const isHeld = held?.piece === piece;
          return (
            <Piece
              key={piece}
              index={piece}
              total={total}
              path={paths[piece]}
              image={image}
              broken={broken}
              rows={rows}
              cols={cols}
              home={{
                x: geometry.tray(spot).x + stray[piece].x,
                y: geometry.tray(spot).y + stray[piece].y,
              }}
              waiting={!dealt}
              delay={dealDelay(spot, total)}
              tilt={tilt[piece]}
              target={
                isPlaced || !dealt
                  ? geometry.slot(piece)
                  : isHeld
                    ? geometry.slot(held.slot)
                    : null
              }
              placed={isPlaced || !dealt}
              held={isHeld}
              misses={misses}
              solved={solved}
              stageRef={stageRef}
              stageWidth={geometry.width}
              buttonRef={(el) => {
                pieceRefs.current[piece] = el;
              }}
              onGrab={() => {
                setHeld(null);
                setGrabbed(true);
                sounds.current?.lift();
              }}
              onHover={(at) => setOver(slotAt(at))}
              onDrop={(at) => drop(piece, at)}
              onTap={() => pickUp(piece)}
              onActivate={() => activate(piece)}
              onKeyDown={(e) => onKey(piece, e)}
              onBlur={(e) => {
                const to = e.relatedTarget;
                if (isHeld && !(to instanceof HTMLElement && to.dataset.target)) setHeld(null);
              }}
              helpId={helpId}
            />
          );
        })}

        {held &&
          order
            .map((_, slot) => slot)
            .filter((slot) => !placed.includes(slot))
            .map((slot) => (
              <button
                key={slot}
                type="button"
                data-target
                tabIndex={-1}
                aria-label={`Row ${Math.floor(slot / cols) + 1}, column ${(slot % cols) + 1}`}
                // keeps focus on the held piece, which would be put back on blur
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => attempt(held.piece, slot)}
                className="absolute z-20 cursor-pointer outline-none"
                style={{
                  left: `calc(${geometry.slot(slot).x - CELL / 2} * var(--u))`,
                  top: `calc(${geometry.slot(slot).y - CELL / 2} * var(--u))`,
                  width: `calc(${CELL} * var(--u))`,
                  height: `calc(${CELL} * var(--u))`,
                }}
              />
            ))}

        <div
          role={solved ? "img" : undefined}
          aria-label={solved ? alt : undefined}
          aria-hidden={!solved || undefined}
          className={cn(
            "pointer-events-none absolute z-20 overflow-hidden bg-cover bg-center transition-opacity ease-out",
            solved
              ? "opacity-100 delay-1000 duration-300 motion-reduce:delay-0"
              : "opacity-0 duration-150",
          )}
          style={{
            left: `calc(${geometry.board.x} * var(--u))`,
            top: `calc(${geometry.board.y} * var(--u))`,
            width: `calc(${cols * CELL} * var(--u))`,
            height: `calc(${rows * CELL} * var(--u))`,
            borderRadius: `calc(${CORNER} * var(--u))`,
            backgroundImage: `url(${JSON.stringify(image)})`,
          }}
        />
      </div>
      <p id={helpId} hidden>
        Press Enter to pick up, arrow keys to move, Enter to place, Escape to return.
      </p>
      <p role="status" aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  );
}

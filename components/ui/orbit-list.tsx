"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

export type OrbitListItem = {
  id?: string;
  label: string;
  meta?: ReactNode;
};

export type OrbitListProps = Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  items: (string | OrbitListItem)[];
  value?: number;
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  autoPlay?: boolean;
  interval?: number;
  itemHeight?: number;
  radius?: number;
  shift?: number;
  accent?: string;
  sound?: boolean;
};

// pointer and tick sizes are drawn for a 23px row and scale with itemHeight
const BASE_ROW = 23;
const POINTER_W = 10;
const POINTER_H = 12;
// text starts this far right of the pointer's back edge; the tick ring sits in between
const POINTER_GAP = 36;
const TICK_INSET = 22;
const TICK = 7;
const TICK_ACTIVE = 13;
const TICK_MINOR = 3;
const EDGE = 24;
const FALLBACK_HEIGHT = 440;
const DRAG_THRESHOLD = 4;
const WHEEL_SETTLE = 160;
const FLING = 0.18;
const SLIDE = 700;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SPIN = { type: "spring", duration: 0.9, bounce: 0 } as const;
const NEEDLE = { stiffness: 140, damping: 20 } as const;
const MAX_TILT = 18;
const FADE_MASK =
  "linear-gradient(to bottom, transparent, #000 22%, #000 78%, transparent)";

// a smooth stone tapped in a small room
const STONE = {
  // frequency, level, decay in seconds, and how far the pitch starts above where it ends up
  partials: [
    [890, 0.8, 0.013, 0.06],
    [1730, 0.5, 0.009, 0],
    [2610, 0.22, 0.006, 0],
    [340, 0.45, 0.016, 0.3],
  ],
  noise: { level: 0.3, decay: 0.0018, cutoff: 4000 },
  // the softer second contact a real detent makes
  rebound: { delay: 0.016, level: 0.3 },
  room: 0.42,
  length: 0.16,
};
const LAND_PITCH = 0.66;
const VOLUME = 0.5;
const TAKES = 5;
const TICK_GAP = 0.02;
// rows per second at which the ticks are at their lightest
const FAST = 32;
const LAND_DISTANCE = 0.05;

const mod = (n: number, m: number) => ((n % m) + m) % m;
const wrap = (n: number, m: number) => mod(n + m / 2, m) - m / 2;

function renderTick(context: AudioContext) {
  const { partials, noise, rebound, room, length } = STONE;
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.ceil(length * rate), rate);
  const data = buffer.getChannelData(0);
  const dry = new Float32Array(data.length);
  // no two clicks of a real mechanism ring quite the same
  const vary = (amount: number) => 1 + (Math.random() - 0.5) * amount;

  for (const [frequency, level, decay, bend] of partials) {
    const pitch = frequency * vary(0.03);
    const gain = level * vary(0.25);
    let phase = 0;
    for (let i = 0; i < dry.length; i++) {
      const t = i / rate;
      phase += (2 * Math.PI * pitch * (1 + bend * Math.exp(-t / 0.005))) / rate;
      dry[i] += Math.sin(phase) * gain * Math.exp(-t / decay);
    }
  }
  const smooth = 1 - Math.exp((-2 * Math.PI * noise.cutoff) / rate);
  let low = 0;
  for (let i = 0; i < dry.length; i++) {
    low += (Math.random() * 2 - 1 - low) * smooth;
    dry[i] += low * noise.level * Math.exp(-i / rate / noise.decay);
    // a hard edge on the first samples is what makes a click sound cheap
    dry[i] *= Math.min(1, i / (0.0007 * rate));
  }

  const echoes = [
    [0, 1],
    [rebound.delay * vary(0.2), rebound.level],
  ];
  for (let i = 0; i < 14; i++) {
    const delay = 0.004 + Math.random() * 0.045;
    echoes.push([
      delay,
      room * Math.exp(-delay / 0.018) * (Math.random() * 2 - 1),
    ]);
  }
  for (const [delay, level] of echoes) {
    const offset = Math.round(delay * rate);
    for (let i = offset; i < data.length; i++) data[i] += dry[i - offset] * level;
  }

  const peak = data.reduce((max, x) => Math.max(max, Math.abs(x)), 0);
  const fade = data.length * 0.25;
  for (let i = 0; i < data.length; i++) {
    data[i] *= (0.9 / peak) * Math.min(1, (data.length - 1 - i) / fade);
  }
  return buffer;
}

function createTicker() {
  let context: AudioContext | null = null;
  let output: GainNode;
  let takes: AudioBuffer[] = [];
  let take = 0;
  let next = 0;
  let last = -1;
  let pace = 0;

  const prime = async () => {
    // before the first click or key press the browser would only refuse it
    if (!context && navigator.userActivation?.hasBeenActive !== false) {
      context = new AudioContext({ latencyHint: "interactive" });
      output = context.createGain();
      output.gain.value = VOLUME;
      // a fast spin stacks many tails, so hold them under clipping
      output
        .connect(
          new DynamicsCompressorNode(context, {
            threshold: -10,
            ratio: 8,
            attack: 0.002,
            release: 0.08,
          }),
        )
        .connect(context.destination);
      takes = Array.from({ length: TAKES }, () => renderTick(context!));
    }
    if (context && context.state !== "running") {
      await context.resume().catch(() => {});
    }
  };

  const play = (at: number, level: number, pitch: number) => {
    if (!context) return;
    const source = context.createBufferSource();
    const gain = context.createGain();
    source.buffer = takes[take++ % TAKES];
    source.playbackRate.value = pitch;
    gain.gain.value = level;
    source.connect(gain).connect(output);
    source.start(at);
  };

  // anything scheduled while suspended would all fire at once on resume
  const ready = () => {
    if (context?.state === "running") return true;
    void prime();
    return false;
  };

  return {
    prime,
    tick(crossed: number) {
      if (!ready() || !context) return;
      const now = context.currentTime;
      // paced by the gap between ticks, since a wheel notch jumps too suddenly for its velocity to mean anything
      const speed = crossed / Math.max(0.001, now - last);
      pace += (Math.min(1, speed / FAST) - pace) * (now - last > 0.2 ? 1 : 0.3);
      last = now;
      for (let i = 0; i < Math.min(crossed, 3); i++) {
        const at = Math.max(now, next);
        // the wheel outran the ear, so drop the tick instead of trailing behind
        if (at > now + TICK_GAP * 2) return;
        const pitch = 1 + pace * 0.18 + (Math.random() - 0.5) * 0.04;
        play(at, 0.8 - pace * 0.4, pitch);
        next = at + TICK_GAP;
      }
    },
    land() {
      if (ready() && context) play(context.currentTime, 1, LAND_PITCH);
    },
    destroy() {
      void context?.close();
    },
  };
}

export function OrbitList({
  items,
  value,
  defaultValue = 0,
  onValueChange,
  autoPlay = true,
  interval = 2400,
  itemHeight = 23,
  radius = 490,
  shift = 48,
  accent = "#fc4c01",
  sound = false,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  onFocus,
  onBlur,
  onKeyDown,
  ...props
}: OrbitListProps) {
  const reduceMotion = Boolean(useReducedMotion());
  const list = items.map(
    (item): OrbitListItem =>
      typeof item === "string" ? { label: item } : item,
  );
  const count = list.length;

  const rootRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(FALLBACK_HEIGHT);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const start = value ?? defaultValue;
  const rotation = useMotionValue(start);
  const target = useRef(start);
  const committed = useRef(count ? mod(start, count) : 0);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const onValueChangeRef = useRef(onValueChange);
  useLayoutEffect(() => {
    onValueChangeRef.current = onValueChange;
  });

  const stepRad = itemHeight / radius;
  const halfAngle = Math.asin(Math.min(1, height / 2 / radius));
  const visibleSlots = 2 * Math.ceil(halfAngle / stepRad) + 1;
  // the list repeats around the wheel so short lists still fill the arc
  const total = count
    ? count * Math.max(1, Math.ceil((visibleSlots + 2) / count))
    : 0;

  const lean =
    radius * (1 - Math.cos(halfAngle)) + (itemHeight / 2) * Math.sin(halfAngle);
  const scale = itemHeight / BASE_ROW;
  const inset = EDGE + Math.max(0, lean - POINTER_GAP * scale);
  const centerX = inset + POINTER_GAP * scale - radius;

  // the nearest whole step, kept unbounded so it stays right when a resize changes how many rows repeat
  const [step, setStep] = useState(() => Math.round(start));
  const ticker = useRef<ReturnType<typeof createTicker> | null>(null);
  const soundWas = useRef(sound);
  const lastStep = useRef(Math.round(start));
  // only turns the user makes are heard, never autoplay or a controlled change
  const audible = useRef(false);
  const landing = useRef(false);

  useEffect(() => {
    const turnedOn = sound && !soundWas.current;
    soundWas.current = sound;
    if (!sound) return;
    const current = createTicker();
    ticker.current = current;
    void current.prime().then(() => {
      if (turnedOn && ticker.current === current) current.tick(1);
    });
    return () => {
      ticker.current = null;
      current.destroy();
    };
  }, [sound]);

  useMotionValueEvent(rotation, "change", (r) => {
    const next = Math.round(r);
    setStep(next);
    const crossed = Math.abs(next - lastStep.current);
    lastStep.current = next;
    if (!audible.current) return;
    if (crossed) ticker.current?.tick(crossed);
    if (landing.current && Math.abs(target.current - r) < LAND_DISTANCE) {
      landing.current = false;
      ticker.current?.land();
    }
  });
  const slot = total ? mod(step, total) : 0;

  // the needle leans against the spin like a stylus dragged over the ticks
  const tilt = useSpring(
    useTransform(useVelocity(rotation), (v) =>
      reduceMotion ? 0 : Math.max(-MAX_TILT, Math.min(MAX_TILT, -v * 5)),
    ),
    NEEDLE,
  );

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => setHeight(el.clientHeight || FALLBACK_HEIGHT);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => controls.current?.stop(), []);

  const spin = useCallback(
    (to: number, velocity = 0, silent = false) => {
      target.current = to;
      landing.current = audible.current;
      controls.current?.stop();
      if (reduceMotion) rotation.set(to);
      else controls.current = animate(rotation, to, { ...SPIN, velocity });
      // already resting on the item, so no change will come to land it
      if (landing.current && Math.abs(to - rotation.get()) < LAND_DISTANCE) {
        landing.current = false;
        ticker.current?.land();
      }
      if (!count) return;
      const index = mod(to, count);
      if (index === committed.current) return;
      committed.current = index;
      if (!silent) onValueChangeRef.current?.(index);
    },
    [count, reduceMotion, rotation],
  );

  useEffect(() => {
    if (value === undefined || !count) return;
    const index = mod(value, count);
    const current = mod(target.current, count);
    if (index === current) return;
    audible.current = false;
    spin(target.current + wrap(index - current, count), 0, true);
  }, [value, count, spin]);

  const paused = hovered || focused || dragging;
  useEffect(() => {
    if (!autoPlay || paused || reduceMotion || count < 2) return;
    const id = window.setInterval(() => {
      audible.current = false;
      spin(target.current + 1);
    }, interval);
    return () => window.clearInterval(id);
  }, [autoPlay, paused, reduceMotion, count, interval, spin]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    let settle = 0;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY;
      controls.current?.stop();
      audible.current = true;
      landing.current = false;
      rotation.set(rotation.get() + delta / itemHeight / 2);
      window.clearTimeout(settle);
      settle = window.setTimeout(
        () => spin(Math.round(rotation.get())),
        WHEEL_SETTLE,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settle);
    };
  }, [itemHeight, rotation, spin]);

  const drag = useRef<{
    id: number;
    y: number;
    from: number;
    active: boolean;
  } | null>(null);
  const swallowClick = useRef(false);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event);
    // a second finger during a drag would orphan the first one's release
    if (event.button !== 0 || drag.current?.active) return;
    swallowClick.current = false;
    drag.current = {
      id: event.pointerId,
      y: event.clientY,
      from: rotation.get(),
      active: false,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    // the press ended outside before it became a drag, so this is just a hover passing back over
    if (!state.active && event.buttons === 0) {
      drag.current = null;
      return;
    }
    const dy = event.clientY - state.y;
    if (!state.active) {
      if (Math.abs(dy) < DRAG_THRESHOLD) return;
      // capture only once it is a drag, so a plain click still reaches the item
      state.active = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      controls.current?.stop();
      audible.current = true;
      landing.current = false;
      setDragging(true);
    }
    rotation.set(state.from - dy / itemHeight);
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    if (!state.active) return;
    swallowClick.current = true;
    setDragging(false);
    const v = rotation.getVelocity();
    spin(Math.round(rotation.get() + v * FLING), v);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || !count) return;
    const current = mod(target.current, count);
    const delta =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : event.key === "Home"
            ? wrap(-current, count)
            : event.key === "End"
              ? wrap(count - 1 - current, count)
              : null;
    if (delta === null) return;
    event.preventDefault();
    audible.current = true;
    spin(target.current + delta);
  };

  const currentItem = count ? list[mod(step, count)] : undefined;

  return (
    <div
      ref={rootRef}
      role="slider"
      tabIndex={0}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={Math.max(0, count - 1)}
      aria-valuenow={count ? mod(step, count) : 0}
      aria-valuetext={currentItem?.label}
      {...props}
      data-slot="orbit-list"
      className={cn(
        "relative h-[440px] w-full cursor-grab touch-pan-x select-none rounded-2xl text-[20px] tracking-[-0.01em] text-neutral-900 outline-none antialiased focus-visible:ring-2 focus-visible:ring-neutral-400 active:cursor-grabbing dark:text-neutral-50 dark:focus-visible:ring-neutral-500",
        className,
      )}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
        onPointerEnter?.(event);
      }}
      onPointerLeave={(event) => {
        setHovered(false);
        onPointerLeave?.(event);
      }}
      onFocus={(event) => {
        if (event.target === event.currentTarget) setFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        if (event.target === event.currentTarget) setFocused(false);
        onBlur?.(event);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        endDrag(event);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        endDrag(event);
      }}
      onClickCapture={(event) => {
        onClickCapture?.(event);
        if (!swallowClick.current) return;
        swallowClick.current = false;
        event.stopPropagation();
      }}
      onKeyDown={handleKeyDown}
    >
      {/* the fade lives on an inner layer so it never masks the focus ring on the root */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ maskImage: FADE_MASK, WebkitMaskImage: FADE_MASK }}
      >
        <motion.span
          aria-hidden
          className="absolute flex"
          style={{
            left: inset,
            top: `calc(50% - ${(POINTER_H * scale) / 2}px)`,
            transformOrigin: "0 50%",
            rotate: tilt,
          }}
        >
          <svg
            viewBox={`0 0 ${POINTER_W} ${POINTER_H}`}
            width={POINTER_W * scale}
            height={POINTER_H * scale}
          >
            <path
              d={`M1.2 0.6 L${POINTER_W - 0.6} ${POINTER_H / 2} L1.2 ${POINTER_H - 0.6} Q0 ${POINTER_H / 2} 1.2 0.6 Z`}
              fill={accent}
              stroke={accent}
              strokeWidth={1.2}
              strokeLinejoin="round"
            />
          </svg>
        </motion.span>
        {Array.from({ length: total }, (_, v) => {
          const item = list[v % count];
          return (
            <OrbitRow
              key={`${item.id ?? item.label}-${v}`}
              item={item}
              index={v}
              total={total}
              rotation={rotation}
              stepRad={stepRad}
              limit={halfAngle + stepRad}
              radius={radius}
              centerX={centerX}
              itemHeight={itemHeight}
              shift={shift}
              active={v === slot}
              accent={accent}
              scale={scale}
              onSelect={() => {
                audible.current = true;
                spin(
                  target.current + Math.round(wrap(v - target.current, total)),
                );
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

type OrbitRowProps = {
  item: OrbitListItem;
  index: number;
  total: number;
  rotation: MotionValue<number>;
  stepRad: number;
  limit: number;
  radius: number;
  centerX: number;
  itemHeight: number;
  shift: number;
  active: boolean;
  accent: string;
  scale: number;
  onSelect: () => void;
};

function OrbitRow({
  item,
  index,
  total,
  rotation,
  stepRad,
  limit,
  radius,
  centerX,
  itemHeight,
  shift,
  active,
  accent,
  scale,
  onSelect,
}: OrbitRowProps) {
  const transform = useTransform(
    rotation,
    (r) =>
      `rotate(${wrap(index - r, total) * stepRad}rad) translateX(${radius}px)`,
  );
  const visibility = useTransform(rotation, (r) =>
    Math.abs(wrap(index - r, total)) * stepRad > limit ? "hidden" : "visible",
  );

  const offset = active ? `translateX(${shift}px)` : "translateX(0)";
  const slide = `transform ${SLIDE}ms ${EASE}`;

  return (
    <motion.div
      aria-hidden
      data-slot="orbit-list-item"
      data-active={active || undefined}
      onClick={onSelect}
      className="group absolute flex cursor-pointer items-center whitespace-nowrap"
      style={{
        left: centerX,
        top: `calc(50% - ${itemHeight / 2}px)`,
        height: itemHeight,
        transformOrigin: "0 50%",
        transform,
        visibility,
      }}
    >
      {/* the important variant beats the inline transitions, and works before hydration where a js check would not */}
      <span
        className="absolute rounded-full bg-current motion-reduce:transition-none!"
        style={{
          left: -TICK_INSET * scale,
          height: Math.max(1, scale),
          width: (active ? TICK_ACTIVE : TICK) * scale,
          backgroundColor: active ? accent : undefined,
          opacity: active ? 1 : 0.28,
          transition: `width ${SLIDE}ms ${EASE}, opacity ${SLIDE}ms ${EASE}, background-color ${SLIDE}ms ${EASE}`,
        }}
      />
      <span
        className="absolute rounded-full bg-current opacity-15"
        style={{
          left: -TICK_INSET * scale,
          height: Math.max(1, scale),
          width: TICK_MINOR * scale,
          // half a step around the wheel center, so it lands between two items
          transformOrigin: `${TICK_INSET * scale - radius}px 50%`,
          transform: `rotate(${stepRad / 2}rad)`,
        }}
      />
      <span
        className={cn(
          "inline-block motion-reduce:transition-none!",
          active ? "opacity-100" : "opacity-[0.36] group-hover:opacity-70",
        )}
        style={{
          transform: offset,
          transition: `${slide}, opacity ${SLIDE}ms ${EASE}`,
        }}
      >
        {item.label}
      </span>
      {item.meta != null && (
        <span
          className="ml-[0.6em] inline-block tabular-nums motion-reduce:transition-none!"
          style={{
            transform: offset,
            opacity: active ? 0.85 : 0,
            transition: active
              ? `${slide}, opacity 500ms ease-out 250ms`
              : `${slide}, opacity 200ms ease-out`,
            color: active ? accent : undefined,
          }}
        >
          {item.meta}
        </span>
      )}
    </motion.div>
  );
}

export default OrbitList;

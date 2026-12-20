"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

const CARD_WIDTH = 320;
const CARD_HEIGHT = 202;
const LATEX = [139, 142, 149] as const;
const BRISTLES = 16;
const FADE_MS = 420;
const SWEEP_MS = 1100;
const COPIED_MS = 1600;
const SAMPLE_W = 64;
const SAMPLE_H = 16;
const REST = { x: 0.72, y: 0.16 };

const FLOWER =
  "M155.7 142.6C146.1 139.9 142.5 128.3 148.7 120.5L187.8 71.5C197.9 58.8 216.2 56.4 229.2 66.1L255.6 85.8C261.7 90.3 264.3 98.3 262.1 105.6L251.4 139.8C246.6 155.4 230.1 164.2 214.4 159.7L155.7 142.6ZM143.4 115.9C137.8 124.1 125.6 124.1 120.1 115.7L85.6 63.4C76.7 49.9 80.1 31.7 93.3 22.4L120.2 3.3C126.4 -1.1 134.8 -1.1 141 3.3L170.2 24C183.6 33.4 186.9 51.8 177.7 65.3L143.4 115.9ZM115.1 118.1C121.2 126 117.3 137.6 107.7 140.2L47.3 156.9C31.7 161.2 15.5 152.3 10.6 136.9L0.8 105.4C-1.5 98.1 1.1 90.2 7.2 85.6L35.9 64.2C49 54.5 67.5 57 77.6 69.9L115.1 118.1ZM109.7 146.5C119.1 143.3 128.8 150.7 128.1 160.7L124.1 223.3C123 239.4 109.4 251.8 93.2 251.3L60.3 250.3C52.6 250.1 46 245.1 43.7 237.8L32.8 203.6C27.9 188.1 36.3 171.4 51.8 166.2L109.7 146.5ZM133.1 159.8C132.9 149.8 143 142.9 152.3 146.6L210.5 169.8C225.6 175.8 233.1 192.6 227.7 207.8L216.5 238.8C213.9 246 207.1 250.8 199.5 250.8L163.7 250.5C147.3 250.4 134.1 237.2 133.9 220.9L133.1 159.8Z";
const FLOWER_CENTER = { x: 131.5, y: 128 };
const FLOWER_SIZE = 263;

const svgUrl = (body: string, w: number, h: number, extra = "") =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${extra}>${body}</svg>`,
  )}")`;

const flower = (x: number, y: number, size: number, turn: number) =>
  `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${size / FLOWER_SIZE}) translate(${-FLOWER_CENTER.x} ${-FLOWER_CENTER.y})" d="${FLOWER}"/>`;

// half-drop repeat that runs off every edge like a printed sheet, fainter under the brand and label
const FAINT = [1, 14];
const PATTERN_MASK = svgUrl(
  Array.from({ length: 24 }, (_, i) => {
    const column = i % 6;
    const row = Math.floor(i / 6);
    const path = flower(
      column * 70 - 8,
      // nudged up to sit between the brand and the label
      row * 70 + (column % 2) * 35 - (i === 7 ? 23 : 14),
      60,
      column % 2 ? 24 : -12,
    );
    return FAINT.includes(i) ? `<g opacity="0.35">${path}</g>` : path;
  }).join(""),
  CARD_WIDTH,
  CARD_HEIGHT,
  'preserveAspectRatio="none"',
);

const noise = (frequency: number, seed: number, slope: number, shift: number) =>
  svgUrl(
    `<filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${frequency}" numOctaves="2" seed="${seed}" stitchTiles="stitch"/><feColorMatrix values="0.6 0.6 0 0 0 0.6 0.6 0 0 0 0.6 0.6 0 0 0 0 0 0 0 1"/><feComponentTransfer><feFuncR type="linear" slope="${slope}" intercept="${shift}"/><feFuncG type="linear" slope="${slope}" intercept="${shift}"/><feFuncB type="linear" slope="${slope}" intercept="${shift}"/></feComponentTransfer></filter><rect width="100%" height="100%" filter="url(#n)"/>`,
    180,
    180,
  );

// above one cycle per pixel the noise stops clumping, so it reads as metal and not leather
const GRAIN = noise(1.37, 4, 2.6, -1.06);
// only the brightest specks survive, so it reads as metal flake catching the light
const FLAKE = noise(0.7, 11, 7, -4.9);

const UNDERPRINT = svgUrl(
  flower(8, 6.25, 11, -12) + flower(24, 18.75, 11, 24),
  32,
  25,
);

const mask = (image: string, size = "100% 100%"): CSSProperties => ({
  maskImage: image,
  maskSize: size,
  WebkitMaskImage: image,
  WebkitMaskSize: size,
});

const LIGHT = "var(--light-x) var(--light-y)";

const LAYERS: CSSProperties[] = [
  // broad tonal falloff of bent light on satin metal
  {
    background:
      "linear-gradient(118deg, color-mix(in oklab, var(--metal), black 26%) 0%, var(--metal) 30%, color-mix(in oklab, var(--metal), white 11%) 52%, var(--metal) 72%, color-mix(in oklab, var(--metal), black 22%) 100%)",
  },
  {
    background: "color-mix(in oklab, var(--metal), black 42%)",
    opacity: 0.38,
    ...mask(PATTERN_MASK),
  },
  {
    background: `radial-gradient(circle 230px at ${LIGHT}, rgba(255,255,255,0.5), rgba(255,255,255,0.15) 45%, transparent 78%)`,
    mixBlendMode: "soft-light",
  },
  {
    background: `radial-gradient(circle 130px at ${LIGHT}, color-mix(in oklab, var(--metal), white 38%), transparent)`,
    mixBlendMode: "screen",
    opacity: 0.28,
  },
  // the pattern is glossier than the metal, so it picks up its own tighter highlight
  {
    background: `radial-gradient(circle 120px at ${LIGHT}, rgba(255,255,255,0.14), transparent)`,
    ...mask(PATTERN_MASK),
  },
  {
    backgroundImage: GRAIN,
    backgroundSize: "90px 90px",
    mixBlendMode: "overlay",
    opacity: 0.3,
  },
  {
    backgroundImage: FLAKE,
    backgroundSize: "84px 84px",
    mixBlendMode: "screen",
    opacity: 0.42,
    ...mask(`radial-gradient(circle 190px at ${LIGHT}, #000, transparent)`),
  },
];

const EDGE: CSSProperties = {
  boxShadow:
    "inset 0 0.75px 0.5px rgba(255,255,255,0.55), inset 0.75px 0 0.5px rgba(255,255,255,0.18), inset 0 -1px 1px rgba(0,0,0,0.28), inset -0.75px 0 0.5px rgba(0,0,0,0.16)",
};

type Point = { x: number; y: number };

type StripOptions = {
  brushSize: number;
  threshold: number;
  onThreshold: () => void;
};

export type ScratchCardProps = ComponentProps<"div"> & {
  brand?: ReactNode;
  label?: ReactNode;
  revealedLabel?: ReactNode;
  copyValue?: string;
  color?: string;
  brushSize?: number;
  threshold?: number;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onReveal?: () => void;
  disabled?: boolean;
};

const clamp = (n: number, min: number, max: number) =>
  Math.min(Math.max(n, min), max);

const prefersReduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function paintLatex(ctx: CanvasRenderingContext2D, w: number, h: number, dpr: number) {
  const pw = ctx.canvas.width;
  const ph = ctx.canvas.height;
  const image = ctx.createImageData(pw, ph);
  const { data } = image;
  for (let y = 0; y < ph; y++) {
    const fall = (0.5 - y / ph) * 9;
    for (let x = 0; x < pw; x++) {
      const i = (y * pw + x) * 4;
      const speck = Math.random();
      const n =
        (Math.random() - 0.5) * 17 + (speck > 0.985 ? 26 : speck < 0.012 ? -24 : 0);
      data[i] = LATEX[0] + n + fall;
      data[i + 1] = LATEX[1] + n + fall;
      data[i + 2] = LATEX[2] + n + fall;
      data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const shape = new Path2D(FLOWER);
  const scale = 13 / FLOWER_SIZE;
  for (const [offset, tone] of [
    [0.7, "rgba(255,255,255,0.14)"],
    [0, "rgba(40,44,54,0.2)"],
  ] as const) {
    ctx.fillStyle = tone;
    for (let row = 0; row * 12.5 < h + 13; row++) {
      for (let x = row % 2 ? 24 : 8; x < w + 13; x += 32) {
        ctx.save();
        ctx.translate(x, row * 12.5 + 6.25 + offset);
        ctx.rotate(row % 2 ? 0.42 : -0.21);
        ctx.scale(scale, scale);
        ctx.translate(-FLOWER_CENTER.x, -FLOWER_CENTER.y);
        ctx.fill(shape);
        ctx.restore();
      }
    }
  }
}

function createStrip(
  button: HTMLButtonElement,
  canvas: HTMLCanvasElement,
  options: () => StripOptions,
) {
  const ctx = canvas.getContext("2d");
  const sample = document.createElement("canvas");
  sample.width = SAMPLE_W;
  sample.height = SAMPLE_H;
  const sampleCtx = sample.getContext("2d", { willReadFrequently: true });

  let w = 0;
  let h = 0;
  let last: Point | null = null;
  let grip: number[] = [];
  let moves = 0;
  let done = false;

  const paint = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    w = button.offsetWidth;
    h = button.offsetHeight;
    if (!ctx || !w || !h) return;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    paintLatex(ctx, w, h, dpr);
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.strokeStyle = "#000";
    // the flat css fill only covers the code until the canvas is ready
    button.style.backgroundColor = "transparent";
  };

  const resize = () => {
    if (button.offsetWidth === w && button.offsetHeight === h) return;
    const before = document.createElement("canvas");
    before.width = canvas.width;
    before.height = canvas.height;
    const worn = moves > 0 && before.width > 0;
    if (worn) before.getContext("2d")?.drawImage(canvas, 0, 0);
    paint();
    if (!worn || !ctx) return;
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(before, 0, 0, w, h);
    ctx.globalCompositeOperation = "destination-out";
  };

  const cleared = () => {
    if (!sampleCtx) return 0;
    sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
    sampleCtx.drawImage(canvas, 0, 0, SAMPLE_W, SAMPLE_H);
    const { data } = sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H);
    let sum = 0;
    for (let i = 3; i < data.length; i += 4) sum += data[i];
    return 1 - sum / (255 * SAMPLE_W * SAMPLE_H);
  };

  const check = () => {
    if (done || cleared() < options().threshold) return;
    done = true;
    options().onThreshold();
  };

  // a coin edge: parallel bristles that each grip differently, so a pass leaves thin streaks behind
  const drag = (from: Point, to: Point) => {
    if (!ctx) return;
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const length = Math.hypot(dx, dy);
    if (length < 0.4) return;
    const size = options().brushSize;
    const gap = size / BRISTLES;
    const nx = -dy / length;
    const ny = dx / length;
    const steps = Math.max(1, Math.ceil(length / 3));
    for (let s = 0; s < steps; s++) {
      const ax = from.x + (dx * s) / steps;
      const ay = from.y + (dy * s) / steps;
      const bx = from.x + (dx * (s + 1)) / steps;
      const by = from.y + (dy * (s + 1)) / steps;
      for (let i = 0; i < BRISTLES; i++) {
        const side = (i / (BRISTLES - 1)) * 2 - 1;
        grip[i] = clamp(grip[i] + (Math.random() - 0.485) * 0.2, 0, 1);
        if (grip[i] < 0.17 + Math.pow(Math.abs(side), 4) * 0.45) continue;
        const off = (side * size) / 2 + (Math.random() - 0.5) * 0.5;
        const lead = (0.5 - side * side) * size * 0.3 + Math.random() * 1.2;
        const ox = nx * off + (dx / length) * lead;
        const oy = ny * off + (dy / length) * lead;
        ctx.lineWidth = gap * (1.05 + grip[i] * 0.5);
        ctx.beginPath();
        ctx.moveTo(ax + ox, ay + oy);
        ctx.lineTo(bx + ox, by + oy);
        ctx.stroke();
      }
    }
  };

  return {
    resize,
    press(p: Point) {
      if (done) return;
      last = p;
      grip = Array.from({ length: BRISTLES }, () => 0.35 + Math.random() * 0.65);
      drag({ x: p.x - 1.5, y: p.y - 1 }, { x: p.x + 1.5, y: p.y + 1 });
      moves += 1;
    },
    scratch(p: Point) {
      if (!last || done) return;
      drag(last, p);
      last = p;
      moves += 1;
      if (moves % 6 === 0) check();
    },
    release: check,
    reset() {
      done = false;
      last = null;
      moves = 0;
      paint();
    },
  };
}

// written straight to css variables so react never renders per frame
function createLight(card: HTMLElement) {
  let frame = 0;
  let before = 0;
  let sweep = 0;
  const now = { ...REST };
  const goal = { ...now };

  const write = (x: number, y: number) => {
    card.style.setProperty("--light-x", `${x * 100}%`);
    card.style.setProperty("--light-y", `${y * 100}%`);
  };

  const tick = (time: number) => {
    const step = before ? Math.min((time - before) / 16.7, 3) : 1;
    before = time;
    const ease = 1 - Math.pow(0.87, step);
    let moving = false;
    for (const k of ["x", "y"] as const) {
      now[k] += (goal[k] - now[k]) * ease;
      if (Math.abs(goal[k] - now[k]) < 0.0015) now[k] = goal[k];
      else moving = true;
    }
    let { x, y } = now;
    if (sweep) {
      const t = clamp((time - sweep) / SWEEP_MS, 0, 1);
      const blend = Math.sin(t * Math.PI);
      x += (-0.2 + t * 1.4 - x) * blend;
      y += (0.5 - y) * blend;
      if (t === 1) sweep = 0;
      else moving = true;
    }
    write(x, y);
    frame = moving ? requestAnimationFrame(tick) : 0;
    if (!moving) before = 0;
  };

  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  return {
    point(x: number, y: number) {
      if (prefersReduced()) return;
      goal.x = clamp(x, 0, 1);
      goal.y = clamp(y, 0, 1);
      wake();
    },
    rest() {
      Object.assign(goal, REST);
      wake();
    },
    sweep() {
      if (prefersReduced()) return;
      sweep = performance.now();
      wake();
    },
    destroy: () => cancelAnimationFrame(frame),
  };
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), COPIED_MS);
  };

  const icon =
    "absolute size-4 transition-[opacity,scale,filter] duration-200 ease-out motion-reduce:transition-none";

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Copied" : "Copy"}
      className="group/copy absolute inset-0 cursor-pointer rounded-[inherit] text-black/45 outline-none hover:text-black/80 focus-visible:ring-2 focus-visible:ring-black/50 focus-visible:ring-inset"
    >
      <span className="absolute inset-y-0 right-1.5 my-auto flex size-10 items-center justify-center rounded-[10px] transition-[color,background-color,scale] duration-150 group-hover/copy:bg-black/[0.05] group-active/copy:scale-95">
        <Copy
          aria-hidden
          className={cn(icon, copied && "scale-50 opacity-0 blur-[2px]")}
        />
        <Check
          aria-hidden
          className={cn(icon, !copied && "scale-50 opacity-0 blur-[2px]")}
        />
      </span>
    </button>
  );
}

export default function ScratchCard({
  brand,
  label = "Scratch to reveal your code",
  revealedLabel = "Your code",
  copyValue,
  color = "#0f8f5b",
  brushSize = 24,
  threshold = 0.6,
  revealed,
  defaultRevealed = false,
  onReveal,
  disabled = false,
  className,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: ScratchCardProps) {
  const [inner, setInner] = useState(defaultRevealed);
  const open = revealed ?? inner;
  const [cleared, setCleared] = useState(open);
  if (!open && cleared) setCleared(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const codeRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stripRef = useRef<ReturnType<typeof createStrip> | null>(null);
  const lightRef = useRef<ReturnType<typeof createLight> | null>(null);
  const pressedRef = useRef(false);
  const pointerRef = useRef(false);
  const focusRef = useRef(false);

  const reveal = () => {
    if (open) return;
    setInner(true);
    onReveal?.();
  };

  const optionsRef = useRef<StripOptions>({
    brushSize,
    threshold,
    onThreshold: reveal,
  });
  useEffect(() => {
    optionsRef.current = { brushSize, threshold, onThreshold: reveal };
  });

  useEffect(() => {
    if (!cardRef.current) return;
    const light = createLight(cardRef.current);
    lightRef.current = light;
    return light.destroy;
  }, []);

  useEffect(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    if (cleared || !button || !canvas) return;
    const strip = createStrip(button, canvas, () => optionsRef.current);
    stripRef.current = strip;
    strip.resize();
    const observer = new ResizeObserver(strip.resize);
    observer.observe(button);
    return () => {
      observer.disconnect();
      stripRef.current = null;
    };
  }, [cleared]);

  useEffect(() => {
    if (!open || cleared) return;
    const strip = stripRef.current;
    // the strip unmounts mid-drag, so its pointerup may never arrive
    pressedRef.current = false;
    lightRef.current?.rest();
    lightRef.current?.sweep();
    const timer = window.setTimeout(() => {
      // skip it if the user has already tabbed away
      if (focusRef.current && document.activeElement === buttonRef.current) {
        codeRef.current?.focus();
      }
      setCleared(true);
    }, FADE_MS);
    return () => {
      window.clearTimeout(timer);
      focusRef.current = false;
      strip?.reset();
    };
  }, [open, cleared]);

  const moveLight = (e: ReactPointerEvent) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    lightRef.current?.point(
      (e.clientX - rect.left) / rect.width,
      (e.clientY - rect.top) / rect.height,
    );
  };

  const onStripDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (open || disabled || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pressedRef.current = true;
    pointerRef.current = true;
    focusRef.current = false;
    stripRef.current?.press({ x: e.nativeEvent.offsetX, y: e.nativeEvent.offsetY });
    moveLight(e);
  };

  const onStripMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (disabled || !pressedRef.current || !e.isPrimary) return;
    const { offsetX, offsetY, clientX, clientY } = e.nativeEvent;
    const batch = e.nativeEvent.getCoalescedEvents?.() ?? [];
    for (const move of batch.length > 0 ? batch : [e.nativeEvent]) {
      stripRef.current?.scratch({
        x: offsetX + move.clientX - clientX,
        y: offsetY + move.clientY - clientY,
      });
    }
  };

  const onStripEnd = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!pressedRef.current || !e.isPrimary) return;
    pressedRef.current = false;
    if (e.pointerType === "mouse") moveLight(e);
    else lightRef.current?.rest();
    stripRef.current?.release();
  };

  // a click with no pointer press came from the keyboard or a screen reader
  const onStripClick = () => {
    const fromPointer = pointerRef.current;
    pointerRef.current = false;
    if (fromPointer) return;
    focusRef.current = true;
    reveal();
  };

  return (
    <div
      data-slot="scratch-card"
      data-revealed={open || undefined}
      className={cn(
        "relative aspect-[320/202] w-80 max-w-full font-sans",
        disabled && "opacity-50",
        className,
      )}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!disabled && (e.pointerType === "mouse" || pressedRef.current)) moveLight(e);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (!pressedRef.current) lightRef.current?.rest();
      }}
      {...props}
    >
      <div
        ref={cardRef}
        className="relative size-full rounded-[13px] shadow-[0_1px_0_color-mix(in_oklab,var(--metal),black_38%),0_2px_0_color-mix(in_oklab,var(--metal),black_55%),0_3px_4px_rgba(0,0,0,0.22),0_18px_30px_-10px_rgba(0,0,0,0.38)]"
        style={
          {
            "--metal": color,
            "--light-x": `${REST.x * 100}%`,
            "--light-y": `${REST.y * 100}%`,
          } as CSSProperties
        }
      >
        <div
          aria-hidden
          className="absolute inset-0 isolate overflow-hidden rounded-[inherit]"
        >
          {LAYERS.map((style, i) => (
            <div key={i} className="absolute inset-0" style={style} />
          ))}
          <div className="absolute inset-0 rounded-[inherit]" style={EDGE} />
        </div>

        <div className="absolute inset-0 flex flex-col justify-between p-5 text-white [text-shadow:0_0.5px_1px_rgba(0,0,0,0.5),0_0_7px_rgba(0,0,0,0.22)]">
          <div className="min-h-0">{brand}</div>
          <div>
            {label && (
              <div className="mb-2 grid text-[12px] leading-4 font-medium">
                {[label, revealedLabel].map((text, i) => {
                  const shown = open === (i === 1);
                  return (
                    <div
                      key={i}
                      inert={!shown}
                      className={cn(
                        "col-start-1 row-start-1 transition-[opacity,filter] duration-300 ease-out motion-reduce:transition-none",
                        shown ? "delay-150" : "opacity-0 blur-[3px]",
                      )}
                    >
                      {text}
                    </div>
                  );
                })}
              </div>
            )}
            <div className="relative h-[50px] overflow-hidden rounded-[5px] bg-[#f3f2ee] text-[#1b1b1b] [text-shadow:none] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28),0_0.5px_0_rgba(255,255,255,0.25)]">
              <div
                aria-hidden
                className="absolute inset-0 opacity-20"
                style={{
                  // fainter behind the code and the copy button
                  background:
                    "linear-gradient(90deg, var(--metal) 5%, color-mix(in srgb, var(--metal) 40%, transparent) 14% 86%, var(--metal) 95%)",
                  ...mask(UNDERPRINT, "32px 25px"),
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }}
              />
              <div
                ref={codeRef}
                tabIndex={-1}
                inert={!open}
                className="absolute inset-0 flex items-center justify-center rounded-[inherit] outline-none"
              >
                <div
                  className={cn(
                    "font-mono text-[21px] leading-none font-medium tracking-[0.02em] whitespace-nowrap transition-[filter,opacity] duration-500 ease-out motion-reduce:transition-none",
                    !open && "opacity-80 motion-safe:blur-[0.8px]",
                  )}
                >
                  {children}
                </div>
                {copyValue && (
                  <div
                    className={cn(
                      "transition-opacity duration-300 motion-reduce:transition-none",
                      open ? "opacity-100 delay-300" : "opacity-0",
                    )}
                  >
                    <CopyButton value={copyValue} />
                  </div>
                )}
              </div>

              {!cleared && (
                <button
                  ref={buttonRef}
                  type="button"
                  disabled={disabled}
                  aria-label="Reveal"
                  onPointerDown={onStripDown}
                  onPointerMove={onStripMove}
                  onPointerUp={onStripEnd}
                  onPointerCancel={onStripEnd}
                  onKeyDown={() => {
                    pointerRef.current = false;
                  }}
                  onClick={onStripClick}
                  style={{ backgroundColor: `rgb(${LATEX.join(",")})` }}
                  className={cn(
                    "group/strip absolute inset-0 cursor-grab touch-none outline-none select-none [-webkit-touch-callout:none] active:cursor-grabbing disabled:cursor-not-allowed",
                    open &&
                      "pointer-events-none opacity-0 transition-opacity duration-[400ms] ease-out",
                  )}
                >
                  <canvas
                    ref={canvasRef}
                    aria-hidden
                    className="pointer-events-none absolute inset-0 size-full [filter:drop-shadow(0_0.5px_0.4px_rgba(0,0,0,0.5))]"
                  />
                  {/* a plain outline would be painted under the canvas */}
                  {!open && (
                    <span
                      aria-hidden
                      className="pointer-events-none absolute inset-[3px] hidden rounded-[3px] ring-2 ring-white group-focus-visible/strip:block"
                    />
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

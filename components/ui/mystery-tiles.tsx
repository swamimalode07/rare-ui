"use client";

import {
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { cn } from "@/lib/utils";

const FLIP = { type: "spring", stiffness: 170, damping: 19 } as const;
const POP = { type: "spring", stiffness: 380, damping: 17, delay: 0.16 } as const;
const TILT = { stiffness: 260, damping: 22 } as const;
const TRAIL = { stiffness: 420, damping: 34, mass: 0.7 } as const;
const LEAN = { stiffness: 300, damping: 26 } as const;
const TILT_REACH = 11;

// in percent of the board's width
const EDGE = 10;
const GAP = 3.2;

const HOOK = "M20.5 22.5C20.5 14 26 9 33 9S45.5 14 45.5 21C45.5 30.5 33 31.5 33 42";

const DOT_GAP = 9;
const DOT_SIZE = 2.2;
const WAVE_LIFE = 1500;
const WAVE_DELAY = 130;

// paints only the outline of the tile, so the light can slide along its rim
const RIM: CSSProperties = {
  padding: 1.5,
  mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
};

const PILL =
  "rounded-full bg-neutral-950/80 px-4 py-2 text-[14px] leading-5 font-medium whitespace-nowrap text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_0_0_1px_rgb(255_255_255/0.12),0_10px_22px_-8px_rgb(0_0_0/0.6)] backdrop-blur-md";

export type MysteryPrize = {
  id: string;
  label: string;
  content: ReactNode;
};

export type MysteryTilesProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  prizes: MysteryPrize[];
  columns?: number;
  picks?: number;
  color?: string;
  hint?: string;
  cursor?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  onReveal?: (prize: MysteryPrize) => void;
};

type Dot = { x: number; y: number; strength: number; phase: number; speed: number };
type Wave = { x: number; y: number; start: number };

const restingLight = (root: HTMLElement) => ({
  x: root.clientWidth * 0.3,
  y: root.clientHeight * -0.35,
});

function layDots(width: number, height: number, tiles: HTMLElement[]) {
  const dots: Dot[] = [];
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = DOT_GAP / 2; y < height; y += DOT_GAP) {
    for (let x = DOT_GAP / 2; x < width; x += DOT_GAP) {
      const dot = { x, y, strength: 0.2 + random() ** 2 * 0.8, phase: random() * 6.28, speed: 0.4 + random() * 1.4 };
      // the glass is frosted, so nothing sharp may show through it
      const covered = tiles.some(
        (t) =>
          x > t.offsetLeft - 3 &&
          x < t.offsetLeft + t.offsetWidth + 3 &&
          y > t.offsetTop - 3 &&
          y < t.offsetTop + t.offsetHeight + 3,
      );
      if (!covered) dots.push(dot);
    }
  }
  return dots;
}

function drawDots(
  ctx: CanvasRenderingContext2D,
  dots: Dot[],
  waves: Wave[],
  light: { x: number; y: number; power: number },
  now: number,
) {
  const { canvas } = ctx;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const scale = canvas.width / Math.max(1, width);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#000";

  for (const dot of dots) {
    const low = Math.min(1, Math.max(0, (dot.y / height - 0.4) / 0.5));
    const twinkle = 0.7 + 0.3 * Math.sin((now / 1000) * dot.speed + dot.phase);
    const near = Math.exp(-(((dot.x - light.x) ** 2 + (dot.y - light.y) ** 2) / 8000)) * light.power;
    let alpha = dot.strength * twinkle * (0.16 + low * 0.5) + near * 0.4 * (0.4 + dot.strength);
    let size = DOT_SIZE + near * 0.8;
    let { x, y } = dot;
    for (const wave of waves) {
      const age = (now - wave.start) / WAVE_LIFE;
      if (age < 0 || age > 1) continue;
      const far = Math.hypot(dot.x - wave.x, dot.y - wave.y) || 1;
      const front = 40 + (1 - (1 - age) ** 2.4) * height * 1.05;
      const lift = Math.exp(-(((far - front) / 34) ** 2)) * (1 - age) ** 1.2;
      x += ((dot.x - wave.x) / far) * lift * 9;
      y += ((dot.y - wave.y) / far) * lift * 9;
      size += lift * 2.6;
      alpha += lift;
    }
    ctx.globalAlpha = Math.min(1, alpha);
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
  }

  const styles = getComputedStyle(canvas);
  const tint = ctx.createLinearGradient(0, 0, 0, height);
  tint.addColorStop(0.25, styles.color);
  tint.addColorStop(0.62, styles.caretColor);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, width, height);
}

// a crescent along one edge of the mark: the mark, minus itself pushed away from the light
function Crescent({ id, shift }: { id: string; shift: string }) {
  return (
    <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="66" height="66">
      <Mark color="#fff" />
      <g style={{ transform: shift }}>
        <Mark color="#000" />
      </g>
    </mask>
  );
}

function Mark({ color }: { color: string }) {
  return (
    <>
      <path d={HOOK} fill="none" stroke={color} strokeWidth="10" />
      <circle cx="33" cy="54.5" r="5.8" fill={color} />
    </>
  );
}

function QuestionMark() {
  const id = useId();
  return (
    <svg viewBox="0 0 66 66" aria-hidden className="size-[56%] overflow-visible">
      <defs>
        <linearGradient id={`${id}face`} x1="14" y1="4" x2="48" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="[stop-color:var(--mark-top)]" />
          <stop offset="1" className="[stop-color:var(--mark-bottom)]" />
        </linearGradient>
        <Crescent
          id={`${id}wide`}
          shift="translate(calc(var(--lx, -0.4) * -2.6px), calc(var(--ly, -0.9) * -2.6px))"
        />
        <Crescent
          id={`${id}edge`}
          shift="translate(calc(var(--lx, -0.4) * -0.9px), calc(var(--ly, -0.9) * -0.9px))"
        />
        <Crescent
          id={`${id}back`}
          shift="translate(calc(var(--lx, -0.4) * 0.8px), calc(var(--ly, -0.9) * 0.8px))"
        />
      </defs>
      <g
        opacity="0.55"
        style={{ transform: "translate(calc(var(--lx, -0.4) * -2.4px), calc(var(--ly, -0.9) * -2.4px))" }}
      >
        <Mark color="var(--mark-shadow)" />
      </g>
      <Mark color={`url(#${id}face)`} />
      <rect width="66" height="66" className="fill-(--mark-light)" opacity="0.2" mask={`url(#${id}wide)`} />
      <rect width="66" height="66" className="fill-(--mark-low)" mask={`url(#${id}back)`} />
      <rect width="66" height="66" className="fill-(--mark-light)" opacity="0.85" mask={`url(#${id}edge)`} />
    </svg>
  );
}

function Tile({
  prize,
  index,
  open,
  spent,
  lit,
  named,
  onOpen,
  onHover,
  tileRef,
}: {
  prize: MysteryPrize;
  index: number;
  open: boolean;
  spent: boolean;
  lit: string | null;
  named: boolean;
  onOpen: (tile: HTMLElement, mouse: boolean) => void;
  onHover: (hovering: boolean) => void;
  tileRef: (el: HTMLButtonElement | null) => void;
}) {
  const reduced = useReducedMotion() ?? false;
  const [way, setWay] = useState(1);
  const pointer = useRef("");
  // the prize stays mounted until the tile has finished turning back
  const [showing, setShowing] = useState(open);
  if (open && !showing) setShowing(true);

  const tiltX = useSpring(0, TILT);
  const tiltY = useSpring(0, TILT);
  const lift = useMotionValue(0);
  const wasOpen = useRef(open);

  useEffect(() => {
    if (wasOpen.current === open) return;
    wasOpen.current = open;
    if (reduced) return;
    // rises off the board to turn, so its corners never cut through the neighbours
    const run = animate(lift, [lift.get(), open ? 110 : 60, 0], {
      duration: open ? 0.62 : 0.45,
      times: [0, 0.35, 1],
      ease: ["easeOut", [0.45, 0, 0.2, 1]],
    });
    return () => run.stop();
  }, [open, reduced, lift]);

  const lean = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse" || (spent && !open)) return;
    const box = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - box.left) / box.width - 0.5) * 2 * TILT_REACH);
    tiltX.set(((e.clientY - box.top) / box.height - 0.5) * -2 * TILT_REACH);
  };
  const level = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  const press = (e: ReactMouseEvent<HTMLButtonElement>) => {
    if (open || spent) return;
    const box = e.currentTarget.getBoundingClientRect();
    // the pressed side goes down first; a keyboard click has no side
    if (e.detail > 0) setWay(e.clientX < box.left + box.width / 2 ? -1 : 1);
    onOpen(e.currentTarget, e.detail > 0 && pointer.current === "mouse");
  };

  return (
    <button
      ref={tileRef}
      type="button"
      aria-label={open ? `Tile ${index + 1}, ${prize.label}` : `Tile ${index + 1}, closed`}
      aria-disabled={open || spent || undefined}
      data-open={open || undefined}
      onPointerDown={(e) => {
        pointer.current = e.pointerType;
      }}
      onClick={press}
      onPointerEnter={() => onHover(true)}
      onPointerMove={lean}
      onPointerLeave={() => {
        onHover(false);
        level();
      }}
      className={cn(
        "group/tile relative aspect-square cursor-[inherit] rounded-[26%] [perspective:700px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground/70",
        open && "z-10",
      )}
    >
      {/* outside the 3d group, or the turning tile would cut through it */}
      <span
        aria-hidden
        className={cn(
          "absolute -inset-[1.7cqw] rounded-[29%] bg-[color-mix(in_oklab,var(--tile-color)_52%,var(--panel))] transition-[opacity,scale] motion-reduce:transition-none",
          open
            ? "opacity-100 delay-260 duration-400 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            : "scale-[0.86] opacity-0 duration-100 ease-out",
        )}
      />
      <motion.span
        style={{ rotateX: tiltX, rotateY: tiltY, z: lift }}
        className="absolute inset-0 rounded-[inherit] [transform-style:preserve-3d]"
      >
        <motion.span
          initial={false}
          animate={{ rotateY: open ? way * 180 : 0 }}
          transition={reduced ? { duration: 0 } : FLIP}
          onAnimationComplete={() => {
            if (!open) setShowing(false);
          }}
          className="absolute inset-0 rounded-[inherit] [transform-style:preserve-3d]"
        >
          <span
            className={cn(
              "absolute inset-0 rounded-[inherit] [backface-visibility:hidden] transition-[scale] duration-150 ease-out motion-reduce:transition-none",
              !spent && !open && "group-active/tile:scale-[0.95]",
            )}
          >
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(155deg,var(--glass-top),var(--glass-mid)_45%,var(--glass-bottom))] shadow-[inset_0_0_0_0.9cqw_var(--glass-lip),inset_0.5cqw_0.6cqw_1.4cqw_-0.2cqw_var(--glass-edge),inset_-0.5cqw_-0.6cqw_1.4cqw_-0.2cqw_var(--glass-edge-low),0_1px_2px_var(--glass-shadow),0_14px_22px_-12px_var(--glass-shadow)]"
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_30cqw_at_var(--x,50%)_var(--y,-200%),var(--glass-spot),transparent)]"
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(140deg,var(--rim-top),var(--rim-dim)_32%,var(--rim-dim)_64%,var(--rim-low))]"
              style={RIM}
            />
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(circle_32cqw_at_var(--x,50%)_var(--y,-200%),var(--rim),transparent)]"
              style={RIM}
            />
            <span
              aria-hidden
              className={cn(
                "absolute inset-0 rounded-[inherit] transition-opacity duration-500 ease-out",
                lit && !open ? "opacity-100 delay-200" : "opacity-0",
              )}
              style={{
                ...RIM,
                background: `radial-gradient(circle 46cqw at ${lit ?? "50% 50%"}, color-mix(in oklab, var(--tile-color), white 25%), transparent)`,
              }}
            />
            <span
              className={cn(
                "absolute inset-0 flex items-center justify-center transition-opacity duration-300 ease-out",
                spent && !open && "opacity-50",
              )}
            >
              <QuestionMark />
            </span>
          </span>

          <span className="@container absolute inset-0 rotate-y-180 rounded-[inherit] [backface-visibility:hidden] [transform-style:preserve-3d]">
            <span
              aria-hidden
              className="absolute inset-0 overflow-hidden rounded-[inherit] bg-[radial-gradient(circle_at_24%_14%,color-mix(in_oklab,var(--tile-color),white_30%),transparent_55%),radial-gradient(circle_at_82%_96%,color-mix(in_oklab,var(--tile-color),white_16%),transparent_46%),linear-gradient(160deg,var(--tile-color),color-mix(in_oklab,var(--tile-color),black_20%))] shadow-[inset_3cqw_3cqw_5cqw_-2cqw_rgb(255_255_255/0.5),inset_-3cqw_-3cqw_6cqw_-2cqw_rgb(0_0_0/0.28)]"
            >
              <span
                className={cn(
                  "absolute inset-y-[-20%] left-0 w-[60%] -skew-x-18 bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.5)_60%,transparent)] motion-reduce:hidden",
                  open
                    ? "translate-x-[260%] transition-transform delay-300 duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]"
                    : "-translate-x-[160%]",
                )}
              />
            </span>
            <span
              aria-hidden
              className="absolute inset-0 rounded-[inherit] bg-[linear-gradient(140deg,rgb(255_255_255/0.85),rgb(255_255_255/0.12)_38%,rgb(255_255_255/0.06)_62%,rgb(255_255_255/0.45))]"
              style={RIM}
            />
            <motion.span
              initial={false}
              animate={open ? { scale: 1, rotate: 0 } : { scale: 0.55, rotate: way * -16 }}
              transition={reduced || !open ? { duration: 0, delay: reduced ? 0 : 0.25 } : POP}
              style={{ z: 8 }}
              className="absolute inset-0 flex items-center justify-center [backface-visibility:hidden]"
            >
              {showing && prize.content}
            </motion.span>
          </span>
        </motion.span>
      </motion.span>
      {named && (
        <span
          aria-hidden
          className={cn(
            PILL,
            "pointer-events-none absolute top-full left-1/2 mt-1 max-w-[46cqw] -translate-x-1/2 truncate transition-opacity ease-out",
            open ? "opacity-100 delay-250 duration-200" : "opacity-0 duration-100",
          )}
        >
          {showing && prize.label}
        </span>
      )}
    </button>
  );
}

export default function MysteryTiles({
  prizes,
  columns = 3,
  picks = 1,
  color = "#ec1f2b",
  hint = "Pick one",
  cursor = true,
  value,
  defaultValue = [],
  onValueChange,
  onReveal,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ref,
  ...props
}: MysteryTilesProps) {
  const reduced = useReducedMotion() ?? false;
  const [own, setOwn] = useState(defaultValue);
  const opened = value ?? own;
  const spent = opened.length >= picks;

  const rootRef = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLButtonElement | null)[]>([]);
  const [inside, setInside] = useState(false);
  const arrowId = useId();
  const pill = useRef<HTMLDivElement>(null);
  const point = useRef({ x: 0, y: 0 });
  useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  // keeps the label on screen, where it would otherwise widen the page
  const fit = () => {
    const el = pill.current;
    if (!el) return;
    const { clientWidth, clientHeight } = document.documentElement;
    const dx = Math.min(0, clientWidth - 8 - (point.current.x + 32 + el.offsetWidth));
    const dy = Math.min(0, clientHeight - 8 - (point.current.y + 36 + el.offsetHeight));
    el.style.translate = `${dx}px ${dy}px`;
  };
  const [hovered, setHovered] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const light = useRef({ x: 0, y: 0, toX: 0, toY: 0, power: 0, toPower: 0 });
  const waves = useRef<Wave[]>([]);
  const wake = useRef(() => {});
  // null until the first pick, so tiles that start open are not announced
  const [byMouse, setByMouse] = useState<boolean | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const trailX = useSpring(x, TRAIL);
  const trailY = useSpring(y, TRAIL);
  const lean = useSpring(
    useTransform(useVelocity(x), [-1600, 1600], [-16, 16]),
    LEAN,
  );

  const shineAt = useCallback((px: number, py: number, power: number) => {
    Object.assign(light.current, { toX: px, toY: py, toPower: power });
    wake.current();
  }, []);
  const dim = useCallback(() => {
    if (!rootRef.current) return;
    const at = restingLight(rootRef.current);
    shineAt(at.x, at.y, 0);
  }, [shineAt]);

  useEffect(() => {
    if (!inside) return;
    const hide = () => {
      setInside(false);
      dim();
    };
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", hide, { capture: true });
  }, [inside, dim]);

  const count = prizes.length;
  // new prizes bring new tiles, which have to be measured again
  const ids = JSON.stringify(prizes.map((prize) => prize.id));
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!root || !canvas || !ctx) return;
    let dots: Dot[] = [];
    let boxes: { el: HTMLElement; left: number; top: number; half: number }[] = [];
    let frame = 0;
    let before = 0;
    let drawn = 0;
    let visible = false;

    const shine = () => {
      const { x: lx, y: ly } = light.current;
      for (const { el, left, top, half } of boxes) {
        const dx = lx - left - half;
        const dy = ly - top - half;
        const far = Math.max(half * 0.6, Math.hypot(dx, dy));
        el.style.setProperty("--x", `${(lx - left).toFixed(1)}px`);
        el.style.setProperty("--y", `${(ly - top).toFixed(1)}px`);
        el.style.setProperty("--lx", (dx / far).toFixed(3));
        el.style.setProperty("--ly", (dy / far).toFixed(3));
      }
    };

    const tick = (now: number) => {
      const l = light.current;
      const step = reduced ? 1 : 1 - Math.exp(-Math.min(64, now - before) / 70);
      before = now;
      const moving =
        Math.abs(l.toX - l.x) + Math.abs(l.toY - l.y) > 0.3 || Math.abs(l.toPower - l.power) > 0.01;
      if (moving) {
        l.x += (l.toX - l.x) * step;
        l.y += (l.toY - l.y) * step;
        l.power += (l.toPower - l.power) * step;
        shine();
      }
      for (const wave of waves.current) wave.start ||= now + WAVE_DELAY;
      waves.current = waves.current.filter((wave) => now - wave.start < WAVE_LIFE);
      // the idle shimmer is slow enough to draw at a third of the frames
      if (moving || waves.current.length || now - drawn > 48) {
        drawDots(ctx, dots, waves.current, l, reduced ? 0 : now);
        drawn = now;
      }
      frame = visible && (!reduced || moving) ? requestAnimationFrame(tick) : 0;
    };
    const start = () => {
      if (!frame && visible) {
        before = performance.now();
        drawn = 0;
        frame = requestAnimationFrame(tick);
      }
    };
    wake.current = start;

    const measure = () => {
      const els = tiles.current.slice(0, count).filter((el) => el !== null);
      const scale = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(root.clientWidth * scale);
      canvas.height = Math.round(root.clientHeight * scale);
      dots = layDots(root.clientWidth, root.clientHeight, els);
      boxes = els.map((el) => ({
        el,
        left: el.offsetLeft,
        top: el.offsetTop,
        half: el.offsetWidth / 2,
      }));
      if (!light.current.toPower) {
        const at = restingLight(root);
        Object.assign(light.current, { x: at.x, y: at.y, toX: at.x, toY: at.y });
      }
      shine();
      drawDots(ctx, dots, waves.current, light.current, reduced ? 0 : performance.now());
      start();
    };

    const resize = new ResizeObserver(measure);
    resize.observe(root);
    const sight = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    sight.observe(root);
    // the dots are painted with theme colors, which the canvas cannot follow by itself
    const theme = new MutationObserver(() => {
      drawn = 0;
      start();
    });
    theme.observe(document.documentElement, { attributeFilter: ["class", "data-theme"] });
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      sight.disconnect();
      theme.disconnect();
      wake.current = () => {};
    };
  }, [count, ids, columns, color, reduced]);

  const open = (prize: MysteryPrize, tile: HTMLElement, mouse: boolean) => {
    const next = [...opened, prize.id];
    if (value === undefined) setOwn(next);
    setByMouse(mouse);
    onValueChange?.(next);
    onReveal?.(prize);
    if (reduced) return;
    const at = { x: tile.offsetLeft + tile.offsetWidth / 2, y: tile.offsetTop + tile.offsetHeight / 2 };
    waves.current.push({ ...at, start: 0 });
    wake.current();
    for (const other of tiles.current) {
      if (!other || other === tile) continue;
      const dx = other.offsetLeft + other.offsetWidth / 2 - at.x;
      const dy = other.offsetTop + other.offsetHeight / 2 - at.y;
      const far = Math.hypot(dx, dy);
      const push = (tile.offsetWidth * 0.075 * tile.offsetWidth) / far / far;
      other.animate(
        [
          { translate: "0 0", easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
          { translate: `${dx * push}px ${dy * push}px`, offset: 0.3, easing: "cubic-bezier(0.45, 0, 0.2, 1)" },
          { translate: "0 0" },
        ],
        { duration: 620, delay: WAVE_DELAY + far * 0.35 },
      );
    }
  };

  const track = (e: ReactPointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    const root = rootRef.current;
    if (!root || e.pointerType !== "mouse") return;
    const box = root.getBoundingClientRect();
    const px = e.clientX - box.left;
    const py = e.clientY - box.top;
    point.current = { x: e.clientX, y: e.clientY };
    fit();
    x.set(px);
    y.set(py);
    if (!inside) {
      trailX.jump(px);
      trailY.jump(py);
      setInside(true);
    }
    shineAt(px, py, 1);
  };

  const side = (100 - EDGE * 2 - GAP * (columns - 1)) / columns;
  const latest = prizes.findIndex((prize) => prize.id === opened.at(-1));
  const pitch = ((side + GAP) / side) * 100;
  // where the last opened tile sits, seen from another tile, in percent of a tile
  const glowFrom = (i: number) =>
    latest < 0 || latest === i
      ? null
      : `${50 + ((latest % columns) - (i % columns)) * pitch}% ${50 + (Math.floor(latest / columns) - Math.floor(i / columns)) * pitch}%`;

  const target = prizes.find((prize) => prize.id === hovered);
  const tag = target
    ? opened.includes(target.id)
      ? target.label
      : spent
        ? null
        : hint
    : null;
  const [lastTag, setLastTag] = useState(hint);
  if (tag && tag !== lastTag) setLastTag(tag);
  useLayoutEffect(fit, [lastTag]);

  return (
    <div
      ref={rootRef}
      data-slot="mystery-tiles"
      onPointerMove={track}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        setInside(false);
        setHovered(null);
        dim();
      }}
      className={cn(
        "group/tiles @container relative isolate w-[460px] max-w-full rounded-[36px] font-sans select-none",
        "[--bloom:0.55] [--glass-bottom:rgb(238_238_242/0.7)] [--glass-edge-low:rgb(0_0_0/0.1)] [--glass-edge:#fff] [--glass-lip:rgb(255_255_255/0.45)] [--glass-mid:rgb(248_248_250/0.78)] [--glass-shadow:rgb(20_10_14/0.22)] [--glass-spot:rgb(255_255_255/0.9)] [--glass-top:rgb(255_255_255/0.92)] [--mark-bottom:#c6c6cf] [--mark-light:#fff] [--mark-low:rgb(0_0_0/0.38)] [--mark-shadow:rgb(0_0_0/0.2)] [--mark-top:#e2e2e8] [--panel:#f4f4f6] [--rim-dim:rgb(0_0_0/0.07)] [--rim-low:rgb(0_0_0/0.16)] [--rim-top:rgb(0_0_0/0.1)] [--rim:rgb(0_0_0/0.4)]",
        "dark:[--bloom:0.9] dark:[--glass-bottom:rgb(18_16_18/0.5)] dark:[--glass-edge-low:rgb(255_255_255/0.13)] dark:[--glass-edge:rgb(255_255_255/0.22)] dark:[--glass-lip:rgb(255_255_255/0.018)] dark:[--glass-mid:rgb(3_3_4/0.66)] dark:[--glass-shadow:rgb(0_0_0/0.6)] dark:[--glass-spot:rgb(255_255_255/0.1)] dark:[--glass-top:rgb(24_24_27/0.72)] dark:[--mark-bottom:#0c0c0e] dark:[--mark-light:#fff] dark:[--mark-low:rgb(255_255_255/0.22)] dark:[--mark-shadow:#000] dark:[--mark-top:#2b2b30] dark:[--panel:#060607] dark:[--rim-dim:rgb(255_255_255/0.08)] dark:[--rim-low:rgb(255_255_255/0.34)] dark:[--rim-top:rgb(255_255_255/0.42)] dark:[--rim:rgb(255_255_255/0.85)]",
        cursor && inside ? "cursor-none" : "cursor-default",
        className,
      )}
      style={{ "--tile-color": color, ...style } as CSSProperties}
      {...props}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-(--panel)"
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_oklab,var(--tile-color)_72%,transparent),color-mix(in_oklab,var(--tile-color)_52%,transparent)_14%,color-mix(in_oklab,var(--tile-color)_28%,transparent)_27%,color-mix(in_oklab,var(--tile-color)_10%,transparent)_39%,color-mix(in_oklab,var(--tile-color)_3%,transparent)_48%,transparent_56%)]" />
        <div
          className={cn(
            "absolute inset-x-[-20%] bottom-0 h-[62%] origin-bottom bg-[radial-gradient(60%_100%_at_50%_100%,color-mix(in_oklab,var(--tile-color),white_18%),color-mix(in_oklab,var(--tile-color)_40%,transparent)_45%,transparent)] transition-[opacity,scale] duration-900 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            opened.length ? "opacity-85" : "scale-y-75 opacity-45",
          )}
        />
        {prizes.map((prize, i) => (
          <div
            key={prize.id}
            className={cn(
              "absolute -translate-1/2 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--tile-color)_60%,transparent),color-mix(in_oklab,var(--tile-color)_22%,transparent)_52%,transparent)] transition-[opacity,scale] ease-out motion-reduce:transition-none",
              opened.includes(prize.id)
                ? "opacity-(--bloom) delay-150 duration-500"
                : "scale-75 opacity-0 duration-200",
            )}
            style={{
              width: `${side * 2.4}cqw`,
              height: `${side * 2.4}cqw`,
              left: `${EDGE + (i % columns) * (side + GAP) + side / 2}cqw`,
              top: `${EDGE + Math.floor(i / columns) * (side + GAP) + side / 2}cqw`,
            }}
          />
        ))}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 size-full text-foreground/60 caret-[color-mix(in_oklab,var(--tile-color),white_38%)]"
        />
        <div className="absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]" />
      </div>

      <div
        role="group"
        aria-label="Mystery tiles"
        className="grid"
        style={{
          gap: `${GAP}cqw`,
          padding: `${EDGE}cqw`,
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        }}
      >
        {prizes.map((prize, i) => (
          <Tile
            key={prize.id}
            prize={prize}
            index={i}
            open={opened.includes(prize.id)}
            spent={spent}
            lit={glowFrom(i)}
            named={!cursor || !byMouse}
            onOpen={(tile, mouse) => open(prize, tile, mouse)}
            onHover={(hovering) =>
              setHovered((now) => (hovering ? prize.id : now === prize.id ? null : now))
            }
            tileRef={(el) => {
              tiles.current[i] = el;
            }}
          />
        ))}
      </div>

      {cursor && (
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 z-20 transition-opacity duration-150",
            inside ? "opacity-100" : "opacity-0",
          )}
        >
          <motion.div className="absolute top-0 left-0" style={{ x: reduced ? x : trailX, y: reduced ? y : trailY }}>
            <div
              ref={pill}
              className={cn(
                PILL,
                "absolute top-9 left-8 max-w-60 origin-top-left truncate transition-[opacity,scale] duration-150 ease-out motion-reduce:transition-none",
                tag ? "opacity-100" : "scale-95 opacity-0",
              )}
            >
              {lastTag}
            </div>
          </motion.div>
          <motion.div className="absolute top-0 left-0 origin-top-left" style={{ x, y, rotate: reduced ? 0 : lean }}>
            <svg
              viewBox="0 0 40 40"
              className="absolute -top-[4px] -left-[4px] size-11 origin-top-left overflow-visible drop-shadow-[0_8px_8px_rgb(0_0_0/0.4)] transition-[scale] duration-150 ease-out group-active/tiles:scale-[0.86] motion-reduce:transition-none"
            >
              <linearGradient id={arrowId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="color-mix(in oklab, var(--tile-color), white 30%)" />
                <stop offset="0.7" stopColor="color-mix(in oklab, var(--tile-color), black 12%)" />
              </linearGradient>
              <path
                d="M4.2 7.4C3.4 5.2 5.4 3.2 7.6 4L34 13.8C36.6 14.8 36.4 18.4 33.8 19.2L23.6 22.2C22.9 22.4 22.4 22.9 22.2 23.6L19.2 33.8C18.4 36.4 14.8 36.6 13.8 34Z"
                fill={`url(#${arrowId})`}
                stroke="color-mix(in oklab, var(--tile-color), white 58%)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </div>
      )}

      <p role="status" aria-live="polite" className="sr-only">
        {byMouse !== null && prizes.find((prize) => prize.id === opened.at(-1))?.label}
      </p>
    </div>
  );
}

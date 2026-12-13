"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { useChristmas } from "@/lib/christmas";
import { CHRISTMAS_SNOWFALL_ENABLED } from "@/lib/site";

const LAYERS = [
  { density: 0.00005, size: [0.8, 1.6], speed: [12, 20], sway: 6, alpha: 0.35 },
  { density: 0.00003, size: [1.4, 2.4], speed: [22, 34], sway: 10, alpha: 0.6 },
  {
    density: 0.000012,
    size: [2.2, 3.4],
    speed: [36, 52],
    sway: 16,
    alpha: 0.85,
  },
];
const DRIFT_HEIGHT = 34;

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  phase: number;
  alpha: number;
};

const between = ([min, max]: number[]) => min + Math.random() * (max - min);

function makeFlakes(width: number, height: number) {
  return LAYERS.flatMap((layer) =>
    Array.from({ length: Math.round(width * height * layer.density) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: between(layer.size),
      speed: between(layer.speed),
      sway: layer.sway * (0.6 + Math.random() * 0.8),
      phase: Math.random() * Math.PI * 2,
      alpha: layer.alpha,
    })),
  );
}

// low rolling mounds; two waves out of step so the skyline never visibly repeats
function driftPath(width: number) {
  let d = `M0 ${DRIFT_HEIGHT}`;
  for (let x = 0; x <= width; x += 6) {
    const y =
      DRIFT_HEIGHT * 0.45 +
      6 * Math.sin(x / 140 + 0.8) +
      4 * Math.sin(x / 57 + 2.1) +
      2 * Math.sin(x / 23);
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return `${d} L${width} ${DRIFT_HEIGHT} Z`;
}

export default function ChristmasSnow() {
  const show = useChristmas(CHRISTMAS_SNOWFALL_ENABLED);
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = ref.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!el || !canvas || !ctx) return;

    let flakes: Flake[] = [];
    let size = { width: 0, height: 0 };
    let color = "";
    let visible = true;
    let frame = 0;
    let last = 0;
    let time = 0;

    const readColor = () => {
      color = getComputedStyle(canvas).color;
    };

    const draw = () => {
      ctx.clearRect(0, 0, size.width, size.height);
      ctx.fillStyle = color;
      for (const f of flakes) {
        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(
          f.x + Math.sin(time / 1.6 + f.phase) * f.sway,
          f.y,
          f.r,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      // clamped so a backgrounded tab doesn't dump every flake at once on return
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      time += dt;
      for (const f of flakes) {
        f.y += f.speed * dt;
        if (f.y - f.r > size.height) {
          f.y = -f.r;
          f.x = Math.random() * size.width;
        }
      }
      draw();
      frame = requestAnimationFrame(tick);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (reduceMotion) draw();
      else if (visible) frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = { width: w, height: h };
      flakes = makeFlakes(w, h);
      setWidth(w);
      readColor();
      start();
    });
    resize.observe(el);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else cancelAnimationFrame(frame);
    });
    intersection.observe(el);

    // the theme toggle flips a class on <html> without resizing anything
    const theme = new MutationObserver(() => {
      readColor();
      if (reduceMotion) draw();
    });
    theme.observe(document.documentElement, { attributes: true });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
    };
  }, [show, reduceMotion]);

  if (!show) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      data-slot="christmas-snow"
      className="pointer-events-none absolute inset-0"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full text-[#9FB3CC] dark:text-white"
      />
      {width > 0 && (
        <svg
          width={width}
          height={DRIFT_HEIGHT}
          viewBox={`0 0 ${width} ${DRIFT_HEIGHT}`}
          className="absolute bottom-0 left-0 [filter:drop-shadow(0_-1px_2px_rgba(15,23,42,0.08))] dark:[filter:none]"
        >
          <path
            d={driftPath(width)}
            className="fill-white dark:fill-white/90"
          />
        </svg>
      )}
    </div>
  );
}

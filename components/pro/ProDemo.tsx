"use client";

import * as React from "react";
import * as ReactDOM from "react-dom";
import * as jsxRuntime from "react/jsx-runtime";
import * as motion from "motion/react";
import ColorSwatches from "@/components/preview/ColorSwatches";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import { PRO_API } from "@/lib/pro";
import { useIsMobile } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";

type Demo = React.ComponentType;

// a demo is built against these names, so it shares one react, motion and preview state with the page
const SHARED = {
  react: React,
  "react/jsx-runtime": jsxRuntime,
  "react-dom": ReactDOM,
  "motion/react": motion,
  "@/lib/utils": { cn },
  "@site/color-swatches": ColorSwatches,
  "@site/preview-controls": { usePreviewControl },
  "@site/use-media-query": { useIsMobile },
};

const styles = new Map<string, Promise<void>>();
const demos = new Map<string, Promise<Demo>>();

function loadStyles(version: string) {
  const loaded = styles.get(version);
  if (loaded) return loaded;
  const loading = new Promise<void>((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = `${PRO_API}/demo/styles.css?v=${version}`;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      styles.delete(version);
      reject(new Error("styles failed"));
    };
    document.head.append(link);
  });
  styles.set(version, loading);
  return loading;
}

const demoUrl = (name: string) =>
  `${PRO_API}/demo/${encodeURIComponent(name)}.js`;

function loadDemo(name: string) {
  Object.assign(globalThis, { __rareuiPro: SHARED });
  let demo = demos.get(name);
  if (!demo) {
    const url = demoUrl(name);
    demo = import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ url
    ).then(async (mod: { default: Demo; styles: string }) => {
      await loadStyles(mod.styles);
      return mod.default;
    });
    demo.catch(() => demos.delete(name));
    demos.set(name, demo);
  }
  return demo;
}

class Boundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function ProDemo({
  registry,
  fallback,
}: {
  registry: string;
  fallback: React.ReactNode;
}) {
  const [demo, setDemo] = React.useState<{ name: string; Demo: Demo } | null>(
    null,
  );
  const [failed, setFailed] = React.useState<string | null>(null);

  // server rendered, so the script downloads with the page instead of after hydration
  ReactDOM.preloadModule(demoUrl(registry), { as: "script" });

  React.useEffect(() => {
    let cancelled = false;
    loadDemo(registry).then(
      (Demo) => !cancelled && setDemo({ name: registry, Demo }),
      () => !cancelled && setFailed(registry),
    );
    return () => {
      cancelled = true;
    };
  }, [registry]);

  if (failed === registry) return fallback;
  if (demo?.name !== registry) return null;

  return (
    <Boundary key={registry} fallback={fallback}>
      <demo.Demo />
    </Boundary>
  );
}

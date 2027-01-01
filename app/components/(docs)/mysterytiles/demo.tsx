"use client";

import { useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import MysteryTiles from "@/components/ui/mystery-tiles";
import ColorSwatches from "@/components/preview/ColorSwatches";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import { cn } from "@/lib/utils";
import { PRIZES } from "./prizes";

export default function MysteryTilesPage() {
  const [color] = usePreviewControl("color", "#ec1f2b");
  const [opened, setOpened] = useState<string[]>([]);
  const previewRef = useRef<HTMLDivElement>(null);
  const done = opened.length > 0;

  return (
    <div
      ref={previewRef}
      className="relative flex h-full flex-col items-center justify-center gap-5 px-4"
    >
      <MysteryTiles
        prizes={PRIZES}
        color={color}
        value={opened}
        onValueChange={setOpened}
      />
      <button
        type="button"
        inert={!done}
        onClick={() => {
          previewRef.current
            ?.querySelector<HTMLElement>("[data-slot=mystery-tiles] button")
            ?.focus({ preventScroll: true });
          setOpened([]);
        }}
        className={cn(
          "group relative flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground/[0.06] pr-3.5 pl-3 text-[13px] font-medium text-muted-foreground outline-none transition-[opacity,scale,background-color] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground/70 active:scale-[0.96] motion-reduce:transition-none",
          done ? "opacity-100 delay-500" : "opacity-0",
        )}
      >
        <RotateCcw
          aria-hidden
          className="size-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45 motion-reduce:transition-none"
        />
        Pick again
      </button>
      <ColorSwatches
        draggable
        constraintsRef={previewRef}
        className="absolute inset-x-0 bottom-4 mx-auto w-fit rounded-2xl bg-muted px-4 py-2.5 shadow-xl backdrop-blur"
      />
    </div>
  );
}

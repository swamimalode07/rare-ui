"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import Jigsaw from "@/components/ui/jigsaw";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import SoundToggle from "@/components/preview/SoundToggle";
import { cn } from "@/lib/utils";

const PICTURES = [
  {
    src: "/puzzle/starry-night.webp",
    alt: "The Starry Night by Vincent van Gogh",
  },
  {
    src: "/puzzle/pearl-earring.webp",
    alt: "Girl with a Pearl Earring by Johannes Vermeer",
  },
  {
    src: "/puzzle/great-wave.webp",
    alt: "The Great Wave by Hokusai, with Mount Fuji behind it",
  },
];

export default function JigsawPage() {
  const [sound] = usePreviewControl("sound", "false");
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  const picture = PICTURES[round % PICTURES.length];

  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden px-4">
      <SoundToggle className="absolute right-4 bottom-4 md:hidden" />
      <div className="relative w-full max-w-[440px]">
        <Jigsaw
          image={picture.src}
          alt={picture.alt}
          seed={round + 1}
          sound={sound === "true"}
          onComplete={() => setDone(true)}
          className="w-full"
        />
        <button
          type="button"
          inert={!done}
          onClick={(e) => {
            e.currentTarget.parentElement
              ?.querySelector<HTMLElement>("[data-slot=jigsaw] > [tabindex]")
              ?.focus({ preventScroll: true });
            setDone(false);
            setRound((n) => n + 1);
          }}
          className={cn(
            "group absolute inset-x-0 bottom-[14%] mx-auto flex h-9 w-fit cursor-pointer items-center gap-1.5 rounded-full bg-foreground/[0.06] pr-4 pl-3.5 text-[13px] font-medium text-muted-foreground outline-none transition-[opacity,scale,background-color] duration-200 ease-out after:absolute after:-inset-1.5 hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-foreground/70 active:scale-[0.96] motion-reduce:transition-none",
            done ? "opacity-100 delay-1100" : "opacity-0",
          )}
        >
          <RotateCcw
            aria-hidden
            className="size-3.5 transition-transform duration-300 ease-out group-hover:-rotate-45 motion-reduce:transition-none"
          />
          Play again
        </button>
      </div>
    </div>
  );
}

"use client";

import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import Tooltip from "../Tooltip";
import { usePreviewControl } from "./PreviewControls";

export default function SoundToggle({ className }: { className?: string }) {
  const [sound, setSound] = usePreviewControl("sound", "false");
  const on = sound === "true";
  const label = on ? "Turn sound off" : "Turn sound on";
  const Icon = on ? Volume2 : VolumeX;

  return (
    <Tooltip label={label} className={className}>
      <button
        type="button"
        onClick={() => setSound(String(!on))}
        aria-label={label}
        className={cn(
          "cursor-pointer rounded-full bg-popover p-1",
          !on && "text-foreground/50",
        )}
      >
        <Icon className="h-5 w-5" />
      </button>
    </Tooltip>
  );
}

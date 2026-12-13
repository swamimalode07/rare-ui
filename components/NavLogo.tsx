"use client";

import ChristmasLogo from "@/components/ChristmasLogo";
import DiwaliLogo from "@/components/DiwaliLogo";
import HalloweenLogo from "@/components/HalloweenLogo";
import { useChristmas } from "@/lib/christmas";
import { useDiwali } from "@/lib/diwali";
import { useHalloween } from "@/lib/halloween";
import {
  CHRISTMAS_LOGO_ENABLED,
  DIWALI_LOGO_ENABLED,
  HALLOWEEN_LOGO_ENABLED,
} from "@/lib/site";

export default function NavLogo({ hovered }: { hovered: boolean }) {
  const christmas = useChristmas(CHRISTMAS_LOGO_ENABLED);
  const diwali = useDiwali(DIWALI_LOGO_ENABLED);
  const halloween = useHalloween(HALLOWEEN_LOGO_ENABLED);

  if (christmas) return <ChristmasLogo hovered={hovered} />;
  if (diwali) return <DiwaliLogo hovered={hovered} />;
  if (halloween) return <HalloweenLogo hovered={hovered} />;
  return <img src="/logos/Rareui.svg" alt="" className="h-5 w-5" />;
}

"use client";

import { useSyncExternalStore } from "react";
import { OrbitList, type OrbitListItem } from "@/components/ui/orbit-list";
import { usePreviewControl } from "@/components/preview/PreviewControls";
import SoundToggle from "@/components/preview/SoundToggle";
import { useIsMobile } from "@/lib/use-media-query";

const CITIES = [
  { label: "Auckland, New Zealand", zone: "Pacific/Auckland" },
  { label: "Sydney, Australia", zone: "Australia/Sydney" },
  { label: "New York, USA", zone: "America/New_York" },
  { label: "Stockholm, Sweden", zone: "Europe/Stockholm" },
  { label: "Berlin, Germany", zone: "Europe/Berlin" },
  { label: "Oslo, Norway", zone: "Europe/Oslo" },
  { label: "Copenhagen, Denmark", zone: "Europe/Copenhagen" },
  { label: "London, UK", zone: "Europe/London" },
  { label: "Madrid, Spain", zone: "Europe/Madrid" },
  { label: "Helsinki, Finland", zone: "Europe/Helsinki" },
  { label: "Shanghai, China", zone: "Asia/Shanghai" },
  { label: "San Francisco, USA", zone: "America/Los_Angeles" },
  { label: "Tokyo, Japan", zone: "Asia/Tokyo" },
  { label: "São Paulo, Brazil", zone: "America/Sao_Paulo" },
];

const CLOCKS = CITIES.map(
  ({ zone }) =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone: zone,
      hour: "2-digit",
      minute: "2-digit",
    }),
);

const subscribe = (tick: () => void) => {
  const id = window.setInterval(tick, 1000);
  return () => window.clearInterval(id);
};

export default function OrbitListPage() {
  const isMobile = useIsMobile();
  const [sound] = usePreviewControl("sound", "false");
  // null on the server so the clocks never disagree with hydration
  const minute = useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / 60000),
    () => null,
  );

  const items: OrbitListItem[] = CITIES.map((city, i) => ({
    // a phone is too narrow for the country and the time side by side
    label: isMobile ? city.label.split(",")[0] : city.label,
    meta: minute === null ? undefined : CLOCKS[i].format(minute * 60000),
  }));

  return (
    <div className="flex h-full items-center justify-center px-3 md:px-6">
      <OrbitList
        items={items}
        sound={sound === "true"}
        aria-label="World clocks"
        itemHeight={isMobile ? 24 : 37}
        radius={isMobile ? 900 : 790}
        shift={isMobile ? 18 : 78}
        className={
          isMobile
            ? "h-[min(520px,70vh)] text-[18px]"
            : "h-[min(760px,88vh)] max-w-[820px] text-[32px]"
        }
      />
      {isMobile && <SoundToggle className="absolute right-4 bottom-4" />}
    </div>
  );
}

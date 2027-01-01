import type { ReactNode } from "react";
import type { MysteryPrize } from "@/components/ui/mystery-tiles";

const tone = (white: number) => `color-mix(in oklab, var(--tile-color), white ${white}%)`;
const LIGHT = "#fff";
const SOFT = tone(84);
const MID = tone(62);
const DEEP = "color-mix(in oklab, var(--tile-color), black 45%)";

function Art({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className="size-[62cqw] overflow-visible drop-shadow-[0_3px_3px_rgb(0_0_0/0.28)]"
    >
      {children}
    </svg>
  );
}

const wave = (x: number) => Math.sin((x / 42) * Math.PI * 1.7) * 3.2;
const FLAG_CELLS = Array.from({ length: 24 }, (_, i) => {
  const col = i % 6;
  const row = Math.floor(i / 6);
  const [x0, x1] = [col * 7, col * 7 + 7];
  const corner = (x: number, y: number) => `${(14 + x).toFixed(2)},${(15 + y * 7 - wave(x)).toFixed(2)}`;
  return {
    points: [corner(x0, row), corner(x1, row), corner(x1, row + 1), corner(x0, row + 1)].join(" "),
    dark: (col + row) % 2 === 1,
    shade: Math.max(0, -Math.cos(((x0 + 3.5) / 42) * Math.PI * 1.7)) * 0.2,
  };
});

const STAR = Array.from({ length: 10 }, (_, i) => {
  const angle = (i * 36 - 90) * (Math.PI / 180);
  const reach = i % 2 ? 11.5 : 27;
  return `${(32 + Math.cos(angle) * reach).toFixed(2)},${(34 + Math.sin(angle) * reach).toFixed(2)}`;
});
const STAR_TONES = [SOFT, MID, MID, SOFT, MID, LIGHT, SOFT, LIGHT, LIGHT, LIGHT];

const ART: [id: string, label: string, art: ReactNode][] = [
  [
    "ticket",
    "Free ticket",
    <g key="ticket" transform="rotate(-14 32 32)">
      <path d="M9 18h46a3 3 0 0 1 3 3v6a5 5 0 0 0 0 10v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3v-6a5 5 0 0 0 0-10v-6a3 3 0 0 1 3-3Z" fill={LIGHT} />
      <path d="M42 18h13a3 3 0 0 1 3 3v6a5 5 0 0 0 0 10v6a3 3 0 0 1-3 3H42Z" fill={SOFT} />
      <path d="M42 21v23" stroke={MID} strokeWidth="2" strokeDasharray="3 3" />
      <path d="m24.5 24 2.4 5.1 5.6.7-4.1 3.9 1 5.5-4.9-2.7-4.9 2.7 1-5.5-4.1-3.9 5.6-.7Z" fill="var(--tile-color)" />
    </g>,
  ],
  [
    "bolt",
    "Double points",
    <g key="bolt" strokeLinejoin="round" strokeWidth="3">
      <path d="M36 6 14 36h14l-4 22 26-32H35Z" fill={LIGHT} stroke={LIGHT} />
      <path d="M28 36l-4 22 26-32H35Z" fill={SOFT} stroke={SOFT} />
      <path d="M36 6 14 36h14l7-10Z" fill={LIGHT} stroke={LIGHT} />
    </g>,
  ],
  [
    "disc",
    "Vinyl record",
    <g key="disc">
      <circle cx="32" cy="32" r="26" fill="#17171a" />
      <path d="M32 32 14 13.2A26 26 0 0 1 26 6.7ZM32 32l18 18.8a26 26 0 0 1-12 6.5Z" fill="#fff" opacity="0.28" />
      {[22, 18.5, 15].map((r) => (
        <circle key={r} cx="32" cy="32" r={r} fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="0.8" />
      ))}
      <circle cx="32" cy="32" r="10.5" fill={LIGHT} />
      <circle cx="32" cy="32" r="6.5" fill={MID} />
      <circle cx="32" cy="32" r="2.2" fill="#17171a" />
    </g>,
  ],
  [
    "gem",
    "Rare gem",
    <g key="gem" strokeLinejoin="round">
      <path d="M17 11h30l12 15-27 30L5 26Z" fill={SOFT} stroke={LIGHT} strokeWidth="2" />
      <path d="M17 11 5 26h15Z" fill={LIGHT} />
      <path d="M17 11h15L20 26Z" fill={SOFT} />
      <path d="M32 11 20 26h24Z" fill={LIGHT} />
      <path d="M32 11h15l-3 15Z" fill={MID} />
      <path d="m47 11 12 15H44Z" fill={SOFT} />
      <path d="M5 26h15l12 30Z" fill={SOFT} />
      <path d="M20 26h24L32 56Z" fill={tone(74)} />
      <path d="M44 26h15L32 56Z" fill={MID} />
    </g>,
  ],
  [
    "flag",
    "Grand prix",
    <g key="flag" transform="rotate(-4 32 32)">
      <rect x="10.5" y="9" width="3.5" height="50" rx="1.75" fill={LIGHT} />
      <rect x="12.5" y="11" width="1.5" height="47" fill="#000" opacity="0.18" />
      <circle cx="12.25" cy="8" r="3.2" fill={LIGHT} />
      {FLAG_CELLS.map(({ points, dark, shade }) => (
        <g key={points}>
          <polygon points={points} fill={dark ? "#141416" : "#fff"} stroke={dark ? "#141416" : "#fff"} strokeWidth="0.3" />
          <polygon points={points} fill={dark ? "#fff" : "#000"} opacity={shade} />
        </g>
      ))}
    </g>,
  ],
  [
    "star",
    "Early access",
    <g key="star">
      <polygon points={STAR.join(" ")} fill={LIGHT} stroke={LIGHT} strokeWidth="3" strokeLinejoin="round" />
      {STAR.map((point, i) => (
        <polygon key={point} points={`32,34 ${point} ${STAR[(i + 1) % 10]}`} fill={STAR_TONES[i]} />
      ))}
    </g>,
  ],
  [
    "crown",
    "VIP for a day",
    <g key="crown" strokeLinejoin="round">
      <path d="M9 21 20 32 32 12l12 20 11-11-5 28H14Z" fill={LIGHT} stroke={LIGHT} strokeWidth="3" />
      <path d="M32 12l12 20 11-11-5 28H32Z" fill={SOFT} />
      <path d="M14 45h36l-1 7a2 2 0 0 1-2 1.5H17a2 2 0 0 1-2-1.5Z" fill={MID} />
      <circle cx="9" cy="19" r="3.8" fill={LIGHT} />
      <circle cx="32" cy="10" r="4.2" fill={LIGHT} />
      <circle cx="55" cy="19" r="3.8" fill={SOFT} />
      <path d="m32 31 4 5.5-4 5.5-4-5.5Z" fill="var(--tile-color)" />
    </g>,
  ],
  [
    "gift",
    "Mystery box",
    <g key="gift">
      <path d="M32 20c-4-11-16-12-16-5 0 5 9 6 16 5Zm0 0c4-11 16-12 16-5 0 5-9 6-16 5Z" fill="none" stroke={LIGHT} strokeWidth="4" strokeLinejoin="round" />
      <path d="M11 31h42v22a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4Z" fill={SOFT} />
      <path d="M11 31h42v3.5H11Z" fill={MID} />
      <rect x="7" y="20" width="50" height="12" rx="3" fill={LIGHT} />
      <path d="M27 20h10v37H27Z" fill="var(--tile-color)" />
      <path d="M27 32h10v3H27Z" fill={DEEP} opacity="0.5" />
    </g>,
  ],
  [
    "coffee",
    "A coffee on us",
    <g key="coffee">
      <path d="M45 30h4a7 7 0 0 1 0 14h-5" fill="none" stroke={SOFT} strokeWidth="4.5" />
      <path d="M11 25h36v17a13 13 0 0 1-13 13H24a13 13 0 0 1-13-13Z" fill={LIGHT} />
      <path d="M36 25h11v17a13 13 0 0 1-13 13h-4c5-2 6-8 6-14Z" fill={SOFT} />
      <ellipse cx="29" cy="25.5" rx="18" ry="4.5" fill={SOFT} />
      <ellipse cx="29" cy="25.9" rx="14.5" ry="2.9" fill={DEEP} />
      <path d="M23 17c-3-3 3-5 0-9M34 17c-3-3 3-5 0-9" fill="none" stroke={LIGHT} strokeWidth="2.8" strokeLinecap="round" opacity="0.85" />
    </g>,
  ],
];

export const PRIZES: MysteryPrize[] = ART.map(([id, label, art]) => ({
  id,
  label,
  content: <Art>{art}</Art>,
}));

export const INPUT =
  "h-12 w-full rounded-2xl bg-foreground/[0.05] px-4 text-base font-medium outline-none ring-[#FC4C01] placeholder:text-muted-foreground focus-visible:ring-2 sm:text-sm";

const BUTTON =
  "flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-2xl px-6 font-runde text-sm font-semibold transition-colors duration-150 ease-out disabled:cursor-default disabled:opacity-60";

export const SOLID = `${BUTTON} bg-[#FC4C01] text-white hover:bg-[#e64500]`;

export const SUBTLE = `${BUTTON} bg-foreground/[0.06] hover:bg-foreground/10`;

export const CARD = "flex flex-col gap-5 rounded-3xl bg-card/60 p-6 dark:bg-muted/60";

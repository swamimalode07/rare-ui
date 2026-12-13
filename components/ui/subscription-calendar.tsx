"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from "motion/react";
import { cn } from "@/lib/utils";

export type Subscription = {
  id?: string;
  // a Date, or a "YYYY-MM-DD" string read as a local calendar day
  date: Date | string;
  name: string;
  price?: ReactNode;
  icon?: ReactNode;
  color?: string;
};

export type SubscriptionCalendarProps = Omit<
  ComponentProps<"div">,
  "onSelect" | "defaultValue"
> & {
  subscriptions?: Subscription[];
  month?: Date;
  defaultMonth?: Date;
  onMonthChange?: (month: Date) => void;
  expandOnClick?: boolean;
  selectable?: boolean;
  selected?: Date | null;
  defaultSelected?: Date | null;
  onSelect?: (date: Date, subscriptions: Subscription[]) => void;
  onDayClick?: (date: Date, subscriptions: Subscription[]) => void;
  summaryLabel?: ReactNode;
  summaryValue?: ReactNode;
  showNavigation?: boolean;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_DOTS = 3;
const CLOSE_DELAY = 90;
const DEFAULT_DOT = "#a1a1aa";
// geometry the card placement is computed from; keep in step with the size-[42px], gap-[5px] and w-56 classes
const TILE = 42;
const GAP = 5;
const CARD_WIDTH = 224;
const GRID_WIDTH = TILE * 7 + GAP * 6;
const TILE_RADIUS = 10;
const SHEET_RADIUS = 20;

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];
// springs for anything that travels, so a second click retargets mid-flight instead of restarting
const SLIDE: Transition = { type: "spring", duration: 0.5, bounce: 0 };
const FADE: Transition = { duration: 0.24, ease: EASE_OUT };
const LEAVE: Transition = { duration: 0.16, ease: EASE_OUT };
const POP: Transition = { type: "spring", duration: 0.3, bounce: 0.1 };
const GLIDE: Transition = { type: "spring", duration: 0.38, bounce: 0.06 };
const MORPH: Transition = { type: "spring", duration: 0.46, bounce: 0.08 };

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const dayKey = (date: Date) =>
  `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

// "2024-06-02" would parse as utc midnight and drift a day west of greenwich
const toLocalDate = (value: Date | string) => {
  if (value instanceof Date) return value;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
};

export function SubscriptionCalendar({
  subscriptions = [],
  month,
  defaultMonth,
  onMonthChange,
  expandOnClick = true,
  selectable = false,
  selected,
  defaultSelected = null,
  onSelect,
  onDayClick,
  summaryLabel,
  summaryValue,
  showNavigation = true,
  className,
  onKeyDown,
  ...props
}: SubscriptionCalendarProps) {
  const [uncontrolledMonth, setUncontrolledMonth] = useState(() =>
    startOfMonth(defaultMonth ?? new Date()),
  );
  const [uncontrolledSelected, setUncontrolledSelected] = useState<Date | null>(
    defaultSelected,
  );
  const [direction, setDirection] = useState(0);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [gliding, setGliding] = useState(false);
  const [expanded, setExpanded] = useState<Date | null>(null);
  const closeTimer = useRef<number>(undefined);
  const lastPointer = useRef("mouse");
  const tiles = useRef(new Map<string, HTMLButtonElement>());
  const closeButton = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<string | null>(null);
  // set while focus is handed back to a day, so that focus doesn't reopen the hover card
  const restoring = useRef(false);
  const reduceMotion = Boolean(useReducedMotion());
  const id = useId();

  const visibleMonth = month ? startOfMonth(month) : uncontrolledMonth;
  const selectedDate = selected === undefined ? uncontrolledSelected : selected;
  const year = visibleMonth.getFullYear();
  const monthIndex = visibleMonth.getMonth();
  const monthLabel = visibleMonth
    .toLocaleString("en-US", { month: "short" })
    .toUpperCase();
  const expandedKey = expanded ? dayKey(expanded) : null;

  const byDay = new Map<string, Subscription[]>();
  for (const subscription of subscriptions) {
    const key = dayKey(toLocalDate(subscription.date));
    byDay.set(key, [...(byDay.get(key) ?? []), subscription]);
  }
  const expandedRenewals = expandedKey ? (byDay.get(expandedKey) ?? []) : [];

  const leading = visibleMonth.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cellCount = Math.ceil((leading + daysInMonth) / 7) * 7;
  const cells = Array.from({ length: cellCount }, (_, index) => {
    const day = index - leading + 1;
    return day >= 1 && day <= daysInMonth
      ? new Date(year, monthIndex, day)
      : null;
  });

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  // focus follows the sheet in and back to the day it came from
  useEffect(() => {
    if (expandedKey) {
      closeButton.current?.focus({ preventScroll: true });
    } else if (returnTo.current) {
      restoring.current = true;
      tiles.current.get(returnTo.current)?.focus({ preventScroll: true });
      restoring.current = false;
      returnTo.current = null;
    }
  }, [expandedKey]);

  const motionOf = (transition: Transition): Transition =>
    reduceMotion ? { duration: 0 } : transition;

  const shiftMonth = (step: number) => {
    const next = new Date(year, monthIndex + step, 1);
    setDirection(step);
    setOpenKey(null);
    if (!month) setUncontrolledMonth(next);
    onMonthChange?.(next);
  };

  const openDay = (key: string) => {
    window.clearTimeout(closeTimer.current);
    // moving from one open day to another glides the card instead of replaying its entrance
    setGliding(openKey !== null && openKey !== key);
    setOpenKey(key);
  };

  const closeDay = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenKey(null), CLOSE_DELAY);
  };

  const collapse = () => {
    returnTo.current = expandedKey;
    setExpanded(null);
  };

  const handleDayClick = (
    date: Date,
    renewals: Subscription[],
    fromPointer: boolean,
  ) => {
    const key = dayKey(date);
    if (expandOnClick) {
      window.clearTimeout(closeTimer.current);
      setOpenKey(null);
      setExpanded(date);
    } else if (
      renewals.length &&
      fromPointer &&
      lastPointer.current !== "mouse"
    ) {
      // touch has no hover, so without the sheet a tap is what opens the card
      setOpenKey((current) => (current === key ? null : key));
    }
    if (selectable) {
      if (selected === undefined) setUncontrolledSelected(date);
      onSelect?.(date, renewals);
    }
    onDayClick?.(date, renewals);
  };

  return (
    <div
      data-slot="subscription-calendar"
      className={cn(
        "relative w-[324px] select-none font-runde text-black antialiased [--tile:#ffffff] dark:text-white dark:[--tile:#1c1c1e]",
        className,
      )}
      {...props}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (expandedKey) collapse();
          else setOpenKey(null);
        }
        onKeyDown?.(event);
      }}
    >
      <div inert={expandedKey !== null}>
        <div className="mb-[14px] flex items-end justify-between gap-4">
          <div className="flex items-center gap-1.5">
            <h2
              aria-live="polite"
              className="relative flex overflow-hidden text-[26px] font-bold leading-none tracking-[-0.025em]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${year}-${monthIndex}`}
                  initial={
                    reduceMotion
                      ? false
                      : { y: direction >= 0 ? "100%" : "-100%", opacity: 0 }
                  }
                  animate={{ y: 0, opacity: 1 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : {
                          y: direction >= 0 ? "-100%" : "100%",
                          opacity: 0,
                          transition: LEAVE,
                        }
                  }
                  transition={motionOf({ y: SLIDE, opacity: FADE })}
                  className="block whitespace-nowrap py-0.5"
                >
                  {monthLabel}{" "}
                  <span className="text-black/35 dark:text-white/40">
                    {year}
                  </span>
                </motion.span>
              </AnimatePresence>
            </h2>
            {showNavigation && (
              <div className="flex items-center">
                {[
                  { step: -1, label: "Previous month", Icon: ChevronLeft },
                  { step: 1, label: "Next month", Icon: ChevronRight },
                ].map(({ step, label, Icon }) => (
                  <button
                    key={step}
                    type="button"
                    aria-label={label}
                    onClick={() => shiftMonth(step)}
                    className="relative grid size-6 place-items-center rounded-full text-black/40 outline-none transition-[background-color,color,scale] duration-150 ease-out before:absolute before:-inset-2 hover:bg-black/[0.06] hover:text-black focus-visible:ring-2 focus-visible:ring-black/20 active:scale-[0.97] dark:text-white/40 dark:hover:bg-white/[0.08] dark:hover:text-white dark:focus-visible:ring-white/25"
                  >
                    <Icon className="size-3.5" strokeWidth={2.5} />
                  </button>
                ))}
              </div>
            )}
          </div>
          {(summaryLabel || summaryValue) && (
            <div className="text-right">
              {summaryLabel && (
                <p className="text-[11px] leading-none text-black/45 dark:text-white/45">
                  {summaryLabel}
                </p>
              )}
              {summaryValue && (
                <p className="mt-1.5 text-[17px] font-semibold leading-none tabular-nums tracking-[-0.01em]">
                  {summaryValue}
                </p>
              )}
            </div>
          )}
        </div>

        <div className="mb-[7px] grid grid-cols-[repeat(7,42px)] gap-[5px]">
          {WEEKDAYS.map((weekday) => (
            <span
              key={weekday}
              className="flex h-4 items-center justify-center rounded-full bg-black/[0.06] text-[9px] font-semibold uppercase leading-none tracking-[0.05em] text-black/55 dark:bg-white/[0.09] dark:text-white/60"
            >
              {weekday}
            </span>
          ))}
        </div>

        {/* the outgoing month leaves the flow, so the wrapper can ease between four, five and six rows */}
        <motion.div
          layout={!reduceMotion}
          transition={SLIDE}
          className="relative"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={`${year}-${monthIndex}`}
              role="grid"
              aria-label={`${monthLabel} ${year}`}
              initial={
                reduceMotion
                  ? false
                  : { x: direction * 24, opacity: 0, filter: "blur(3px)" }
              }
              animate={{ x: 0, opacity: 1, filter: "blur(0px)" }}
              exit={
                reduceMotion
                  ? { opacity: 0 }
                  : {
                      x: direction * -16,
                      opacity: 0,
                      filter: "blur(3px)",
                      transition: LEAVE,
                    }
              }
              transition={motionOf({ x: SLIDE, opacity: FADE, filter: FADE })}
              className="grid grid-cols-[repeat(7,42px)] gap-[5px]"
            >
              {cells.map((date, index) => {
                if (!date) {
                  return (
                    <span
                      key={`blank-${index}`}
                      aria-hidden
                      className="size-[42px] rounded-[10px] bg-black/[0.03] dark:bg-white/[0.025]"
                    />
                  );
                }
                const key = dayKey(date);
                const renewals = byDay.get(key) ?? [];
                const open =
                  openKey === key && renewals.length > 0 && !expandedKey;
                const isExpanded = expandedKey === key;
                const isSelected =
                  selectable &&
                  selectedDate !== null &&
                  dayKey(selectedDate) === key;
                const column = index % 7;
                const tileLeft = column * (TILE + GAP);
                // centered on the day, then clamped so the card never leaves the grid
                const cardLeft = Math.min(
                  Math.max(tileLeft + TILE / 2 - CARD_WIDTH / 2, 0),
                  GRID_WIDTH - CARD_WIDTH,
                );
                const below = index < 7;
                const label = date.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                });
                return (
                  <div
                    key={key}
                    className={cn("relative size-[42px]", open && "z-10")}
                  >
                    {/* while its sheet is open the day leaves a quiet slot, so the grid never reflows */}
                    {isExpanded ? (
                      <span
                        aria-hidden
                        className="block size-full rounded-[10px] bg-black/[0.03] dark:bg-white/[0.025]"
                      />
                    ) : (
                      <motion.button
                        ref={(node) => {
                          if (node) tiles.current.set(key, node);
                          else tiles.current.delete(key);
                        }}
                        type="button"
                        layoutId={
                          expandOnClick && !reduceMotion
                            ? `${id}-${key}`
                            : undefined
                        }
                        data-slot="subscription-calendar-day"
                        data-selected={isSelected || undefined}
                        aria-label={
                          renewals.length
                            ? `${label}, ${renewals.map((renewal) => renewal.name).join(", ")}`
                            : label
                        }
                        aria-haspopup={expandOnClick ? "dialog" : undefined}
                        aria-pressed={selectable ? isSelected : undefined}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse" && renewals.length)
                            openDay(key);
                        }}
                        onPointerLeave={(event) => {
                          if (event.pointerType === "mouse") closeDay();
                        }}
                        onFocus={(event) => {
                          // pointer focus is handled by hover and tap; only keyboard focus opens it here
                          if (
                            renewals.length &&
                            !restoring.current &&
                            event.currentTarget.matches(":focus-visible")
                          )
                            openDay(key);
                        }}
                        onBlur={closeDay}
                        onPointerDown={(event) => {
                          lastPointer.current = event.pointerType;
                        }}
                        onClick={(event) =>
                          handleDayClick(date, renewals, event.detail > 0)
                        }
                        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                        transition={{ ...POP, layout: motionOf(MORPH) }}
                        style={{ borderRadius: TILE_RADIUS }}
                        className={cn(
                          // the dots borrow --tile for their outline, so they stay cut cleanly out of the tile in any state
                          "group relative block size-full bg-[var(--tile)] shadow-[0_0_0_1px_rgba(0,0,0,0.045),0_1px_1px_rgba(0,0,0,0.04)] outline-none transition-[background-color,box-shadow] duration-150 ease-out hover:[--tile:#f6f6f7] focus-visible:ring-2 focus-visible:ring-black/25 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.045)] dark:hover:[--tile:#242426] dark:focus-visible:ring-white/30",
                          isSelected &&
                            "ring-2 ring-black/80 dark:ring-white/85",
                        )}
                      >
                        {/* fades back in once the tile has shrunk home, so nothing is seen stretching */}
                        <motion.span
                          initial={
                            expandOnClick && !reduceMotion
                              ? { opacity: 0 }
                              : false
                          }
                          animate={{ opacity: 1 }}
                          transition={{ ...FADE, delay: 0.26 }}
                          className="absolute inset-0"
                        >
                          {renewals[0]?.icon && (
                            <span
                              aria-hidden
                              className="absolute left-1/2 top-[7px] size-[15px] -translate-x-1/2 transition-transform duration-200 ease-out group-hover:scale-[1.08] [&>*]:absolute [&>*]:inset-0 [&>*]:size-full [&>*]:object-contain"
                            >
                              {renewals[0].icon}
                            </span>
                          )}
                          {renewals.length > 0 && (
                            <span
                              aria-hidden
                              className="absolute right-[5px] top-[5px] flex -space-x-[2px]"
                            >
                              {renewals
                                .slice(0, MAX_DOTS)
                                .map((renewal, dot) => (
                                  <span
                                    key={renewal.id ?? dot}
                                    className="size-[5px] rounded-full shadow-[0_0_0_1.5px_var(--tile)] transition-shadow duration-150"
                                    style={{
                                      background: renewal.color ?? DEFAULT_DOT,
                                    }}
                                  />
                                ))}
                            </span>
                          )}
                          <span className="absolute inset-x-0 bottom-[6px] text-center text-[10px] font-medium leading-none tabular-nums text-black/55 dark:text-white/65">
                            {String(date.getDate()).padStart(2, "0")}
                          </span>
                        </motion.span>
                      </motion.button>
                    )}

                    <AnimatePresence custom={gliding}>
                      {open && (
                        <motion.div
                          role="tooltip"
                          // one shared card glides between days instead of fading out and back in
                          layoutId={reduceMotion ? undefined : `${id}-card`}
                          // keep the card solid while it travels; its content swap handles the change on its own
                          layoutCrossfade={false}
                          data-slot="subscription-calendar-card"
                          custom={gliding}
                          variants={{
                            exit: (glide: boolean) =>
                              glide
                                ? { opacity: 0, transition: { duration: 0 } }
                                : reduceMotion
                                  ? { opacity: 0 }
                                  : {
                                      opacity: 0,
                                      scale: 0.96,
                                      y: below ? -2 : 2,
                                      transition: LEAVE,
                                    },
                          }}
                          initial={
                            gliding
                              ? false
                              : reduceMotion
                                ? { opacity: 0 }
                                : {
                                    opacity: 0,
                                    scale: 0.94,
                                    y: below ? -4 : 4,
                                  }
                          }
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit="exit"
                          transition={motionOf({ ...POP, layout: GLIDE })}
                          className={cn(
                            // it only shows details, so the pointer passes through to the days it covers
                            "pointer-events-none absolute w-56 rounded-2xl border border-black/[0.06] bg-white p-1 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_12px_32px_-8px_rgba(0,0,0,0.22)] dark:border-white/[0.08] dark:bg-[#1c1c1e] dark:shadow-[0_1px_2px_rgba(0,0,0,0.5),0_16px_40px_-8px_rgba(0,0,0,0.75)]",
                            // the first row opens downward so the card never covers the weekday row
                            below
                              ? "top-[calc(100%+8px)]"
                              : "bottom-[calc(100%+8px)]",
                          )}
                          style={{
                            left: cardLeft - tileLeft,
                            transformOrigin: `${tileLeft + TILE / 2 - cardLeft}px ${below ? "0%" : "100%"}`,
                          }}
                        >
                          {/* counter-scaled while the card glides, so text never stretches between days of different heights */}
                          <motion.div
                            layout={reduceMotion ? false : "position"}
                            initial={reduceMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={motionOf({ ...FADE, delay: 0.04 })}
                          >
                            <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-medium text-black/45 dark:text-white/45">
                              Renews{" "}
                              {date.toLocaleDateString("en-US", {
                                weekday: "short",
                                month: "short",
                                day: "numeric",
                              })}
                            </p>
                            <ul className="flex flex-col">
                              {renewals.map((renewal, item) => (
                                <li
                                  key={renewal.id ?? item}
                                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5"
                                >
                                  <span className="relative size-7 shrink-0 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] [&>img]:absolute [&>img]:left-[6px] [&>img]:top-[6px] [&>img]:size-4 [&>img]:object-contain [&>svg]:absolute [&>svg]:left-[6px] [&>svg]:top-[6px] [&>svg]:size-4">
                                    {renewal.icon}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-[-0.01em]">
                                    {renewal.name}
                                  </span>
                                  {renewal.price && (
                                    <span className="shrink-0 text-[13px] tabular-nums text-black/55 dark:text-white/55">
                                      {renewal.price}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>

      {expanded && (
        <motion.div
          role="dialog"
          aria-modal
          aria-label={expanded.toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
          data-slot="subscription-calendar-sheet"
          layoutId={reduceMotion ? undefined : `${id}-${expandedKey}`}
          initial={reduceMotion ? { opacity: 0 } : false}
          animate={{ opacity: 1 }}
          transition={{ layout: motionOf(MORPH), opacity: { duration: 0.15 } }}
          style={{ borderRadius: SHEET_RADIUS }}
          className="absolute -inset-2 z-20 overflow-hidden bg-[var(--tile)] shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_24px_48px_-16px_rgba(0,0,0,0.25)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.07),0_24px_48px_-16px_rgba(0,0,0,0.8)]"
        >
          {/* waits for the morph to mostly land, so the sheet reads as the day growing, not text stretching */}
          <motion.div
            layout={reduceMotion ? false : "position"}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={motionOf({ ...FADE, delay: 0.16 })}
            className="flex h-full flex-col p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-black/45 dark:text-white/45">
                  {expanded.toLocaleDateString("en-US", { weekday: "long" })}
                </p>
                <p className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-[44px] font-bold leading-[0.85] tabular-nums tracking-[-0.04em]">
                    {String(expanded.getDate()).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] font-semibold tracking-[-0.01em] text-black/40 dark:text-white/40">
                    {expanded.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </p>
              </div>
              <button
                ref={closeButton}
                type="button"
                aria-label="Close"
                onClick={collapse}
                className="relative grid size-7 shrink-0 place-items-center rounded-full bg-black/[0.05] text-black/55 outline-none transition-[background-color,color,scale] duration-150 ease-out before:absolute before:-inset-1.5 hover:bg-black/[0.09] hover:text-black focus-visible:ring-2 focus-visible:ring-black/20 active:scale-[0.97] dark:bg-white/[0.07] dark:text-white/60 dark:hover:bg-white/[0.12] dark:hover:text-white dark:focus-visible:ring-white/25"
              >
                <X className="size-3.5" strokeWidth={2.5} />
              </button>
            </div>

            <p className="mb-2.5 mt-5 text-[11px] font-semibold uppercase tracking-[0.05em] text-black/40 dark:text-white/40">
              {expandedRenewals.length === 0
                ? "Renewals"
                : expandedRenewals.length === 1
                  ? "1 renewal"
                  : `${expandedRenewals.length} renewals`}
            </p>

            {expandedRenewals.length === 0 ? (
              <p className="grid flex-1 place-items-center rounded-2xl bg-black/[0.03] text-[13px] text-black/45 dark:bg-white/[0.03] dark:text-white/45">
                Nothing renews this day.
              </p>
            ) : (
              <ul className="-mx-1 flex flex-col gap-1 overflow-y-auto px-1">
                {expandedRenewals.map((renewal, item) => (
                  <motion.li
                    key={renewal.id ?? item}
                    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={motionOf({
                      ...FADE,
                      delay: 0.2 + item * 0.04,
                    })}
                    className="flex items-center gap-3 rounded-2xl bg-black/[0.03] p-2.5 pr-3.5 dark:bg-white/[0.04]"
                  >
                    <span className="relative size-10 shrink-0 rounded-xl bg-[var(--tile)] shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] [&>img]:absolute [&>img]:left-[10px] [&>img]:top-[10px] [&>img]:size-5 [&>img]:object-contain [&>svg]:absolute [&>svg]:left-[10px] [&>svg]:top-[10px] [&>svg]:size-5">
                      {renewal.icon}
                    </span>
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="truncate text-[14px] font-semibold tracking-[-0.01em]">
                        {renewal.name}
                      </span>
                      <span
                        aria-hidden
                        className="size-[6px] shrink-0 rounded-full"
                        style={{ background: renewal.color ?? DEFAULT_DOT }}
                      />
                    </span>
                    {renewal.price && (
                      <span className="shrink-0 text-[14px] font-semibold tabular-nums tracking-[-0.01em]">
                        {renewal.price}
                      </span>
                    )}
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}

export default SubscriptionCalendar;

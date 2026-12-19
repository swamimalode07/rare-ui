import { cn } from "@/lib/utils";

export default function ProBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center rounded-full bg-[#D14000] px-2.5 font-runde text-[11px] font-semibold leading-none text-white",
        className,
      )}
    >
      Pro
    </span>
  );
}

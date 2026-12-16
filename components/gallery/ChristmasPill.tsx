import Image from "next/image";
import { cn } from "@/lib/utils";

export default function ChristmasPill({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[22px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white pl-1.5 pr-2.5 text-[11px] font-semibold leading-none tracking-[-0.01em] text-[#c8102e] shadow-[0_0_0_1px_rgba(200,16,46,0.1),0_2px_6px_-1px_rgba(0,0,0,0.25)]",
        className,
      )}
    >
      <Image
        src="/christmas/reindeer.png"
        alt=""
        width={15}
        height={18}
        className="pointer-events-none h-[18px] w-[15px] -translate-y-px"
      />
      Christmas drop
    </span>
  );
}

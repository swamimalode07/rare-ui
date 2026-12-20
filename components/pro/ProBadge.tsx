import { cn } from "@/lib/utils";

// the rare ui flower drawn as one outline, around a dollar sign
export function ProIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label="Pro"
      className={cn("size-4 shrink-0", className)}
    >
      <path d="M7.24 5.75A5.05 5.05 0 0 1 16.76 5.75A5.05 5.05 0 0 1 19.70 14.80A5.05 5.05 0 0 1 12.00 20.40A5.05 5.05 0 0 1 4.30 14.80A5.05 5.05 0 0 1 7.24 5.75Z" />
      <path d="M15.2 8.8h-4.6a1.8 1.8 0 0 0 0 3.6h2.8a1.8 1.8 0 0 1 0 3.6H8.8M12 6.9v11" />
    </svg>
  );
}

export default function ProBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-[30px] items-center justify-center rounded-full bg-[#FC4C01] text-white",
        className,
      )}
    >
      <ProIcon className="size-[22px]" />
    </span>
  );
}

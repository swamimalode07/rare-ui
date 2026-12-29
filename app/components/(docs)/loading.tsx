export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full items-center justify-center transition-opacity delay-200 duration-200 ease-out starting:opacity-0"
    >
      <div className="size-5 animate-spin rounded-full border-2 border-foreground/10 border-t-foreground/60 motion-reduce:animate-none" />
    </div>
  );
}

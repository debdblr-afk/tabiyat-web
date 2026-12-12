import { cn } from "@/lib/utils";

export function DemoChip({
  className,
  label = "demo data",
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-muted",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#C9A227]" aria-hidden="true" />
      {label}
    </span>
  );
}

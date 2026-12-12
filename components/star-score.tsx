import { Star } from "lucide-react";

import { starValue } from "@/lib/format";
import { cn } from "@/lib/utils";

export function StarScore({
  reviewQuality,
  className,
  size = "md",
}: {
  reviewQuality: number;
  className?: string;
  size?: "sm" | "md";
}) {
  const value = starValue(reviewQuality);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-medium text-ink",
        size === "sm" ? "text-sm" : "text-[15px]",
        className,
      )}
      title="Bayesian quality score, weighted for small samples"
      aria-label={`Bayesian quality score ${value} out of 5`}
    >
      <Star
        aria-hidden="true"
        size={size === "sm" ? 14 : 16}
        className="fill-[#C9A227] text-[#C9A227]"
      />
      {value}
    </span>
  );
}

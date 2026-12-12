import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function StarRow({
  value,
  size = 13,
  className,
}: {
  value: number;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center gap-0.5", className)}
      aria-label={`${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          aria-hidden="true"
          size={size}
          className={
            star <= Math.round(value)
              ? "fill-[#C9A227] text-[#C9A227]"
              : "text-[#d9d5cc]"
          }
        />
      ))}
    </span>
  );
}

export function RatingDistribution({
  reviews,
}: {
  reviews: Array<{ rating: number }>;
}) {
  const counts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => Math.round(review.rating) === rating).length,
  }));
  const total = reviews.length || 1;

  return (
    <div className="space-y-1.5" aria-label="Star distribution">
      {counts.map((row) => (
        <div
          key={row.rating}
          className="grid grid-cols-[26px_1fr_24px] items-center gap-2"
        >
          <span className="text-[11px] tabular-nums text-muted">
            {row.rating} ★
          </span>
          <span className="h-1.5 overflow-hidden rounded-full bg-[#efede7]">
            <span
              className="block h-full rounded-full bg-accent"
              style={{ width: `${Math.round((row.count / total) * 100)}%` }}
            />
          </span>
          <span className="text-right text-[11px] tabular-nums text-muted">
            {row.count}
          </span>
        </div>
      ))}
    </div>
  );
}

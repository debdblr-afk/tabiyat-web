import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium leading-5",
  {
    variants: {
      variant: {
        neutral: "border-line bg-paper text-muted",
        accent: "border-[#cfe5e1] bg-accent-soft text-accent-strong",
        outline: "border-line bg-transparent text-ink",
        amber: "border-[#efe2c4] bg-amber-soft text-amber-ink",
        muted: "border-transparent bg-[#f1efe9] text-muted",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

function Badge({
  className,
  variant,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

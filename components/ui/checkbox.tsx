import * as React from "react";

import { cn } from "@/lib/utils";

function Checkbox({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type="checkbox"
      className={cn(
        "mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded-[4px] border border-line accent-[#0f766e]",
        className,
      )}
      {...props}
    />
  );
}

export { Checkbox };

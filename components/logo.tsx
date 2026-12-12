import Link from "next/link";

import { cn } from "@/lib/utils";

export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 text-ink", className)}
    >
      <span
        aria-hidden="true"
        className="relative flex h-8 w-8 items-center justify-center rounded-[9px] bg-accent text-white"
      >
        <span className="text-[17px] font-semibold leading-none">T</span>
        <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-paper bg-[#E8B86D]" />
      </span>
      <span className="text-[19px] font-semibold tracking-[-0.02em]">
        Tabiyat
      </span>
    </Link>
  );
}

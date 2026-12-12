import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="border-b border-line/80 bg-paper">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5 sm:h-16">
        <Logo />
        <nav className="flex items-center gap-1 sm:gap-3" aria-label="Main">
          <Link
            href="/#how"
            className="hidden rounded-md px-3 py-2 text-sm text-muted transition-colors hover:text-ink sm:inline-flex"
          >
            How it works
          </Link>
          <Link
            href="/clinic"
            className="rounded-md px-2.5 py-2 text-sm text-muted transition-colors hover:text-ink sm:px-3"
          >
            For clinics
          </Link>
          <Link
            href="/intake"
            className={buttonVariants({ size: "sm", className: "gap-1.5" })}
          >
            Use the web
            <ArrowRight aria-hidden="true" size={14} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

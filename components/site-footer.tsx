import Link from "next/link";

import { DemoChip } from "@/components/demo-chip";
import { Logo } from "@/components/logo";
import { DISCLAIMER } from "@/lib/labels";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-sm leading-relaxed text-muted">{DISCLAIMER}</p>
          <div className="mt-3">
            <DemoChip label="demo data · Bengaluru" />
          </div>
        </div>
        <nav
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
          aria-label="Footer"
        >
          <Link href="/privacy" className="text-muted hover:text-ink">
            Privacy
          </Link>
          <Link href="/clinic" className="text-muted hover:text-ink">
            Clinic console
          </Link>
          <Link
            href="/c/sunrise-gastro-general"
            className="text-muted hover:text-ink"
          >
            Demo clinic page
          </Link>
          <Link href="/intake" className="text-accent hover:underline">
            Use the web
          </Link>
        </nav>
      </div>
      <div className="border-t border-line/70">
        <div className="mx-auto max-w-6xl px-5 py-4 text-xs text-muted">
          Made for Bengaluru. Not affiliated with any real clinic. No diagnosis,
          no prescriptions, no payments.
        </div>
      </div>
    </footer>
  );
}

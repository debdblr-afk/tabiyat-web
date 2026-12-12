import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "What Tabiyat stores, what it never does, and how to request deletion.",
};

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
          Privacy
        </p>
        <h1 className="mt-3 text-[32px] font-semibold leading-tight tracking-[-0.03em] sm:text-[40px]">
          Small data, kept briefly.
        </h1>
        <p className="mt-2 text-sm text-muted">Last updated 12 December 2026.</p>

        <div className="mt-7 space-y-5 text-[16px] leading-relaxed text-ink">
          <p>
            Tabiyat stores the complaint text you type, the area or approximate
            location you choose, the clinic and slot you request, a one-way
            salted hash of a phone identifier (never the raw number), and the
            time you gave consent. We use it to route your request and show the
            clinic a pre-visit note. Complaint text is kept for 30 days, then
            deleted.
          </p>
          <p>
            We do not sell or rent your data. We do not use it for advertising.
            We do not diagnose, prescribe or dose. A clinic sees the note only
            after you tick consent, and only for the request you send. Every
            clinic, doctor and review in this demo is fictional.
          </p>
          <p>
            To request deletion, email{" "}
            <a
              href="mailto:privacy@tabiyat.in"
              className="font-medium text-accent underline-offset-4 hover:underline"
            >
              privacy@tabiyat.in
            </a>{" "}
            with the booking reference (for example BK-7F3A) and the date you
            sent it. We confirm deletion within seven days. If this is an
            emergency, call 108 — do not wait for a reply about data.
          </p>
          <p className="border-t border-line pt-5 text-sm text-muted">
            Tabiyat helps you find care. It is not medical advice.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/intake" className={buttonVariants({ size: "md" })}>
            Find a clinic
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            Go to home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

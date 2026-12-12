import Link from "next/link";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto max-w-3xl px-5 py-20">
        <p className="text-sm font-medium text-accent">404</p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] sm:text-[40px]">
          That page isn&apos;t here.
        </h1>
        <p className="mt-3 max-w-md text-muted">
          The clinic page may have moved, or the link is incomplete. Start with
          a symptom instead.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <Link href="/intake" className={buttonVariants({ size: "lg" })}>
            Find a clinic
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            Go to home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

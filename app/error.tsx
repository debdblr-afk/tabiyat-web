"use client";

import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-md rounded-card border border-line bg-card p-6">
        <Logo />
        <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em]">
          Something went wrong at our end.
        </h1>
        <p className="mt-2 text-muted">
          The clinic service did not finish that request. You can try again, or
          go back to the start.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button type="button" onClick={reset}>
            Try again
          </Button>
          <Link href="/" className={buttonVariants({ variant: "secondary" })}>
            Go to home
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted">
          If this is an emergency, call 108 or go to the nearest emergency
          department.
        </p>
      </div>
    </main>
  );
}

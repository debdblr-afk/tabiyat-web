"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { loginAction } from "@/app/actions";
import { DemoChip } from "@/components/demo-chip";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DISCLAIMER } from "@/lib/labels";

export function ClinicLogin() {
  const router = useRouter();
  const [email, setEmail] = React.useState("clinic@demo.in");
  const [code, setCode] = React.useState("123456");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await loginAction({ email, code });
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:h-16">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft aria-hidden="true" size={15} />
            Back to Tabiyat
          </Link>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-5 py-10 sm:py-16 lg:grid-cols-[1fr_420px] lg:items-center lg:gap-20"
      >
        <div className="max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
              For clinic teams
            </p>
            <DemoChip label="demo data" />
          </div>
          <h1 className="mt-4 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">
            The requests come with the context.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Confirm, reschedule or decline a booking request. See the
            patient&apos;s own words, a plain summary, the requested slot and the
            full pre-visit note.
          </p>

          <div className="mt-7 space-y-3 text-sm">
            {[
              "Inbox — newest requests first",
              "Today — confirmed queue by time",
              "Reviews — condition tags and star distribution",
            ].map((item) => (
              <p key={item} className="flex items-center gap-2 text-muted">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
                {item}
              </p>
            ))}
          </div>

          <div className="mt-8 rounded-card border border-line bg-card p-4">
            <p className="text-sm font-medium">Seeded demo access</p>
            <p className="mt-1 font-mono text-sm text-ink">
              clinic@demo.in · 123456
            </p>
            <p className="mt-1 text-xs text-muted">
              Prefilled below. This is a hard-coded demo map, not a real auth
              system.
            </p>
          </div>
        </div>

        <div className="rounded-card border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.06)] sm:p-6">
          <p className="text-sm font-semibold">Sign in to the console</p>
          <p className="mt-1 text-sm text-muted">
            Sunrise Gastro &amp; General · Marathahalli
          </p>

          <form className="mt-6" onSubmit={submit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="clinic-email">Clinic email</Label>
                <Input
                  id="clinic-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="username"
                  className="mt-1.5"
                  required
                />
              </div>
              <div>
                <Label htmlFor="clinic-code">Access code</Label>
                <Input
                  id="clinic-code"
                  type="text"
                  inputMode="numeric"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  autoComplete="one-time-code"
                  className="mt-1.5 font-mono tracking-[0.2em]"
                  required
                />
              </div>
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-4 rounded-[8px] border border-[#efe2c4] bg-amber-soft px-3 py-2 text-sm leading-relaxed text-amber-ink"
              >
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              block
              className="mt-5"
              disabled={pending}
            >
              {pending ? "Signing in…" : "Sign in"}
              {pending ? null : <ArrowRight aria-hidden="true" size={16} />}
            </Button>
          </form>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-muted">
            {DISCLAIMER} All clinics and reviews in this build are fictional.
          </p>
        </div>
      </main>

      <footer className="border-t border-line px-5 py-4 text-xs text-muted">
        <div className="mx-auto max-w-6xl">
          Demo console · no payments, no prescriptions, no real patient data.
        </div>
      </footer>
    </div>
  );
}

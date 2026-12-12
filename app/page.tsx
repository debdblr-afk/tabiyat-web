import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  MapPin,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { DemoChip } from "@/components/demo-chip";
import { PhoneMock } from "@/components/phone-mock";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { TABIYAT_NUMBER } from "@/lib/labels";

export const revalidate = 300;

const steps = [
  {
    icon: MessageSquareText,
    number: "01",
    title: "Describe it in your words",
    body: "One line is enough. English, हिंदी, Hinglish or ಕನ್ನಡ — no forms, no account.",
  },
  {
    icon: MapPin,
    number: "02",
    title: "See three private clinics",
    body: "The right specialist type, nearby, ranked by specialty fit, relevant reviews, distance and today's availability.",
  },
  {
    icon: CalendarCheck,
    number: "03",
    title: "The clinic confirms",
    body: "A pre-visit note goes with your request. The clinic replies with a yes or a new time.",
  },
];

export default function LandingPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:pb-20 sm:pt-16 lg:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.06fr_0.94fr] lg:gap-16">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <DemoChip label="Bengaluru demo" />
                <span className="text-xs text-muted">
                  Private clinics · real review evidence
                </span>
              </div>

              <h1 className="mt-5 max-w-[680px] text-[32px] font-semibold leading-[1.1] tracking-[-0.035em] text-ink sm:text-[40px]">
                Text what&apos;s wrong. See the right doctor today.
              </h1>

              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                Bengaluru · private clinics · in English,{" "}
                <span lang="hi">हिंदी</span> or{" "}
                <span lang="kn">ಕನ್ನಡ</span>.
              </p>

              <div className="mt-8 max-w-md">
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-muted">
                  Text Tabiyat on iMessage
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p className="font-mono text-[25px] font-medium tracking-[-0.03em] text-ink sm:text-[30px]">
                    {TABIYAT_NUMBER}
                  </p>
                  <CopyButton
                    value={TABIYAT_NUMBER}
                    label="Copy"
                    copiedLabel="Copied"
                  />
                  <DemoChip label="demo line" />
                </div>
              </div>

              <div className="mt-7 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/intake"
                  className={buttonVariants({
                    size: "lg",
                    variant: "secondary",
                    className: "w-full justify-between gap-4 sm:w-auto",
                  })}
                >
                  No iMessage? Use the web →
                </Link>
                <p className="text-sm text-muted">
                  Works in any mobile browser. No app.
                </p>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-2.5 gap-y-2 border-y border-line py-3.5 text-sm text-ink">
                <span>3 clinics</span>
                <span className="text-muted" aria-hidden="true">·</span>
                <span>2.4 km</span>
                <span className="text-muted" aria-hidden="true">·</span>
                <span>booked in 90 seconds</span>
                <DemoChip label="demo" className="ml-auto" />
              </div>

              <p className="mt-4 flex items-center gap-2 text-xs leading-relaxed text-muted">
                <ShieldCheck aria-hidden="true" size={14} className="shrink-0 text-accent" />
                Tabiyat helps you find care. It is not medical advice.
              </p>
            </div>

            <PhoneMock />
          </div>
        </section>

        <section id="how" className="border-y border-line bg-card">
          <div className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
                  How it works
                </p>
                <h2 className="mt-3 max-w-xl text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
                  Three questions. Three clinics. One clear next step.
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-relaxed text-muted">
                Tabiyat routes you to a specialist type. It does not name a
                disease, prescribe anything, or replace a clinician.
              </p>
            </div>

            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.number}
                    className="rounded-card border border-line bg-paper p-5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-accent-soft text-accent">
                        <Icon aria-hidden="true" size={17} />
                      </span>
                      <span className="font-mono text-xs text-muted">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-4 text-[17px] font-semibold tracking-[-0.01em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
                Review evidence, not vibes
              </p>
              <h2 className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
                Ranked by what patients with your complaint actually said.
              </h2>
              <p className="mt-4 text-muted">
                Every clinic card shows how many reviews the claim rests on. If
                only two patients mention your kind of complaint, we say{" "}
                <span className="font-medium text-ink">
                  &ldquo;Only 2 reviews mention this&rdquo;
                </span>{" "}
                — we do not round it up to a five-star average.
              </p>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Stars use a Bayesian quality score, so a clinic with two good
                visits does not beat one with fifty. Specialty fit and distance
                are visible too. No black box.
              </p>
            </div>

            <div className="rounded-card border border-line bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-semibold">Sunrise Gastro &amp; General</p>
                <DemoChip label="demo" />
              </div>
              <div className="mt-4 rounded-[9px] border border-line bg-paper p-4">
                <p className="text-lg font-semibold leading-snug tracking-[-0.01em]">
                  11 patients with similar complaints
                </p>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink">
                  “She explains things clearly and runs close to time.”
                </p>
                <p className="mt-2 text-xs text-muted">
                  Reflux &amp; acidity · 12 reviews on file
                </p>
              </div>
              <div className="mt-4 space-y-2.5">
                {[
                  ["Specialty fit", 100, "35%"],
                  ["Relevant reviews", 96, "25%"],
                  ["Review quality", 89, "20%"],
                  ["Distance", 55, "12%"],
                  ["Availability", 100, "8%"],
                ].map(([label, value, weight]) => (
                  <div
                    key={String(label)}
                    className="grid grid-cols-[112px_1fr_34px] items-center gap-2"
                  >
                    <span className="text-xs text-muted">{label}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-[#efede7]">
                      <span
                        className="block h-full rounded-full bg-accent"
                        style={{ width: `${value}%` }}
                      />
                    </span>
                    <span className="text-right text-[11px] tabular-nums text-muted">
                      {weight}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                Demo weights from the core ranking: specialty fit 35%, relevant
                reviews 25%, review quality 20%, distance 12%, availability 8%.
              </p>
            </div>
          </div>
        </section>

        <section className="border-y border-line bg-card">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:py-16 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
                The other end of the text
              </p>
              <h2 className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
                The receptionist gets a request, not a mystery.
              </h2>
              <p className="mt-4 text-muted">
                The clinic console shows the patient&apos;s own words, a plain
                summary, the requested slot, and the full pre-visit note.
                Confirm, reschedule or decline — the patient is notified.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/clinic"
                  className={buttonVariants({ size: "md" })}
                >
                  Open the demo console
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
                <span className="text-xs text-muted">
                  Seed login: clinic@demo.in · 123456
                </span>
              </div>
            </div>

            <div className="rounded-card border border-line bg-paper p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3 border-b border-line pb-3">
                <p className="text-sm font-semibold">Booking request</p>
                <span className="text-xs text-muted">BK-7F3A · Web</span>
              </div>
              <div className="pt-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Ritika S.</p>
                    <p className="mt-0.5 text-xs text-muted">
                      Requested: today 6:30pm
                    </p>
                  </div>
                  <span className="rounded-full border border-[#efe2c4] bg-amber-soft px-2 py-0.5 text-[10px] font-medium text-amber-ink">
                    Requested
                  </span>
                </div>
                <p className="mt-3 rounded-[8px] border border-line bg-card px-3 py-2 text-sm">
                  &ldquo;burning in my stomach after dinner, 3 days&rdquo;
                </p>
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  <span className="font-medium text-ink">Summary:</span> 3 days
                  of burning upper-abdominal pain after meals, no alarm features.
                </p>
                <div className="mt-3 rounded-[8px] border border-line bg-[#fbfaf7] p-3">
                  <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-muted">
                    Pre-visit note
                  </p>
                  <p className="mt-1 line-clamp-4 whitespace-pre-line font-mono text-[10px] leading-relaxed text-muted">
                    TABIYAT PRE-VISIT NOTE{"\n"}Complaint (patient&apos;s words):
                    &quot;burning in my stomach after dinner, 3 days&quot;{"\n"}
                    Tabiyat summary: 3 days of burning upper-abdominal pain after
                    meals, no alarm features.
                  </p>
                </div>
                <div className="mt-4 flex gap-2">
                  <span className="inline-flex h-9 flex-1 items-center justify-center rounded-[9px] bg-accent text-sm font-medium text-white">
                    Confirm
                  </span>
                  <span className="inline-flex h-9 flex-1 items-center justify-center rounded-[9px] border border-line bg-card text-sm font-medium text-ink">
                    Reschedule
                  </span>
                </div>
                <p className="mt-3 text-center text-[10px] text-muted">
                  Static demo · open the console to use the real actions
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-14 sm:py-16">
          <div className="grid gap-8 rounded-card border border-line bg-card p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
                Safety first
              </p>
              <h2 className="mt-3 text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
                Some messages should not wait for an appointment.
              </h2>
              <p className="mt-4 max-w-xl text-muted">
                If a message mentions a red flag, Tabiyat stops. It shows one
                instruction — call 108 or go to the nearest emergency
                department — and nothing else. No clinic names, no booking
                button.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Link
                  href="/intake?demo=emergency"
                  className={buttonVariants({ variant: "secondary", size: "md" })}
                >
                  See the emergency path
                  <ArrowRight aria-hidden="true" size={16} />
                </Link>
                <a
                  href="tel:108"
                  className="text-sm font-semibold text-emergency"
                >
                  Call 108
                </a>
              </div>
            </div>
            <div className="rounded-[10px] border border-line bg-paper p-5">
              <p className="text-sm font-semibold text-emergency">
                This could be an emergency.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                Call 108 or go to the nearest emergency department now.
                Don&apos;t wait for an appointment. If you&apos;re alone, tell
                someone nearby.
              </p>
              <p className="mt-4 text-[11px] leading-relaxed text-muted">
                This is how the emergency state renders. It replaces the clinic
                results entirely.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock3, MapPin, Phone } from "lucide-react";

import { ClinicMap } from "@/components/clinic/clinic-map";
import { RatingDistribution, StarRow } from "@/components/clinic/stars";
import { DemoChip } from "@/components/demo-chip";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buttonVariants } from "@/components/ui/button";
import { getClinicProfile } from "@/lib/core";
import {
  formatFees,
  formatReviewDate,
  initials,
} from "@/lib/format";
import {
  conditionLabel,
  DISCLAIMER,
  specialtyLabel,
} from "@/lib/labels";
import type { ClinicReview, ConditionTag } from "@/lib/types";

const loadClinic = cache(async (slug: string) => getClinicProfile(slug));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const clinic = await loadClinic(slug);
  if (!clinic) {
    return { title: "Clinic not found" };
  }

  const specialty = specialtyLabel(clinic.doctor.specialty);
  const description = `${clinic.name} in ${clinic.area}, Bengaluru. ${clinic.doctor.name}, ${specialty}, ${clinic.doctor.years} years. Consultation ${formatFees(clinic.fees_inr)}. Book via Tabiyat.`;

  return {
    title: `${clinic.name} — ${specialty} in ${clinic.area}`,
    description,
    alternates: { canonical: `/c/${clinic.slug}` },
    robots: { index: !clinic.is_demo, follow: true },
    openGraph: {
      title: `${clinic.name} · Tabiyat`,
      description,
      images: ["/og.png"],
    },
  };
}

function istDayIndex(): number {
  const short = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
  }).format(new Date());
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(short);
}

function formatHour(time: string | null): string {
  if (!time) return "Closed";
  const [hourString, minuteString] = time.split(":");
  const hour = Number(hourString);
  const minute = Number(minuteString ?? 0);
  const suffix = hour >= 12 ? "pm" : "am";
  const hour12 = hour % 12 || 12;
  return `${hour12}${minute ? `:${String(minute).padStart(2, "0")}` : ""}${suffix}`;
}

function sourceLabel(source: string): string {
  if (source === "clinic_onboarded") return "Clinic onboarded";
  if (source === "partner_feed") return "Partner feed";
  return "Patient submitted";
}

function ReviewItem({ review }: { review: ClinicReview }) {
  return (
    <li className="py-4 first:pt-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <StarRow value={review.rating} />
          <span className="text-[11px] text-muted">
            Waited {review.wait_time_rating}/5 · Clarity{" "}
            {review.clarity_rating}/5
          </span>
        </div>
        <span className="text-[11px] text-muted">
          {formatReviewDate(review.created_at)}
        </span>
      </div>
      <p className="mt-2 text-[15px] leading-relaxed text-ink">{review.text}</p>
      <p className="mt-1.5 text-[11px] text-muted">
        {review.patient_label} · {sourceLabel(review.source)}
        {review.verified ? " · verified" : ""}
      </p>
    </li>
  );
}

export default async function ClinicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const clinic = await loadClinic(slug);
  if (!clinic) notFound();

  const reviews = [...clinic.reviews].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
  const grouped = new Map<ConditionTag, ClinicReview[]>();
  for (const review of reviews) {
    const current = grouped.get(review.condition_tag) ?? [];
    current.push(review);
    grouped.set(review.condition_tag, current);
  }
  const groups = Array.from(grouped.entries()).sort(
    (a, b) => b[1].length - a[1].length,
  );
  const today = istDayIndex();
  const bookHref = `/intake?clinic=${encodeURIComponent(
    clinic.slug,
  )}&area=${encodeURIComponent(clinic.area)}`;

  return (
    <>
      <SiteHeader />
      <main id="main" className="mx-auto w-full max-w-5xl px-5 pb-16 pt-8 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <Link href="/" className="hover:text-ink">
            Tabiyat
          </Link>{" "}
          / <span>Bengaluru</span> / <span>{clinic.area}</span>
        </nav>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">
                {clinic.name}
              </h1>
              {clinic.is_demo ? <DemoChip label="demo data" /> : null}
            </div>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              <span>{specialtyLabel(clinic.doctor.specialty)}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin aria-hidden="true" size={14} />
                {clinic.area}
              </span>
              <span aria-hidden="true">·</span>
              <span>{reviews.length} patient reviews</span>
            </p>
          </div>
          <Link
            href={bookHref}
            className={buttonVariants({ size: "lg", className: "w-full sm:w-auto" })}
          >
            Book via Tabiyat
          </Link>
        </div>

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.12fr_0.88fr] lg:items-start">
          <div className="space-y-5">
            <section className="rounded-card border border-line bg-card p-5 sm:p-6">
              <div className="flex items-start gap-4">
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xl font-semibold text-accent-strong"
                >
                  {initials(clinic.doctor.name)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold leading-tight tracking-[-0.02em]">
                    {clinic.doctor.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {specialtyLabel(clinic.doctor.specialty)} ·{" "}
                    {clinic.doctor.years} years
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {clinic.doctor.qualifications}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                    Languages
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {clinic.doctor.languages.length > 0 ? (
                      clinic.doctor.languages.map((language) => (
                        <span
                          key={language}
                          className="rounded-full border border-line bg-paper px-2 py-0.5 text-xs text-ink"
                          lang={
                            /[\u0900-\u097F]/.test(language)
                              ? "hi"
                              : /[\u0C80-\u0CFF]/.test(language)
                                ? "kn"
                                : undefined
                          }
                        >
                          {language}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-muted">
                        Call the clinic
                      </span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                    Consultation
                  </p>
                  <p className="mt-1 text-lg font-semibold">
                    {formatFees(clinic.fees_inr)}
                  </p>
                  <p className="text-[11px] text-muted">
                    Fees are set by the clinic. No payment on Tabiyat.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-2 border-t border-line pt-4 sm:flex-row">
                <Link
                  href={bookHref}
                  className={buttonVariants({ size: "md", block: true, className: "sm:w-auto" })}
                >
                  Book via Tabiyat
                </Link>
                {clinic.phone ? (
                  <a
                    href={`tel:${clinic.phone.replace(/\s/g, "")}`}
                    className={buttonVariants({
                      variant: "secondary",
                      size: "md",
                      className: "sm:w-auto",
                    })}
                  >
                    <Phone aria-hidden="true" size={15} />
                    Call clinic
                  </a>
                ) : null}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-muted">
                Book via Tabiyat sends a request. The clinic confirms or offers
                another slot.
              </p>
            </section>

            <section className="rounded-card border border-line bg-card p-5 sm:p-6">
              <h2 className="text-lg font-semibold tracking-[-0.01em]">Where</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">
                {clinic.address}
              </p>
              <div className="mt-4 overflow-hidden rounded-[10px]">
                <ClinicMap
                  lat={clinic.lat}
                  lng={clinic.lng}
                  name={clinic.name}
                  address={clinic.address}
                />
              </div>
              <p className="mt-2 text-[11px] text-muted">
                Map data © OpenStreetMap contributors. Demo pin for a fictional
                clinic.
              </p>
            </section>

            <section className="rounded-card border border-line bg-card p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Clock3 aria-hidden="true" size={16} className="text-muted" />
                <h2 className="text-lg font-semibold tracking-[-0.01em]">
                  Hours
                </h2>
              </div>
              <p className="mt-1 text-xs text-muted">All times IST.</p>
              <table className="mt-3 w-full border-collapse text-sm">
                <caption className="sr-only">
                  Weekly clinic hours; today is highlighted.
                </caption>
                <tbody>
                  {clinic.hours.map((hour) => {
                    const isToday = hour.day === today;
                    return (
                      <tr
                        key={hour.day}
                        className={
                          isToday
                            ? "bg-accent-soft"
                            : "border-b border-line/70 last:border-0"
                        }
                      >
                        <th
                          scope="row"
                          className="py-2.5 pl-2 text-left font-medium text-ink"
                        >
                          {hour.label}
                          {isToday ? (
                            <span className="ml-2 rounded-full bg-card px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-accent-strong">
                              Today
                            </span>
                          ) : null}
                        </th>
                        <td
                          className={
                            isToday
                              ? "py-2.5 pr-2 text-right text-ink"
                              : "py-2.5 pr-2 text-right text-muted"
                          }
                        >
                          {hour.ranges && hour.ranges.length > 0
                            ? hour.ranges
                                .map(
                                  ([open, close]) =>
                                    `${formatHour(open)} – ${formatHour(close)}`,
                                )
                                .join(" · ")
                            : hour.open && hour.close
                              ? `${formatHour(hour.open)} – ${formatHour(hour.close)}`
                              : "Closed"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </section>
          </div>

          <aside className="space-y-5 lg:sticky lg:top-5">
            <section className="rounded-card border border-line bg-card p-5">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                At a glance
              </p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Consultation</dt>
                  <dd className="font-medium">{formatFees(clinic.fees_inr)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Specialty</dt>
                  <dd className="text-right font-medium">
                    {specialtyLabel(clinic.doctor.specialty)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Area</dt>
                  <dd className="text-right font-medium">{clinic.area}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Reviews</dt>
                  <dd className="text-right font-medium">{reviews.length}</dd>
                </div>
              </dl>
              <p className="mt-4 border-t border-line pt-3 text-[11px] leading-relaxed text-muted">
                Booking sends a request. The clinic confirms the slot. No
                payment is taken here.
              </p>
            </section>

            <section className="rounded-card border border-line bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">Review snapshot</h2>
                <DemoChip label="demo" />
              </div>
              {reviews.length > 0 ? (
                <>
                  <div className="mt-3">
                    <RatingDistribution reviews={reviews} />
                  </div>
                  <p className="mt-3 text-[11px] leading-relaxed text-muted">
                    {reviews.length} reviews. Small bars, not a single headline
                    average.
                  </p>
                  <a
                    href="#reviews"
                    className="mt-3 inline-block text-xs font-medium text-accent underline-offset-4 hover:underline"
                  >
                    Read what patients said →
                  </a>
                </>
              ) : (
                <p className="mt-2 text-xs leading-relaxed text-muted">
                  No reviews yet. This clinic has just joined the demo.
                </p>
              )}
            </section>

            <section className="rounded-[10px] border border-line bg-paper p-4">
              <p className="text-xs leading-relaxed text-muted">
                Tabiyat helps you find care. It is not medical advice. If this
                is an emergency, call 108 or go to the nearest emergency
                department.
              </p>
            </section>
          </aside>
        </div>

        <section id="reviews" className="mt-10 scroll-mt-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="max-w-2xl text-[26px] font-semibold leading-tight tracking-[-0.02em] sm:text-[32px]">
                What patients with similar complaints said
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                Grouped by the condition tag attached at submission. A clinic
                can be strong for one complaint and average for another.
              </p>
            </div>
            {clinic.is_demo ? <DemoChip label="demo reviews" /> : null}
          </div>

          <div className="mt-5 grid gap-4 lg:grid-cols-[280px_1fr]">
            <div className="rounded-card border border-line bg-card p-5">
              <p className="text-sm font-semibold">Star distribution</p>
              <div className="mt-3">
                <RatingDistribution reviews={reviews} />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Based on {reviews.length} reviews. Every group below shows its
                own count.
              </p>
            </div>

            <div className="space-y-4">
              {groups.length === 0 ? (
                <p className="rounded-card border border-line bg-card p-5 text-sm text-muted">
                  Reviews will appear here after patients visit.
                </p>
              ) : (
                groups.map(([tag, items]) => (
                  <section
                    key={tag}
                    className="rounded-card border border-line bg-card p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[17px] font-semibold tracking-[-0.01em]">
                        {conditionLabel(tag)}
                      </h3>
                      <span className="rounded-full bg-[#f1efe9] px-2 py-0.5 text-xs text-muted">
                        {items.length} {items.length === 1 ? "review" : "reviews"}
                      </span>
                    </div>
                    {items.length < 3 ? (
                      <p className="mt-1 text-xs font-medium text-muted">
                        Only {items.length}{" "}
                        {items.length === 1 ? "review mentions" : "reviews mention"}{" "}
                        this.
                      </p>
                    ) : null}
                    <ul className="mt-1 divide-y divide-line">
                      {items.map((review) => (
                        <ReviewItem key={review.id} review={review} />
                      ))}
                    </ul>
                  </section>
                ))
              )}
            </div>
          </div>
        </section>

        <p className="mt-10 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          {DISCLAIMER} This page uses fictional demo clinics and reviews. No
          payment, prescription or diagnosis is offered here.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}

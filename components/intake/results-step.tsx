"use client";

import { AlertCircle, MapPin, RotateCcw } from "lucide-react";

import { ClinicCard } from "@/components/clinic-card";
import { DemoChip } from "@/components/demo-chip";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { specialtyLabel, URGENCY_NOTES } from "@/lib/labels";
import type {
  ApiError,
  SearchClinic,
  TriageResponse,
  Urgency,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export type IntakePhase =
  | "idle"
  | "triage"
  | "searching"
  | "widening"
  | "results"
  | "error";

function urgencyClass(urgency: Urgency) {
  if (urgency === "urgent_24h") {
    return "border-[#efe2c4] bg-amber-soft text-amber-ink";
  }
  return "border-line bg-paper text-muted";
}

function SkeletonCard() {
  return (
    <div className="rounded-card border border-line bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="mt-2 h-3 w-1/2" />
        </div>
        <Skeleton className="h-4 w-12" />
      </div>
      <Skeleton className="mt-4 h-3 w-3/4" />
      <Skeleton className="mt-3 h-16 w-full" />
      <Skeleton className="mt-4 h-11 w-full" />
    </div>
  );
}

function LoadingState({
  phase,
  areaLabel,
  triage,
}: {
  phase: IntakePhase;
  areaLabel: string;
  triage: TriageResponse | null;
}) {
  const label =
    phase === "triage"
      ? "Reading your symptom…"
      : phase === "widening"
        ? "Widening the search…"
        : `Finding clinics near ${areaLabel}…`;

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
        Step 3 of 3 · Clinics
      </p>
      <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
        {phase === "widening" ? "Widening the search." : "Finding your options."}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <p role="status" className="text-base text-muted">
          {label}
        </p>
        {triage ? (
          <span className="rounded-full border border-[#cfe5e1] bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-strong">
            {specialtyLabel(triage.specialty)}
          </span>
        ) : null}
      </div>
      <div className="mt-7 space-y-3" aria-hidden="true">
        <SkeletonCard />
        <SkeletonCard />
        <SkeletonCard />
      </div>
    </div>
  );
}

export function ResultsStep({
  phase,
  triage,
  results,
  widened,
  widenReason,
  error,
  areaLabel,
  fromClinicName,
  onRetry,
  onWiden,
  onBook,
  onChangeArea,
  onChangeSymptom,
}: {
  phase: IntakePhase;
  triage: TriageResponse | null;
  results: SearchClinic[];
  widened: boolean;
  widenReason: string | null;
  error: ApiError | null;
  areaLabel: string;
  fromClinicName?: string;
  onRetry: () => void;
  onWiden: () => void;
  onBook: (clinic: SearchClinic) => void;
  onChangeArea: () => void;
  onChangeSymptom: () => void;
}) {
  if (phase === "triage" || phase === "searching" || phase === "widening") {
    return <LoadingState phase={phase} areaLabel={areaLabel} triage={triage} />;
  }

  if (phase === "error") {
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
          Step 3 of 3 · Clinics
        </p>
        <div className="mt-4 rounded-card border border-line bg-card p-5 sm:p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1efe9] text-ink">
            <AlertCircle aria-hidden="true" size={18} />
          </span>
          <h1 className="mt-4 text-2xl font-semibold tracking-[-0.02em]">
            We couldn&apos;t finish that search.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {error?.message ||
              "The clinic service did not respond. Please try again."}
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={onRetry}>
              <RotateCcw aria-hidden="true" size={15} />
              Try again
            </Button>
            <Button type="button" variant="secondary" onClick={onChangeArea}>
              Change area
            </Button>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-muted">
            If this is an emergency, call 108 or go to the nearest emergency
            department.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "idle") return null;

  if (results.length === 0) {
    return (
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
          Step 3 of 3 · Clinics
        </p>
        <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
          No clinics passed the bar.
        </h1>
        <div className="mt-5 rounded-card border border-line bg-card p-5">
          <p className="text-muted">
            We widened the search to 12 km around {areaLabel} and still found no
            clinic with enough relevant review evidence. Try a different area,
            or start with another symptom.
          </p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={onChangeArea}>
              Try another area
            </Button>
            <Button type="button" variant="secondary" onClick={onChangeSymptom}>
              Change symptom
            </Button>
          </div>
          <p className="mt-5 text-xs text-muted">
            If this is an emergency, call 108 or go to the nearest emergency
            department.
          </p>
        </div>
      </div>
    );
  }

  const exactSpecialist = triage
    ? results.some((clinic) => clinic.score_breakdown.specialty_fit >= 1)
    : false;
  const confidence = triage ? Math.round(triage.specialty_confidence * 100) : 0;
  const urgencyNote = triage ? URGENCY_NOTES[triage.urgency] : "";
  const specialty = triage ? specialtyLabel(triage.specialty) : "specialist";

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
        Step 3 of 3 · Clinics
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
            {results.length} {results.length === 1 ? "clinic" : "clinics"} near{" "}
            {areaLabel}
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
            Ranked by specialty fit, relevant reviews, distance and availability.
          </p>
        </div>
        <DemoChip label="demo data" />
      </div>

      {widened ? (
        <p className="mt-4 rounded-[9px] border border-[#efe2c4] bg-amber-soft px-3.5 py-2.5 text-sm leading-relaxed text-amber-ink">
          {widenReason ||
            "We widened the search to 12 km because the first 6 km had no exact match."}
        </p>
      ) : null}

      {triage ? (
        <div className="mt-5 rounded-card border border-line bg-card p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.08em] text-muted">
                This needs a
              </p>
              <p className="mt-1 text-[22px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                {triage.specialty === "general_physician" &&
                triage.specialty_confidence < 0.55
                  ? "General physician to start"
                  : specialty}
              </p>
              <p className="mt-1 text-xs text-muted">
                Specialty match {confidence}% ·{" "}
                {triage.urgency === "urgent_24h"
                  ? "see within 24 hours"
                  : triage.urgency === "soon_72h"
                    ? "see within 72 hours"
                    : triage.urgency === "routine"
                      ? "routine"
                      : "emergency"}
              </p>
            </div>
            <span
              className={cn(
                "rounded-[8px] border px-2.5 py-1 text-xs font-medium",
                urgencyClass(triage.urgency),
              )}
            >
              {triage.urgency === "urgent_24h"
                ? "Within 24h"
                : triage.urgency === "soon_72h"
                  ? "Within 72h"
                  : triage.urgency === "routine"
                    ? "Routine"
                    : "Emergency"}
            </span>
          </div>

          {triage.urgency === "urgent_24h" ? (
            <p className="mt-3 rounded-[8px] border border-[#efe2c4] bg-amber-soft px-3 py-2 text-xs leading-relaxed text-amber-ink">
              {urgencyNote}
            </p>
          ) : null}

          <p className="mt-3 text-[15px] leading-relaxed text-ink">
            {triage.specialty === "general_physician" &&
            triage.specialty_confidence < 0.55
              ? "A general physician can start. Tell the clinic your symptoms."
              : `A ${specialty.toLowerCase()} handles this kind of complaint.`}
          </p>

          <p className="mt-3 rounded-[8px] border border-line bg-paper px-3 py-2 text-sm text-ink">
            “{triage.normalized_complaint || triage.patient_summary}”
          </p>

          {triage.follow_up_questions[0] ? (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              <span className="font-medium text-ink">The clinic may ask:</span>{" "}
              {triage.follow_up_questions[0]}
            </p>
          ) : null}

          <details className="mt-3 border-t border-line pt-3">
            <summary className="cursor-pointer text-xs font-medium text-muted hover:text-ink">
              What the clinic will see
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {triage.patient_summary}
            </p>
            <p className="mt-2 text-[11px] text-muted">
              {triage.disclaimer} Tabiyat helps you find care. It is not medical
              advice.
            </p>
          </details>

          {!exactSpecialist ? (
            <p className="mt-3 text-xs leading-relaxed text-muted">
              No exact {specialty.toLowerCase()} match passed the review bar;
              these clinics can still start, and can refer you on.
            </p>
          ) : null}
        </div>
      ) : null}

      {fromClinicName ? (
        <p className="mt-4 text-xs leading-relaxed text-muted">
          You came from {fromClinicName}&apos;s page. The three best matches are
          unchanged — the ranking is not for sale.
        </p>
      ) : null}

      <div className="mt-5 space-y-3">
        {results.map((clinic) => (
          <ClinicCard key={clinic.clinic_id} clinic={clinic} onBook={onBook} />
        ))}
      </div>

      {results.length < 3 && !widened ? (
        <div className="mt-4 flex flex-col items-start gap-2 rounded-card border border-line bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted">
            Only {results.length} {results.length === 1 ? "clinic" : "clinics"}{" "}
            passed the review bar within 6 km.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={onWiden}>
            Widen to 12 km
          </Button>
        </div>
      ) : null}

      <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-4">
        <button
          type="button"
          onClick={onChangeSymptom}
          className="text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          Change symptom
        </button>
        <button
          type="button"
          onClick={onChangeArea}
          className="text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          Change area
        </button>
        <span className="inline-flex items-center gap-1 text-xs text-muted">
          <MapPin aria-hidden="true" size={13} />
          Private clinics in Bengaluru
        </span>
      </div>

      <div className="mt-5 rounded-[9px] border border-line bg-card px-4 py-3 text-xs leading-relaxed text-muted">
        Booking is a request, not a confirmation. The clinic will confirm or
        offer another slot. Tabiyat never diagnoses, prescribes or doses.
        <span className="ml-1">
          <span className="font-medium text-ink">Not sure this is an emergency?</span>{" "}
          Call 108.
        </span>
      </div>
    </div>
  );
}

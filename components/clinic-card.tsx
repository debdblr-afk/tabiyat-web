"use client";

import Link from "next/link";
import { Clock3, MapPin, Phone } from "lucide-react";

import { DemoChip } from "@/components/demo-chip";
import { StarScore } from "@/components/star-score";
import { Button } from "@/components/ui/button";
import {
  formatDistance,
  formatFees,
  formatSlot,
  sentenceCase,
} from "@/lib/format";
import { specialtyLabel } from "@/lib/labels";
import type { SearchClinic } from "@/lib/types";
import { cn } from "@/lib/utils";

type ClinicCardProps = {
  clinic: SearchClinic;
  variant?: "full" | "mini";
  onBook?: (clinic: SearchClinic) => void;
  className?: string;
};

function evidenceLine(clinic: SearchClinic) {
  const { matched_reviews: matched, summary_bullets: bullets } =
    clinic.review_evidence;
  const bullet = bullets[0];

  if (matched === 0) {
    return {
      lead: "No reviews mention this yet",
      quote: null,
      muted: true,
    };
  }

  if (matched < 3) {
    return {
      lead:
        matched === 1
          ? "Only 1 review mentions this"
          : `Only ${matched} reviews mention this`,
      quote: bullet ? sentenceCase(bullet) : null,
      muted: true,
    };
  }

  return {
    lead: `${matched} patients with similar complaints`,
    quote: bullet ? sentenceCase(bullet) : null,
    muted: false,
  };
}

function WhyClinic({ clinic }: { clinic: SearchClinic }) {
  const rows = [
    { label: "Specialty fit", value: clinic.score_breakdown.specialty_fit, weight: "35%" },
    { label: "Relevant reviews", value: clinic.score_breakdown.review_relevance, weight: "25%" },
    { label: "Review quality", value: clinic.score_breakdown.review_quality, weight: "20%" },
    { label: "Distance", value: clinic.score_breakdown.distance, weight: "12%" },
    { label: "Availability", value: clinic.score_breakdown.availability, weight: "8%" },
  ];

  return (
    <details className="group mt-3 border-t border-line/80 pt-3">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium text-muted transition-colors hover:text-ink">
        Why this clinic?
        <span className="text-xs text-muted group-open:hidden">show</span>
        <span className="hidden text-xs text-muted group-open:inline">hide</span>
      </summary>
      <div className="mt-3 space-y-2">
        {rows.map((row) => (
          <div key={row.label} className="grid grid-cols-[112px_1fr_34px] items-center gap-2">
            <span className="text-xs text-muted">{row.label}</span>
            <span className="h-1.5 overflow-hidden rounded-full bg-[#efede7]">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${Math.round(Math.max(0, Math.min(1, row.value)) * 100)}%` }}
              />
            </span>
            <span className="text-right text-[11px] tabular-nums text-muted">
              {row.weight}
            </span>
          </div>
        ))}
        <p className="pt-1 text-[11px] leading-relaxed text-muted">
          Weighted by the core service; relevant reviews count more than an
          overall star average.
        </p>
      </div>
    </details>
  );
}

export function ClinicCard({
  clinic,
  variant = "full",
  onBook,
  className,
}: ClinicCardProps) {
  const evidence = evidenceLine(clinic);
  const isMini = variant === "mini";
  const publicPath = clinic.slug ?? clinic.clinic_id;
  const doctorLine = [
    clinic.doctor.name,
    specialtyLabel(clinic.doctor.specialty),
    `${clinic.doctor.years} yrs`,
  ].join(" · ");

  return (
    <article
      className={cn(
        "rounded-card border border-line bg-card shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
        isMini ? "p-3" : "p-4 sm:p-5",
        className,
      )}
      data-clinic-id={clinic.clinic_id}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          {isMini ? (
            <p className="font-semibold leading-tight tracking-[-0.01em] text-ink text-[13px]">
              {clinic.name}
            </p>
          ) : (
            <h2 className="font-semibold leading-tight tracking-[-0.01em] text-ink text-[17px]">
              {publicPath ? (
                <Link href={`/c/${publicPath}`} className="hover:underline">
                  {clinic.name}
                </Link>
              ) : (
                clinic.name
              )}
            </h2>
          )}
          <p
            className={cn(
              "mt-1 text-muted break-safe",
              isMini ? "text-[11px] leading-snug" : "text-sm",
            )}
          >
            {doctorLine}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1">
          <StarScore
            reviewQuality={clinic.score_breakdown.review_quality}
            size={isMini ? "sm" : "md"}
          />
          <span className="text-[11px] leading-none text-muted">
            {clinic.review_evidence.matched_reviews} relevant
          </span>
        </div>
      </div>

      <div
        className={cn(
          "mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted",
          isMini ? "text-[11px]" : "text-sm",
        )}
      >
        <span className="inline-flex items-center gap-1">
          <MapPin aria-hidden="true" size={isMini ? 11 : 14} />
          {formatDistance(clinic.distance_km)} · {clinic.area}
        </span>
        <span aria-hidden="true">·</span>
        <span className="font-medium text-ink">{formatFees(clinic.fees_inr)}</span>
      </div>

      <p
        className={cn(
          "mt-2 flex items-center gap-1.5 text-ink",
          isMini ? "text-[11px]" : "text-sm",
        )}
      >
        <Clock3 aria-hidden="true" size={isMini ? 12 : 15} className="text-muted" />
        {clinic.next_slot ? (
          <span>
            <span className="text-muted">Next: </span>
            {formatSlot(clinic.next_slot)}
          </span>
        ) : (
          <span className="text-muted">No online slot today</span>
        )}
      </p>

      <div
        className={cn(
          "mt-3 rounded-[9px] border border-line/80 bg-paper px-3 py-2.5",
          isMini && "mt-2 px-2 py-2",
        )}
      >
        {evidence.quote ? (
          <p
            className={cn(
              "leading-snug text-ink",
              isMini ? "text-[11px]" : "text-[14px]",
            )}
          >
            “{evidence.quote}”
          </p>
        ) : null}
        <p
          className={cn(
            "text-muted",
            isMini ? "mt-0.5 text-[10px]" : "mt-1 text-xs",
            evidence.muted && "font-medium",
          )}
        >
          {evidence.lead}
          {evidence.lead.includes("patients") ? " say this." : "."}
        </p>
      </div>

      {!isMini ? (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <DemoChip label="demo clinic" />
            <span className="text-[11px] text-muted">
              {clinic.doctor.qualifications}
            </span>
          </div>

          <WhyClinic clinic={clinic} />

          <div className="mt-4">
            {clinic.next_slot && onBook ? (
              <Button
                type="button"
                block
                onClick={() => onBook(clinic)}
                aria-label={`Book ${clinic.name} at ${formatSlot(clinic.next_slot)}`}
              >
                Book {formatSlot(clinic.next_slot)}
              </Button>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-[9px] border border-line bg-paper px-3 py-2 text-sm font-medium text-muted">
                <Phone aria-hidden="true" size={15} />
                Call to book
              </p>
            )}
          </div>
        </>
      ) : null}
    </article>
  );
}

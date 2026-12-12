"use client";

import { CopyButton } from "@/components/copy-button";
import { DemoChip } from "@/components/demo-chip";
import { RatingDistribution, StarRow } from "@/components/clinic/stars";
import { Badge } from "@/components/ui/badge";
import { formatReviewDate } from "@/lib/format";
import { conditionLabel } from "@/lib/labels";
import type { ClinicReview } from "@/lib/types";

const SOURCE_LABELS: Record<string, string> = {
  patient_submitted: "Patient submitted",
  clinic_onboarded: "Clinic onboarded",
  partner_feed: "Partner feed",
};

export function ReviewsPanel({
  reviews,
  reviewLink,
}: {
  reviews: ClinicReview[];
  reviewLink: string;
}) {
  const sorted = [...reviews].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );

  return (
    <section aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="reviews-heading"
            className="text-xl font-semibold tracking-[-0.02em]"
          >
            Reviews
          </h2>
          <p className="mt-1 text-sm text-muted">
            What patients said, with the condition tag that qualifies the
            evidence.
          </p>
        </div>
        <CopyButton
          value={reviewLink}
          label="Request a review"
          copiedLabel="Link copied"
          variant="secondary"
        />
      </div>
      <p className="mt-1 text-xs text-muted">
        Copies a short link to the clinic page. Send it after a visit.
      </p>

      {reviews.length === 0 ? (
        <p className="mt-6 rounded-card border border-line bg-card p-5 text-sm leading-relaxed text-muted">
          Patient reviews will appear here after visits, grouped by condition
          tag.
        </p>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-[280px_1fr]">
            <div className="rounded-card border border-line bg-card p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">Star distribution</p>
                <DemoChip label="demo" />
              </div>
              <div className="mt-3">
                <RatingDistribution reviews={sorted} />
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                Based on {sorted.length} reviews. The ranking uses a Bayesian
                quality score, not this raw average.
              </p>
            </div>
            <div className="rounded-card border border-line bg-card p-4">
              <p className="text-sm font-medium">Condition tags</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Array.from(
                  new Set(sorted.map((review) => review.condition_tag)),
                ).map((tag) => (
                  <Badge key={tag} variant="neutral">
                    {conditionLabel(tag)}
                  </Badge>
                ))}
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted">
                A review only counts toward a claim when its condition tag
                matches the complaint. Under three reviews, the card says so.
              </p>
            </div>
          </div>

          <ul className="mt-4 divide-y divide-line overflow-hidden rounded-card border border-line bg-card">
            {sorted.map((review) => (
              <li key={review.id} className="p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="accent">
                      {conditionLabel(review.condition_tag)}
                    </Badge>
                    <StarRow value={review.rating} />
                    {review.verified ? (
                      <span className="text-[10px] font-medium uppercase tracking-[0.06em] text-muted">
                        verified
                      </span>
                    ) : null}
                  </div>
                  <span className="text-xs text-muted">
                    {formatReviewDate(review.created_at)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  {review.text}
                </p>
                <p className="mt-2 text-[11px] text-muted">
                  {review.patient_label} · Waited {review.wait_time_rating}/5 ·
                  Clarity {review.clarity_rating}/5 ·{" "}
                  {SOURCE_LABELS[review.source] ?? "Patient submitted"}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

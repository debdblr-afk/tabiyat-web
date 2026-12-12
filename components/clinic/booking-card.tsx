"use client";

import * as React from "react";
import { ChevronDown, Clock3, MessageSquareText } from "lucide-react";
import { toast } from "sonner";

import { patchBookingAction } from "@/app/actions";
import { CopyButton } from "@/components/copy-button";
import { StatusPill } from "@/components/clinic/status-pill";
import { Button } from "@/components/ui/button";
import {
  formatSlot,
  formatSlotLong,
  shortRef,
  timeAgo,
} from "@/lib/format";
import { channelLabel } from "@/lib/labels";
import { slotChoices } from "@/lib/note";
import type { BookingStatus, ClinicBooking } from "@/lib/types";
import { cn } from "@/lib/utils";

const DECLINE_REASONS = [
  "Fully booked",
  "Doctor unavailable",
  "Outside our service",
  "Patient needs emergency care",
  "Other",
];

export function BookingCard({
  booking,
  onUpdated,
  defaultOpenNote = false,
}: {
  booking: ClinicBooking;
  onUpdated: (
    id: string,
    status: BookingStatus,
    slot?: string,
  ) => void;
  defaultOpenNote?: boolean;
}) {
  const [noteOpen, setNoteOpen] = React.useState(defaultOpenNote);
  const [pending, setPending] = React.useState<
    "confirm" | "decline" | "reschedule" | null
  >(null);
  const [error, setError] = React.useState<string | null>(null);
  const [rescheduleOpen, setRescheduleOpen] = React.useState(false);
  const [declineOpen, setDeclineOpen] = React.useState(false);
  const [rescheduleSlot, setRescheduleSlot] = React.useState("");
  const [declineReason, setDeclineReason] = React.useState(DECLINE_REASONS[0]);
  const options = slotChoices(booking.slot);

  function notify() {
    toast.success("Patient notified", {
      description: `${channelLabel(booking.channel)} request · ${shortRef(
        booking.booking_id,
      )}`,
    });
  }

  async function confirm() {
    setPending("confirm");
    setError(null);
    const result = await patchBookingAction({
      bookingId: booking.booking_id,
      status: "confirmed",
    });
    setPending(null);
    if (!result.ok) {
      setError(result.error.message);
      toast.error("Could not update request", {
        description: result.error.message,
      });
      return;
    }
    onUpdated(booking.booking_id, "confirmed", result.data.slot);
    notify();
  }

  async function reschedule() {
    if (!rescheduleSlot) return;
    setPending("reschedule");
    setError(null);
    const result = await patchBookingAction({
      bookingId: booking.booking_id,
      status: "rescheduled",
      slot: rescheduleSlot,
    });
    setPending(null);
    if (!result.ok) {
      setError(result.error.message);
      toast.error("Could not reschedule", {
        description: result.error.message,
      });
      return;
    }
    onUpdated(booking.booking_id, "rescheduled", rescheduleSlot);
    setRescheduleOpen(false);
    notify();
  }

  async function decline() {
    setPending("decline");
    setError(null);
    const result = await patchBookingAction({
      bookingId: booking.booking_id,
      status: "declined",
    });
    setPending(null);
    if (!result.ok) {
      setError(result.error.message);
      toast.error("Could not decline request", {
        description: result.error.message,
      });
      return;
    }
    onUpdated(booking.booking_id, "declined");
    setDeclineOpen(false);
    notify();
  }

  const requested = booking.status === "requested";
  const patient = booking.patient_name || "Name not given";

  return (
    <article className="rounded-card border border-line bg-card p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.04em] text-muted">
            {shortRef(booking.booking_id)} · {timeAgo(booking.created_at)}
          </p>
          <h3 className="mt-1 text-[17px] font-semibold leading-tight tracking-[-0.01em]">
            {patient}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <MessageSquareText aria-hidden="true" size={13} />
            {channelLabel(booking.channel)}
            <span aria-hidden="true">·</span>
            <Clock3 aria-hidden="true" size={13} />
            {formatSlotLong(booking.slot)}
          </p>
        </div>
        <StatusPill status={booking.status} />
      </div>

      <div className="mt-3 rounded-[9px] border border-line bg-paper px-3 py-2.5">
        <p className="text-sm leading-relaxed text-ink">
          “{booking.complaint || "Complaint not included in this request."}”
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted">
          <span className="font-medium text-ink">Tabiyat summary:</span>{" "}
          {booking.patient_summary || "No summary was returned."}
        </p>
      </div>

      <details
        open={noteOpen}
        onToggle={(event) => setNoteOpen(event.currentTarget.open)}
        className="group mt-3 rounded-[9px] border border-line bg-[#fbfaf7]"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-2.5 text-sm font-medium text-ink">
          <span>Pre-visit note</span>
          <span className="flex items-center gap-1.5 text-[11px] text-muted">
            {noteOpen ? "hide" : "show"}
            <ChevronDown
              aria-hidden="true"
              size={14}
              className="transition-transform group-open:rotate-180"
            />
          </span>
        </summary>
        <pre className="max-h-72 overflow-y-auto border-t border-line px-3 py-3 font-mono text-[11px] leading-relaxed text-ink">
          {booking.doctor_note || "No note was included."}
        </pre>
      </details>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <CopyButton value={booking.doctor_note} label="Copy note" size="sm" />
        <span className="text-[11px] text-muted">
          Consent recorded{" "}
          {booking.consent_ts ? timeAgo(booking.consent_ts) : "with request"}
        </span>
      </div>

      {requested ? (
        <div className="mt-4 border-t border-line pt-4">
          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <Button
              type="button"
              size="sm"
              onClick={confirm}
              disabled={pending !== null}
              className="sm:flex-1"
            >
              {pending === "confirm" ? "Confirming…" : "Confirm"}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={() => {
                setRescheduleOpen((open) => !open);
                setDeclineOpen(false);
                setRescheduleSlot((current) => current || options[1] || options[0] || "");
              }}
              disabled={pending !== null}
              className="sm:flex-1"
            >
              Reschedule
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setDeclineOpen((open) => !open);
                setRescheduleOpen(false);
              }}
              disabled={pending !== null}
            >
              Decline
            </Button>
          </div>

          {rescheduleOpen ? (
            <div className="mt-3 rounded-[9px] border border-line bg-paper p-3">
              <p className="text-sm font-medium">Pick a new time</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {options.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={rescheduleSlot === option}
                    onClick={() => setRescheduleSlot(option)}
                    className={cn(
                      "rounded-[8px] border px-2.5 py-2 text-left text-xs transition-colors",
                      rescheduleSlot === option
                        ? "border-accent bg-accent-soft font-medium text-accent-strong"
                        : "border-line bg-card text-ink hover:bg-[#f3f1ec]",
                    )}
                  >
                    {formatSlot(option)}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={reschedule}
                  disabled={pending !== null || !rescheduleSlot}
                >
                  {pending === "reschedule" ? "Sending…" : "Send new time"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setRescheduleOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}

          {declineOpen ? (
            <div className="mt-3 rounded-[9px] border border-line bg-paper p-3">
              <label
                htmlFor={`decline-${booking.booking_id}`}
                className="text-sm font-medium"
              >
                Reason{" "}
                <span className="font-normal text-muted">
                  (for your records only)
                </span>
              </label>
              <select
                id={`decline-${booking.booking_id}`}
                value={declineReason}
                onChange={(event) => setDeclineReason(event.target.value)}
                className="mt-3 h-10 w-full rounded-[8px] border border-line bg-card px-3 text-sm text-ink focus:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                {DECLINE_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={decline}
                  disabled={pending !== null}
                >
                  {pending === "decline" ? "Declining…" : "Decline request"}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setDeclineOpen(false)}
                >
                  Keep request
                </Button>
              </div>
              <p className="mt-2 text-[11px] text-muted">
                The patient is notified without this internal reason.
              </p>
            </div>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="mt-3 rounded-[8px] border border-[#efe2c4] bg-amber-soft px-3 py-2 text-sm leading-relaxed text-amber-ink"
        >
          {error}
        </p>
      ) : null}
    </article>
  );
}

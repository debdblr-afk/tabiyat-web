"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { CopyButton } from "@/components/copy-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { createBookingAction } from "@/app/actions";
import { formatFees, formatSlot, shortRef } from "@/lib/format";
import { specialtyLabel } from "@/lib/labels";
import { buildDoctorNote, slotChoices } from "@/lib/note";
import type {
  BookingResponse,
  SearchClinic,
  TriageResponse,
} from "@/lib/types";
import { cn } from "@/lib/utils";

export function BookingSheet({
  open,
  onOpenChange,
  clinic,
  triage,
  complaint,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clinic: SearchClinic | null;
  triage: TriageResponse | null;
  complaint: string;
}) {
  const choices = React.useMemo(
    () => (clinic ? slotChoices(clinic.next_slot) : []),
    [clinic],
  );
  const [slot, setSlot] = React.useState("");
  const [patientName, setPatientName] = React.useState("");
  const [consent, setConsent] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<BookingResponse | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setSlot(clinic ? slotChoices(clinic.next_slot)[0] ?? "" : "");
    setConsent(false);
    setSending(false);
    setError(null);
    setSuccess(null);
  }, [open, clinic]);

  const previewNote = React.useMemo(() => {
    if (!clinic || !triage || !slot) return "";
    return buildDoctorNote({
      clinicName: clinic.name,
      slot,
      complaint,
      patientSummary: triage.patient_summary,
      specialty: triage.specialty,
      urgency: triage.urgency,
      patientName: patientName.trim() || null,
      consentPending: true,
    });
  }, [clinic, triage, slot, complaint, patientName]);

  if (!clinic || !triage) return null;

  async function send() {
    if (!clinic || !triage || !slot || !consent || sending) return;
    setSending(true);
    setError(null);

    const result = await createBookingAction({
      triageId: triage.triage_id,
      clinicId: clinic.clinic_id,
      slot,
      patientName: patientName.trim() || null,
      complaint,
      patientSummary: triage.patient_summary,
      specialty: triage.specialty,
      urgency: triage.urgency,
      consent: true,
    });

    setSending(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setSuccess(result.data);
  }

  const isConsoleClinic = ["cl_sunrise", "cl_001"].includes(clinic.clinic_id);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={success ? "Request sent" : `Book ${clinic.name}`}
      description={
        success
          ? "The clinic will confirm or offer another time."
          : "Pick a slot and check the note before it goes to the clinic."
      }
    >
      {success ? (
        <div>
          <div className="flex flex-col items-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
              <CheckCircle2 aria-hidden="true" size={24} />
            </span>
            <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em]">
              Request sent to {clinic.name}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {specialtyLabel(clinic.doctor.specialty)} ·{" "}
              {formatSlot(slot)} · {formatFees(clinic.fees_inr)}
            </p>
            <p className="mt-2 text-sm text-muted">
              They usually reply within 2 hours. Ref{" "}
              <span className="font-mono text-ink">
                {shortRef(success.booking_id)}
              </span>
              .
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                The note the clinic received
              </p>
              <CopyButton
                value={success.doctor_note}
                label="Copy note"
                size="sm"
              />
            </div>
            <pre className="mt-2 rounded-[9px] border border-line bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink">
              {success.doctor_note}
            </pre>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <Link
              href="/clinic"
              className="inline-flex h-11 items-center justify-center rounded-[12px] bg-accent px-4 text-[15px] font-medium text-white transition-colors hover:bg-accent-strong"
            >
              See it in the clinic console
            </Link>
            {!isConsoleClinic ? (
              <p className="text-center text-[11px] leading-relaxed text-muted">
                The seeded demo console is for Sunrise Gastro &amp; General.
              </p>
            ) : null}
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-muted">
                {clinic.doctor.name} · {formatFees(clinic.fees_inr)}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {clinic.area} · {clinic.distance_km.toFixed(1)} km
              </p>
            </div>
            <span className="rounded-full border border-[#cfe5e1] bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent-strong">
              {specialtyLabel(clinic.doctor.specialty)}
            </span>
          </div>

          <fieldset className="mt-5">
            <legend className="text-sm font-medium text-ink">Pick a slot</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {choices.map((choice) => (
                <label
                  key={choice}
                  className={cn(
                    "relative cursor-pointer rounded-[9px] border border-line bg-card px-3 py-2.5 text-sm transition-colors hover:bg-paper",
                    "has-[:checked]:border-accent has-[:checked]:bg-accent-soft",
                    "has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent",
                  )}
                >
                  <input
                    type="radio"
                    name="slot"
                    value={choice}
                    checked={slot === choice}
                    onChange={() => setSlot(choice)}
                    className="sr-only"
                  />
                  <span className="block font-medium text-ink">
                    {formatSlot(choice)}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted">
                    {choice === choices[0] ? "Fastest" : "Request only"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-5">
            <Label htmlFor="patient-name">
              Your name <span className="font-normal text-muted">(optional)</span>
            </Label>
            <Input
              id="patient-name"
              value={patientName}
              onChange={(event) => setPatientName(event.target.value.slice(0, 60))}
              placeholder="e.g. A. Kumar"
              autoComplete="name"
              className="mt-2"
            />
            <p className="mt-1 text-xs text-muted">
              The clinic sees this on the note. You can leave it blank.
            </p>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
                Preview of the note
              </p>
              <CopyButton value={previewNote} label="Copy" size="sm" />
            </div>
            <pre className="mt-2 rounded-[9px] border border-line bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink">
              {previewNote || "Pick a slot to see the note."}
            </pre>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              This is a plain-language handoff, not a diagnosis. The clinic
              confirms the exact slot.
            </p>
          </div>

          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-[9px] border border-line bg-paper p-3">
            <Checkbox
              checked={consent}
              onChange={(event) => setConsent(event.target.checked)}
              aria-describedby="consent-help"
            />
            <span className="text-sm leading-relaxed text-ink">
              I agree to share this note with the clinic
              <span id="consent-help" className="mt-1 block text-xs text-muted">
                We store the complaint text, a hashed phone identifier and the
                consent time.{" "}
                <a
                  href="/privacy"
                  className="text-accent underline-offset-4 hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  Privacy
                </a>
              </span>
            </span>
          </label>

          {error ? (
            <p
              role="alert"
              className="mt-3 rounded-[8px] border border-[#efe2c4] bg-amber-soft px-3 py-2 text-sm leading-relaxed text-amber-ink"
            >
              {error}
            </p>
          ) : null}

          <Button
            type="button"
            size="lg"
            block
            className="mt-4"
            onClick={send}
            disabled={!consent || !slot || sending}
          >
            {sending ? "Sending request…" : "Send request"}
          </Button>
          <p className="mt-2 text-center text-[11px] text-muted">
            You&apos;re sending a request, not a confirmed appointment.
          </p>
        </div>
      )}
    </Sheet>
  );
}

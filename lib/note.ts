import { formatSlotLong } from "@/lib/format";
import { urgencyLabel } from "@/lib/labels";
import { specialtyLabel } from "@/lib/labels";
import type { Specialty, Urgency } from "@/lib/types";

export type DoctorNoteInput = {
  clinicName: string;
  slot: string;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  patientName?: string | null;
  consentAt?: string;
  consentPending?: boolean;
};

function trim(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function trimNote(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 1).trimEnd()}…`;
}

export function buildDoctorNote(input: DoctorNoteInput): string {
  const consentAt = input.consentAt ?? new Date().toISOString();
  const consentLabel = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(consentAt));

  const note = [
    "TABIYAT PRE-VISIT NOTE",
    `Clinic: ${trim(input.clinicName, 70)}`,
    `Slot requested: ${formatSlotLong(input.slot)}`,
    `Patient: ${trim(input.patientName || "not given", 60)}`,
    "",
    `Complaint (patient's words): "${trim(input.complaint, 220)}"`,
    `Tabiyat summary: ${trim(input.patientSummary, 220)}`,
    `Specialty: ${specialtyLabel(input.specialty)}`,
    `Urgency: ${urgencyLabel(input.urgency)}`,
    input.consentPending
      ? "Consent: to be recorded when you send"
      : `Consent: shared with the clinic on ${consentLabel}`,
    "",
    "This note helps the clinic prepare. It is not a diagnosis.",
  ].join("\n");

  return trimNote(note, 900);
}

export function slotChoices(nextSlot: string | null): string[] {
  if (!nextSlot) return [];
  const base = new Date(nextSlot);
  if (Number.isNaN(base.getTime())) return [];

  const choices = [base.toISOString()];
  const sameDay = new Date(base.getTime() + 45 * 60 * 1000);
  choices.push(sameDay.toISOString());
  const nextDay = new Date(base.getTime() + 24 * 60 * 60 * 1000);
  choices.push(nextDay.toISOString());
  return choices;
}

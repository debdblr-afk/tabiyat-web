"use server";

import { revalidatePath } from "next/cache";

import { findClinicUser } from "@/lib/auth";
import {
  CoreApiError,
  createBooking,
  patchBooking,
  searchClinics,
  triage,
} from "@/lib/core";
import { buildDoctorNote } from "@/lib/note";
import { hashPhone } from "@/lib/privacy";
import { clearClinicSession, setClinicSession } from "@/lib/session";
import { SPECIALTIES } from "@/lib/types";
import type {
  ActionResult,
  BookingResponse,
  ClinicsSearchResponse,
  Specialty,
  TriageResponse,
  Urgency,
} from "@/lib/types";

function fail<T>(message: string, code = "INVALID_INPUT"): ActionResult<T> {
  return { ok: false, error: { code, message } };
}

function messageFor(error: unknown): { message: string; code: string } {
  if (error instanceof CoreApiError) {
    return { message: error.message, code: error.code };
  }
  return {
    message: "Something went wrong. Please try again.",
    code: "UNEXPECTED",
  };
}

function isSpecialty(value: unknown): value is Specialty {
  return typeof value === "string" && SPECIALTIES.includes(value as Specialty);
}

function isUrgency(value: unknown): value is Urgency {
  return (
    value === "emergency" ||
    value === "urgent_24h" ||
    value === "soon_72h" ||
    value === "routine"
  );
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function triageAction(input: {
  text: string;
  languageHint?: string;
}): Promise<ActionResult<TriageResponse>> {
  const text = clean(input?.text, 300);
  if (!text) return fail("Please describe what's bothering you.");

  const hint =
    input.languageHint === "hi" ||
    input.languageHint === "kn" ||
    input.languageHint === "en"
      ? input.languageHint
      : undefined;

  try {
    const data = await triage({ text, language_hint: hint });
    return { ok: true, data };
  } catch (error) {
    const { message, code } = messageFor(error);
    return fail(message, code);
  }
}

export async function searchClinicsAction(input: {
  triageId: string;
  area?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
}): Promise<ActionResult<ClinicsSearchResponse>> {
  const triageId = clean(input?.triageId, 120);
  if (!triageId) return fail("We lost the symptom details. Please start again.");

  const area = clean(input?.area, 80) || undefined;
  const lat =
    typeof input.lat === "number" && Number.isFinite(input.lat)
      ? input.lat
      : undefined;
  const lng =
    typeof input.lng === "number" && Number.isFinite(input.lng)
      ? input.lng
      : undefined;
  const radiusKm = input.radiusKm === 12 ? 12 : 6;

  try {
    const data = await searchClinics({
      triage_id: triageId,
      area,
      lat,
      lng,
      radius_km: radiusKm,
      limit: 3,
    });
    return { ok: true, data };
  } catch (error) {
    const { message, code } = messageFor(error);
    return fail(message, code);
  }
}

export async function previewNoteAction(input: {
  clinicName: string;
  slot: string;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  patientName?: string | null;
}): Promise<ActionResult<{ note: string }>> {
  const clinicName = clean(input?.clinicName, 90);
  const slot = clean(input?.slot, 60);
  const complaint = clean(input?.complaint, 300);
  const patientSummary = clean(input?.patientSummary, 300);
  const patientName = clean(input?.patientName, 60) || null;

  if (!clinicName || !slot || !isSpecialty(input?.specialty) || !isUrgency(input?.urgency)) {
    return fail("We couldn't prepare the note. Please pick the slot again.");
  }
  if (Number.isNaN(new Date(slot).getTime())) {
    return fail("That slot is not valid. Please pick another time.");
  }

  return {
    ok: true,
    data: {
      note: buildDoctorNote({
        clinicName,
        slot,
        complaint,
        patientSummary,
        specialty: input.specialty,
        urgency: input.urgency,
        patientName,
      }),
    },
  };
}

export async function createBookingAction(input: {
  triageId: string;
  clinicId: string;
  slot: string;
  patientName?: string | null;
  phone?: string | null;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  consent: boolean;
}): Promise<ActionResult<BookingResponse>> {
  if (input?.consent !== true) {
    return fail("Please tick the consent box before sending.");
  }

  const triageId = clean(input.triageId, 120);
  const clinicId = clean(input.clinicId, 80);
  const slot = clean(input.slot, 60);
  const complaint = clean(input.complaint, 300);
  const patientSummary = clean(input.patientSummary, 300);
  const patientName = clean(input.patientName, 60) || null;
  const phone = clean(input.phone, 24) || null;

  if (!triageId || !clinicId || !slot) {
    return fail("Some booking details are missing. Please pick the slot again.");
  }
  if (Number.isNaN(new Date(slot).getTime())) {
    return fail("That slot is not valid. Please pick another time.");
  }
  if (!isSpecialty(input.specialty) || !isUrgency(input.urgency)) {
    return fail("Some booking details are missing. Please start again.");
  }
  if (!complaint) {
    return fail("The clinic needs your complaint. Please go back one step.");
  }

  try {
    const data = await createBooking({
      triageId,
      clinicId,
      slot,
      channel: "web",
      patientName,
      phoneHash: hashPhone(phone),
      consent: true,
      complaint,
      patientSummary,
      specialty: input.specialty,
      urgency: input.urgency,
    });
    return { ok: true, data };
  } catch (error) {
    const { message, code } = messageFor(error);
    return fail(message, code);
  }
}

export async function patchBookingAction(input: {
  bookingId: string;
  status: "confirmed" | "declined" | "rescheduled";
  slot?: string;
}): Promise<ActionResult<{ bookingId: string; status: string; slot?: string }>> {
  const bookingId = clean(input?.bookingId, 120);
  if (!bookingId) return fail("That booking request could not be found.");

  if (
    input.status !== "confirmed" &&
    input.status !== "declined" &&
    input.status !== "rescheduled"
  ) {
    return fail("That status is not supported.");
  }

  const slot = clean(input.slot, 60) || undefined;
  if (input.status === "rescheduled" && !slot) {
    return fail("Pick a new slot before rescheduling.");
  }
  if (slot && Number.isNaN(new Date(slot).getTime())) {
    return fail("That slot is not valid. Please pick another time.");
  }

  try {
    const data = await patchBooking({
      id: bookingId,
      status: input.status,
      slot,
    });
    revalidatePath("/clinic");
    return {
      ok: true,
      data: {
        bookingId: data.booking_id,
        status: data.status,
        slot: data.slot,
      },
    };
  } catch (error) {
    const { message, code } = messageFor(error);
    return fail(message, code);
  }
}

export async function loginAction(input: {
  email: string;
  code: string;
}): Promise<ActionResult<{ name: string; slug: string }>> {
  const email = clean(input?.email, 120).toLowerCase();
  const code = clean(input?.code, 20);

  if (!email || !code) {
    return fail("Enter the clinic email and access code.");
  }

  const user = findClinicUser(email, code);
  if (!user) {
    return fail("That email or code does not match. Use the demo access shown below.", "INVALID_LOGIN");
  }

  await setClinicSession(user);
  return { ok: true, data: { name: user.name, slug: user.slug } };
}

export async function logoutAction(): Promise<ActionResult<{ done: true }>> {
  await clearClinicSession();
  revalidatePath("/clinic");
  return { ok: true, data: { done: true } };
}

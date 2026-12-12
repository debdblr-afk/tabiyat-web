import "server-only";

import { cookies } from "next/headers";

import { buildDoctorNote } from "@/lib/note";
import { getMockClinic } from "@/lib/mocks/data";
import type { BookingStatus, ClinicBooking, Specialty, Urgency } from "@/lib/types";

const COOKIE = "tabiyat_mock_bookings";
const PATCH_COOKIE = "tabiyat_mock_patches";
const MAX_STORED = 3;

type StoredBooking = {
  booking_id: string;
  clinic_id: string;
  clinic_name: string;
  status: BookingStatus;
  channel: ClinicBooking["channel"];
  slot: string;
  patient_name: string | null;
  complaint: string;
  patient_summary: string;
  specialty: Specialty;
  urgency: Urgency;
  consent_ts: string | null;
  created_at: string;
};

type Patch = { status: BookingStatus; slot?: string };

function decode<T>(value: string | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as T;
  } catch {
    return fallback;
  }
}

function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

async function readCookie<T>(name: string, fallback: T): Promise<T> {
  const store = await cookies();
  return decode<T>(store.get(name)?.value, fallback);
}

async function writeCookie(name: string, value: unknown) {
  const store = await cookies();
  try {
    store.set(name, encode(value), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
      secure: process.env.NODE_ENV === "production",
    });
  } catch {
    // A cookie can fail if the browser rejects it. The booking flow should not fail with it.
  }
}

function hydrate(stored: StoredBooking): ClinicBooking {
  const doctorNote = buildDoctorNote({
    clinicName: stored.clinic_name,
    slot: stored.slot,
    complaint: stored.complaint,
    patientSummary: stored.patient_summary,
    specialty: stored.specialty,
    urgency: stored.urgency,
    patientName: stored.patient_name,
    consentAt: stored.consent_ts ?? stored.created_at,
  });

  return {
    booking_id: stored.booking_id,
    clinic_id: stored.clinic_id,
    status: stored.status,
    channel: stored.channel,
    slot: stored.slot,
    patient_name: stored.patient_name,
    complaint: stored.complaint,
    patient_summary: stored.patient_summary,
    doctor_note: doctorNote,
    consent_ts: stored.consent_ts,
    created_at: stored.created_at,
    is_demo: true,
  };
}

export async function listMockCreatedBookings(): Promise<ClinicBooking[]> {
  const stored = await readCookie<StoredBooking[]>(COOKIE, []);
  if (!Array.isArray(stored)) return [];
  return stored.filter(isStoredBooking).map(hydrate);
}

function isStoredBooking(value: unknown): value is StoredBooking {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.booking_id === "string" &&
    typeof record.clinic_id === "string" &&
    typeof record.slot === "string" &&
    typeof record.created_at === "string"
  );
}

export async function saveMockCreatedBooking(booking: StoredBooking) {
  const existing = await readCookie<StoredBooking[]>(COOKIE, []);
  const next = [
    booking,
    ...existing.filter(
      (item) => isStoredBooking(item) && item.booking_id !== booking.booking_id,
    ),
  ].slice(0, MAX_STORED);
  await writeCookie(COOKIE, next);
}

export async function addMockBooking(input: {
  bookingId: string;
  clinicId: string;
  slot: string;
  patientName: string | null;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  consentTs: string;
}): Promise<ClinicBooking> {
  const clinic = getMockClinic(input.clinicId);
  if (!clinic) {
    throw new Error("That clinic is not available in this demo.");
  }

  const stored: StoredBooking = {
    booking_id: input.bookingId,
    clinic_id: clinic.clinic_id,
    clinic_name: clinic.name,
    status: "requested",
    channel: "web",
    slot: input.slot,
    patient_name: input.patientName,
    complaint: input.complaint,
    patient_summary: input.patientSummary,
    specialty: input.specialty,
    urgency: input.urgency,
    consent_ts: input.consentTs,
    created_at: new Date().toISOString(),
  };

  await saveMockCreatedBooking(stored);
  return hydrate(stored);
}

export async function applyMockPatch(
  id: string,
  patch: Patch,
): Promise<{ found: boolean }> {
  const created = await readCookie<StoredBooking[]>(COOKIE, []);
  const index = created.findIndex((item) => item?.booking_id === id);
  if (index >= 0) {
    const next = [...created];
    next[index] = {
      ...next[index],
      status: patch.status,
      slot: patch.slot ?? next[index].slot,
    };
    await writeCookie(COOKIE, next);
    return { found: true };
  }

  const patches = await readCookie<Record<string, Patch>>(PATCH_COOKIE, {});
  await writeCookie(PATCH_COOKIE, {
    ...patches,
    [id]: patch,
  });
  return { found: true };
}

export async function readMockPatches(): Promise<Record<string, Patch>> {
  const patches = await readCookie<Record<string, Patch>>(PATCH_COOKIE, {});
  return patches && typeof patches === "object" ? patches : {};
}

import "server-only";

import { formatSlotLong } from "@/lib/format";
import { buildDoctorNote } from "@/lib/note";
import {
  applyMockPatch,
  addMockBooking,
  listMockCreatedBookings,
  readMockPatches,
} from "@/lib/mock-booking-store";
import { getMockClinic } from "@/lib/mocks/data";
import { nextSlotForClinic } from "@/lib/mocks/search";
import type {
  BookingStatus,
  ClinicBooking,
  Specialty,
  Urgency,
} from "@/lib/types";

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60 * 1000).toISOString();
}

function slotToday(hour: number, minute: number): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 330 * 60 * 1000);
  return new Date(
    Date.UTC(
      ist.getUTCFullYear(),
      ist.getUTCMonth(),
      ist.getUTCDate(),
      hour,
      minute,
    ) -
      330 * 60 * 1000,
  ).toISOString();
}

function seedBooking(input: {
  id: string;
  clinicId: string;
  status: BookingStatus;
  channel: ClinicBooking["channel"];
  slot: string;
  patientName: string | null;
  complaint: string;
  summary: string;
  specialty: Specialty;
  urgency: Urgency;
  createdMinutesAgo: number;
}): ClinicBooking {
  const clinic = getMockClinic(input.clinicId);
  const clinicName = clinic?.name ?? "Sunrise Gastro & General";
  const note = buildDoctorNote({
    clinicName,
    slot: input.slot,
    complaint: input.complaint,
    patientSummary: input.summary,
    specialty: input.specialty,
    urgency: input.urgency,
    patientName: input.patientName,
    consentAt: minutesAgo(input.createdMinutesAgo + 1),
  });

  return {
    booking_id: input.id,
    clinic_id: input.clinicId,
    status: input.status,
    channel: input.channel,
    slot: input.slot,
    patient_name: input.patientName,
    complaint: input.complaint,
    patient_summary: input.summary,
    doctor_note: note,
    consent_ts: minutesAgo(input.createdMinutesAgo + 1),
    created_at: minutesAgo(input.createdMinutesAgo),
    is_demo: true,
  };
}

export const SEED_BOOKINGS: ClinicBooking[] = [
  seedBooking({
    id: "bk_seed_a1b2c3",
    clinicId: "cl_sunrise",
    status: "requested",
    channel: "web",
    slot: nextSlotForClinic("cl_sunrise") ?? slotToday(18, 30),
    patientName: "Ritika S.",
    complaint: "burning in my stomach after dinner, 3 days",
    summary: "3 days of burning upper-abdominal pain after meals, no alarm features.",
    specialty: "gastroenterologist",
    urgency: "soon_72h",
    createdMinutesAgo: 12,
  }),
  seedBooking({
    id: "bk_seed_d4e5f6",
    clinicId: "cl_sunrise",
    status: "requested",
    channel: "imessage",
    slot: nextSlotForClinic("cl_sunrise") ?? slotToday(18, 30),
    patientName: null,
    complaint: "acidity at night, wakes me up around 2am",
    summary: "Night-time reflux symptoms for the past week, no alarm features.",
    specialty: "gastroenterologist",
    urgency: "soon_72h",
    createdMinutesAgo: 47,
  }),
  seedBooking({
    id: "bk_seed_g7h8i9",
    clinicId: "cl_sunrise",
    status: "confirmed",
    channel: "asi_one",
    slot: slotToday(17, 45),
    patientName: "Anil K.",
    complaint: "knee pain when climbing stairs",
    summary: "2 weeks of knee pain on stairs, no swelling or locking.",
    specialty: "orthopaedic",
    urgency: "routine",
    createdMinutesAgo: 180,
  }),
  seedBooking({
    id: "bk_seed_m3n4o5",
    clinicId: "cl_sunrise",
    status: "rescheduled",
    channel: "web",
    slot: slotToday(16, 30),
    patientName: "Farah A.",
    complaint: "migraine with light sensitivity",
    summary: "3 days of one-sided headaches with light sensitivity, no weakness.",
    specialty: "neurologist",
    urgency: "soon_72h",
    createdMinutesAgo: 260,
  }),
  seedBooking({
    id: "bk_seed_j0k1l2",
    clinicId: "cl_sunrise",
    status: "declined",
    channel: "web",
    slot: slotToday(12, 15),
    patientName: "Meera R.",
    complaint: "skin rash on my arm",
    summary: "5 days of an itchy rash on the forearm, no fever.",
    specialty: "dermatologist",
    urgency: "routine",
    createdMinutesAgo: 420,
  }),
];

export async function listMockBookings(clinicId?: string): Promise<ClinicBooking[]> {
  const created = await listMockCreatedBookings();
  const patches = await readMockPatches();
  const all = [...created, ...SEED_BOOKINGS].map((booking) => {
    const patch = patches[booking.booking_id];
    if (!patch) return booking;
    return {
      ...booking,
      status: patch.status,
      slot: patch.slot ?? booking.slot,
      doctor_note: patch.slot
        ? booking.doctor_note.replace(
            /^Slot requested: .*$/m,
            `Slot requested: ${formatSlotLong(patch.slot)}`,
          )
        : booking.doctor_note,
    } satisfies ClinicBooking;
  });

  const clinicIds =
    clinicId === "cl_001"
      ? ["cl_001", "cl_sunrise"]
      : clinicId
        ? [clinicId]
        : null;

  return all
    .filter((booking) => !clinicIds || clinicIds.includes(booking.clinic_id))
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
}

export async function createMockBooking(input: {
  triageId: string;
  clinicId: string;
  slot: string;
  patientName: string | null;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  consent: boolean;
}): Promise<ClinicBooking> {
  if (!input.consent) {
    throw new Error("Consent is required before sending a request.");
  }
  const bookingId = `bk_web_${Math.random().toString(36).slice(2, 10)}`;
  return addMockBooking({
    bookingId,
    clinicId: input.clinicId,
    slot: input.slot,
    patientName: input.patientName,
    complaint: input.complaint,
    patientSummary: input.patientSummary,
    specialty: input.specialty,
    urgency: input.urgency,
    consentTs: new Date().toISOString(),
  });
}

export async function patchMockBooking(
  id: string,
  patch: { status: "confirmed" | "declined" | "rescheduled"; slot?: string },
): Promise<ClinicBooking> {
  const all = await listMockBookings();
  const existing = all.find((booking) => booking.booking_id === id);
  if (!existing) {
    throw new Error("That booking request could not be found.");
  }

  await applyMockPatch(id, patch);
  const updated = await listMockBookings();
  const found = updated.find((booking) => booking.booking_id === id);
  if (!found) throw new Error("That booking request could not be found.");
  return found;
}

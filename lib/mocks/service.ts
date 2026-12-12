import "server-only";

import { createMockBooking, listMockBookings, patchMockBooking } from "@/lib/mocks/bookings";
import { getMockClinic } from "@/lib/mocks/data";
import { searchMockClinics } from "@/lib/mocks/search";
import { mockTriage } from "@/lib/mocks/triage";
import type { Specialty, Urgency } from "@/lib/types";

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function mockTriageService(input: {
  text: string;
  language_hint?: string;
}) {
  await wait(180);
  return mockTriage(input);
}

export async function mockSearchService(input: {
  triage_id: string;
  area?: string;
  lat?: number;
  lng?: number;
  radius_km?: number;
  limit?: number;
}) {
  await wait(240);
  return searchMockClinics(input);
}

export async function mockGetClinicService(idOrSlug: string) {
  await wait(60);
  return getMockClinic(idOrSlug) ?? null;
}

export async function mockListBookingsService(clinicId?: string) {
  await wait(80);
  return listMockBookings(clinicId);
}

export async function mockCreateBookingService(input: {
  triageId: string;
  clinicId: string;
  slot: string;
  patientName: string | null;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
  consent: boolean;
}) {
  await wait(260);
  return createMockBooking(input);
}

export async function mockPatchBookingService(
  id: string,
  patch: { status: "confirmed" | "declined" | "rescheduled"; slot?: string },
) {
  await wait(180);
  return patchMockBooking(id, patch);
}

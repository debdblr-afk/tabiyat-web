import "server-only";

import { AREA_CENTROIDS, BENGALURU_CENTER } from "@/lib/labels";
import { getMockClinic } from "@/lib/mocks/data";
import {
  mockCreateBookingService,
  mockGetClinicService,
  mockListBookingsService,
  mockPatchBookingService,
  mockSearchService,
  mockTriageService,
} from "@/lib/mocks/service";
import type {
  BookingChannel,
  BookingResponse,
  BookingStatus,
  ClinicBooking,
  ClinicHour,
  ClinicProfile,
  ClinicReview,
  ClinicsSearchResponse,
  ConditionTag,
  ReviewSource,
  SearchClinic,
  Specialty,
  TriageResponse,
  Urgency,
} from "@/lib/types";

const CORE_URL = (process.env.CORE_API_URL ?? "").replace(/\/$/, "");
const API_KEY = process.env.INTERNAL_API_KEY ?? "";
const FALLBACK_ON_ERROR = process.env.MOCK_FALLBACK_ON_ERROR !== "0";

export class CoreApiError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = "CORE_ERROR", status = 502) {
    super(message);
    this.name = "CoreApiError";
    this.code = code;
    this.status = status;
  }
}

export function isMockMode(): boolean {
  return (
    process.env.NEXT_PUBLIC_MOCK === "1" || !CORE_URL || !API_KEY
  );
}

function fallback<T>(real: () => Promise<T>, demo: () => Promise<T>): Promise<T> {
  if (isMockMode()) return demo();
  return real().catch((error: unknown) => {
    if (error instanceof CoreApiError) throw error;
    if (FALLBACK_ON_ERROR) return demo();
    throw new CoreApiError(
      "The clinic service is unavailable. Please try again.",
      "CORE_UNREACHABLE",
      503,
    );
  });
}

async function coreFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!CORE_URL || !API_KEY) {
    throw new CoreApiError(
      "The clinic service is not configured.",
      "CORE_NOT_CONFIGURED",
      503,
    );
  }

  const response = await fetch(`${CORE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": API_KEY,
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });

  const payload = (await response.json().catch(() => null)) as unknown;

  if (!response.ok) {
    const record = asRecord(payload);
    const error = asRecord(record?.error);
    throw new CoreApiError(
      typeof error?.message === "string"
        ? error.message
        : "The clinic service could not complete that request.",
      typeof error?.code === "string" ? error.code : "CORE_ERROR",
      response.status,
    );
  }

  return payload as T;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function text(value: unknown, fallbackValue = ""): string {
  return typeof value === "string" ? value : fallbackValue;
}

function number(value: unknown, fallbackValue = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallbackValue;
}

const SPECIALTY_SET = new Set<string>([
  "general_physician",
  "gastroenterologist",
  "dermatologist",
  "ent_specialist",
  "ophthalmologist",
  "orthopaedic",
  "neurologist",
  "cardiologist",
  "pulmonologist",
  "endocrinologist",
  "urologist",
  "gynaecologist",
  "paediatrician",
  "psychiatrist",
  "dentist",
  "nephrologist",
  "rheumatologist",
  "general_surgeon",
  "physiotherapist",
  "emergency_department",
]);

function asSpecialty(value: unknown): Specialty {
  return typeof value === "string" && SPECIALTY_SET.has(value)
    ? (value as Specialty)
    : "general_physician";
}

function asUrgency(value: unknown): Urgency {
  return value === "emergency" ||
    value === "urgent_24h" ||
    value === "soon_72h" ||
    value === "routine"
    ? value
    : "routine";
}

function asStatus(value: unknown): BookingStatus {
  return value === "confirmed" ||
    value === "declined" ||
    value === "rescheduled" ||
    value === "requested"
    ? value
    : "requested";
}

function asChannel(value: unknown): BookingChannel {
  return value === "imessage" || value === "asi_one" || value === "web"
    ? value
    : "web";
}

function asCondition(value: unknown): ConditionTag {
  const allowed: ConditionTag[] = [
    "reflux",
    "skin_rash",
    "knee_pain",
    "migraine",
    "thyroid",
    "ear_infection",
    "general",
  ];
  if (allowed.includes(value as ConditionTag)) {
    return value as ConditionTag;
  }

  // The core's public profile tags recent reviews by specialty. Map those
  // into the closed condition vocabulary the public page groups by.
  const bySpecialty: Record<string, ConditionTag> = {
    gastroenterologist: "reflux",
    dermatologist: "skin_rash",
    orthopaedic: "knee_pain",
    ent_specialist: "ear_infection",
    neurologist: "migraine",
    endocrinologist: "thyroid",
    general_physician: "general",
    psychiatrist: "general",
    paediatrician: "general",
    pulmonologist: "general",
    cardiologist: "general",
    gynaecologist: "general",
    ophthalmologist: "general",
    urologist: "general",
    dentist: "general",
    physiotherapist: "general",
  };

  return typeof value === "string" ? (bySpecialty[value] ?? "general") : "general";
}

function asSource(value: unknown): ReviewSource {
  return value === "clinic_onboarded" ||
    value === "partner_feed" ||
    value === "patient_submitted"
    ? value
    : "patient_submitted";
}

function normalizeTriage(payload: unknown): TriageResponse {
  const raw = asRecord(payload) ?? {};
  const alternates = Array.isArray(raw.alternates)
    ? raw.alternates.map((entry) => {
        const record = asRecord(entry) ?? {};
        return {
          specialty: asSpecialty(record.specialty),
          confidence: number(record.confidence),
        };
      })
    : [];

  return {
    triage_id: text(raw.triage_id, `tr_${Date.now()}`),
    language_detected: text(raw.language_detected, "en"),
    normalized_complaint: text(raw.normalized_complaint, ""),
    specialty: asSpecialty(raw.specialty),
    specialty_confidence: Math.min(
      1,
      Math.max(0, number(raw.specialty_confidence)),
    ),
    alternates,
    urgency: asUrgency(raw.urgency),
    red_flags: Array.isArray(raw.red_flags)
      ? raw.red_flags.filter((item): item is string => typeof item === "string")
      : [],
    follow_up_questions: Array.isArray(raw.follow_up_questions)
      ? raw.follow_up_questions.filter(
          (item): item is string => typeof item === "string",
        )
      : [],
    patient_summary: text(raw.patient_summary, ""),
    disclaimer: text(raw.disclaimer, "Not medical advice."),
  };
}

function normalizeSearchClinic(payload: unknown): SearchClinic {
  const raw = asRecord(payload) ?? {};
  const doctor = asRecord(raw.doctor) ?? {};
  const breakdown = asRecord(raw.score_breakdown) ?? {};
  const evidence = asRecord(raw.review_evidence) ?? {};

  return {
    clinic_id: text(raw.clinic_id),
    name: text(raw.name, "Clinic"),
    doctor: {
      name: text(doctor.name, "Doctor"),
      specialty: asSpecialty(doctor.specialty),
      qualifications: text(doctor.qualifications),
      years: number(doctor.years),
      languages: Array.isArray(doctor.languages)
        ? doctor.languages.filter(
            (item): item is string => typeof item === "string",
          )
        : undefined,
    },
    address: text(raw.address),
    area: text(raw.area),
    distance_km: number(raw.distance_km),
    fees_inr: number(raw.fees_inr),
    next_slot:
      typeof raw.next_slot === "string" && raw.next_slot
        ? raw.next_slot
        : null,
    score: number(raw.score),
    score_breakdown: {
      specialty_fit: number(breakdown.specialty_fit),
      review_relevance: number(breakdown.review_relevance),
      review_quality: number(breakdown.review_quality),
      distance: number(breakdown.distance),
      availability: number(breakdown.availability),
    },
    review_evidence: {
      matched_reviews: number(evidence.matched_reviews),
      summary_bullets: Array.isArray(evidence.summary_bullets)
        ? evidence.summary_bullets.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
      sources: Array.isArray(evidence.sources)
        ? evidence.sources.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
    },
    slug: typeof raw.slug === "string" ? raw.slug : undefined,
    is_demo:
      Boolean(raw.is_demo) || Boolean(evidence.demo_data) || isMockMode(),
  };
}

function defaultHours(): ClinicHour[] {
  return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map(
    (label, day) => ({ day, label, open: null, close: null }),
  );
}

function rangesFrom(value: unknown): Array<[string, string]> {
  if (!Array.isArray(value)) return [];
  return value
    .map((entry) => {
      if (!Array.isArray(entry) || entry.length < 2) return null;
      const open = typeof entry[0] === "string" ? entry[0] : null;
      const close = typeof entry[1] === "string" ? entry[1] : null;
      return open && close ? ([open, close] as [string, string]) : null;
    })
    .filter((entry): entry is [string, string] => entry !== null);
}

function normalizeHours(raw: Record<string, unknown>): ClinicHour[] {
  if (Array.isArray(raw.hours)) {
    return raw.hours.map((entry, index) => {
      const record = asRecord(entry) ?? {};
      return {
        day: number(record.day, index),
        label: text(record.label, ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][index] ?? "Day"),
        open: typeof record.open === "string" ? record.open : null,
        close: typeof record.close === "string" ? record.close : null,
      };
    });
  }

  // The core public profile uses {"sun":[],"mon_sat":[["10:00","13:00"], ...]}.
  const hoursObject = asRecord(raw.hours);
  if (hoursObject) {
    const names = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return names.map((label, day) => {
      const ranges = rangesFrom(day === 0 ? hoursObject.sun : hoursObject.mon_sat);
      return {
        day,
        label,
        open: ranges[0]?.[0] ?? null,
        close: ranges[0]?.[1] ?? null,
        ranges,
      };
    });
  }

  const json = asRecord(raw.hours_json);
  if (json) {
    const names = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    return names.map((label, day) => {
      const entry =
        json[String(day)] ??
        json[["sun", "mon", "tue", "wed", "thu", "fri", "sat"][day]] ??
        json[["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][day]];
      if (typeof entry === "string") {
        const [open, close] = entry.split(/[-–]/).map((part) => part.trim());
        return { day, label, open: open || null, close: close || null };
      }
      const record = asRecord(entry) ?? {};
      return {
        day,
        label,
        open: typeof record.open === "string" ? record.open : null,
        close: typeof record.close === "string" ? record.close : null,
      };
    });
  }

  return defaultHours();
}

function normalizeReview(payload: unknown, index: number): ClinicReview {
  const raw = asRecord(payload) ?? {};
  return {
    id: text(raw.id, text(raw.review_id, `rv_${index}`)),
    condition_tag: asCondition(raw.condition_tag),
    rating: number(raw.rating, 4),
    wait_time_rating: number(raw.wait_time_rating, number(raw.rating, 4)),
    clarity_rating: number(raw.clarity_rating, number(raw.rating, 4)),
    text: text(raw.text),
    patient_label: text(raw.patient_label, "Patient"),
    created_at: text(raw.created_at, new Date().toISOString()),
    verified: Boolean(raw.verified),
    source: asSource(raw.source),
  };
}

function normalizeProfile(payload: unknown, slug: string): ClinicProfile {
  const raw = asRecord(payload) ?? {};
  const doctor =
    asRecord(raw.doctor) ??
    (Array.isArray(raw.doctors) ? asRecord(raw.doctors[0]) : null) ??
    {};
  const rawReviews = Array.isArray(raw.reviews)
    ? raw.reviews
    : Array.isArray(raw.recent_reviews)
      ? raw.recent_reviews
      : [];
  const reviews = rawReviews.map((review, index) =>
    normalizeReview(review, index),
  );
  const area = text(raw.area);
  const location = AREA_CENTROIDS[area] ?? BENGALURU_CENTER;

  return {
    clinic_id: text(raw.clinic_id, text(raw.id, slug)),
    slug: text(raw.slug, slug),
    name: text(raw.name, "Clinic"),
    doctor: {
      name: text(doctor.name, "Doctor"),
      specialty: asSpecialty(doctor.specialty),
      qualifications: text(doctor.qualifications),
      years: number(doctor.years),
      languages: Array.isArray(doctor.languages)
        ? doctor.languages.filter(
            (item): item is string => typeof item === "string",
          )
        : [],
    },
    address: text(raw.address),
    area,
    pincode: text(raw.pincode),
    lat: number(raw.lat, location.lat),
    lng: number(raw.lng, location.lng),
    phone: text(raw.phone),
    fees_inr: number(raw.fees_inr),
    hours: normalizeHours(raw),
    reviews,
    is_demo: Boolean(raw.is_demo),
  };
}

function extractFromNote(note: string, pattern: RegExp): string {
  const match = pattern.exec(note);
  return match?.[1]?.trim() ?? "";
}

function normalizeBooking(payload: unknown, clinicId = ""): ClinicBooking {
  const raw = asRecord(payload) ?? {};
  const note = text(raw.doctor_note, text(raw.note));
  const patientName = text(raw.patient_name).trim();

  return {
    booking_id: text(raw.booking_id, text(raw.id, "bk_unknown")),
    clinic_id: text(raw.clinic_id, clinicId),
    status: asStatus(raw.status),
    channel: asChannel(raw.channel),
    slot: text(raw.slot, new Date().toISOString()),
    patient_name:
      patientName && patientName.toLowerCase() !== "not given"
        ? patientName
        : null,
    complaint:
      text(raw.complaint, text(raw.patient_complaint)) ||
      extractFromNote(
        note,
        /Complaint \((?:patient['’]s|their) words\): "([^"]*)"/i,
      ),
    patient_summary:
      text(raw.patient_summary, text(raw.summary)) ||
      extractFromNote(note, /^(?:Tabiyat summary|Summary): (.+)$/im),
    doctor_note: note,
    consent_ts:
      typeof raw.consent_ts === "string" ? raw.consent_ts : null,
    created_at: text(raw.created_at, new Date().toISOString()),
    is_demo: Boolean(raw.is_demo),
  };
}

function sortBookings(bookings: ClinicBooking[]): ClinicBooking[] {
  return [...bookings].sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

export async function triage(input: {
  text: string;
  language_hint?: string;
}): Promise<TriageResponse> {
  return fallback(
    async () =>
      normalizeTriage(
        await coreFetch<unknown>("/v1/triage", {
          method: "POST",
          body: JSON.stringify(input),
        }),
      ),
    () => mockTriageService(input),
  );
}

export async function searchClinics(input: {
  triage_id: string;
  area?: string;
  lat?: number;
  lng?: number;
  radius_km?: number;
  limit?: number;
}): Promise<ClinicsSearchResponse> {
  return fallback(
    async () => {
      const payload = await coreFetch<unknown>("/v1/clinics/search", {
        method: "POST",
        body: JSON.stringify({
          triage_id: input.triage_id,
          area: input.area,
          lat: input.lat,
          lng: input.lng,
          radius_km: input.radius_km ?? 6,
          limit: input.limit ?? 3,
        }),
      });
      const record = asRecord(payload);
      const results = Array.isArray(record?.results) ? record.results : [];
      return { results: results.map(normalizeSearchClinic) };
    },
    () => mockSearchService(input),
  );
}

export async function createBooking(input: {
  triageId: string;
  clinicId: string;
  slot: string;
  channel: "web";
  patientName: string | null;
  phoneHash: string;
  consent: true;
  complaint: string;
  patientSummary: string;
  specialty: Specialty;
  urgency: Urgency;
}): Promise<BookingResponse> {
  return fallback(
    () =>
      coreFetch<BookingResponse>("/v1/bookings", {
        method: "POST",
        body: JSON.stringify({
          triage_id: input.triageId,
          clinic_id: input.clinicId,
          slot: input.slot,
          channel: "web",
          patient_name: input.patientName ?? undefined,
          phone_hash: input.phoneHash,
          consent: true,
        }),
      }),
    async () => {
      const booking = await mockCreateBookingService({
        triageId: input.triageId,
        clinicId: input.clinicId,
        slot: input.slot,
        patientName: input.patientName,
        complaint: input.complaint,
        patientSummary: input.patientSummary,
        specialty: input.specialty,
        urgency: input.urgency,
        consent: input.consent,
      });
      return {
        booking_id: booking.booking_id,
        status: "requested",
        doctor_note: booking.doctor_note,
        confirmation_eta: "usually within 2 hours",
      };
    },
  );
}

export async function listBookings(input: {
  clinicId?: string;
  status?: string;
}): Promise<ClinicBooking[]> {
  return fallback(
    async () => {
      const params = new URLSearchParams();
      if (input.clinicId) params.set("clinic_id", input.clinicId);
      if (input.status) params.set("status", input.status);
      const query = params.toString();
      const payload = await coreFetch<unknown>(
        `/v1/bookings${query ? `?${query}` : ""}`,
      );
      const record = asRecord(payload);
      const rows = Array.isArray(payload)
        ? payload
        : Array.isArray(record?.bookings)
          ? record.bookings
          : Array.isArray(record?.results)
            ? record.results
            : [];
      return sortBookings(
        rows.map((row) => normalizeBooking(row, input.clinicId ?? "")),
      );
    },
    () => mockListBookingsService(input.clinicId),
  );
}

export async function patchBooking(input: {
  id: string;
  status: "confirmed" | "declined" | "rescheduled";
  slot?: string;
}): Promise<{ booking_id: string; status: BookingStatus; slot?: string }> {
  return fallback(
    async () => {
      const payload = await coreFetch<unknown>(
        `/v1/bookings/${encodeURIComponent(input.id)}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            status: input.status,
            ...(input.slot ? { slot: input.slot } : {}),
          }),
        },
      );
      const raw = asRecord(payload) ?? {};
      return {
        booking_id: text(raw.booking_id, input.id),
        status: asStatus(raw.status),
        slot: typeof raw.slot === "string" ? raw.slot : input.slot,
      };
    },
    async () => {
      const booking = await mockPatchBookingService(input.id, {
        status: input.status,
        slot: input.slot,
      });
      return {
        booking_id: booking.booking_id,
        status: booking.status,
        slot: booking.slot,
      };
    },
  );
}

export async function getClinicProfile(
  idOrSlug: string,
): Promise<ClinicProfile | null> {
  if (isMockMode()) {
    return mockGetClinicService(idOrSlug);
  }

  try {
    const payload = await coreFetch<unknown>(
      `/v1/clinics/${encodeURIComponent(idOrSlug)}`,
    );
    return normalizeProfile(payload, idOrSlug);
  } catch (error) {
    if (error instanceof CoreApiError && error.status === 404) return null;
    if (error instanceof CoreApiError) throw error;
    if (FALLBACK_ON_ERROR) {
      const demo = await mockGetClinicService(idOrSlug);
      return demo;
    }
    throw new CoreApiError(
      "The clinic service is unavailable. Please try again.",
      "CORE_UNREACHABLE",
      503,
    );
  }
}

export function getDemoClinic(idOrSlug: string): ClinicProfile | undefined {
  return getMockClinic(idOrSlug);
}

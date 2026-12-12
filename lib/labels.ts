import type {
  BookingChannel,
  BookingStatus,
  ConditionTag,
  Specialty,
  Urgency,
} from "@/lib/types";

export const TABIYAT_NUMBER =
  process.env.NEXT_PUBLIC_TABIYAT_NUMBER?.trim() || "+91 90000 00000";

export const IS_PUBLIC_MOCK = process.env.NEXT_PUBLIC_MOCK === "1";

export const DISCLAIMER =
  "Tabiyat helps you find care. It is not medical advice.";

export const SPECIALTY_LABELS: Record<Specialty, string> = {
  general_physician: "General physician",
  gastroenterologist: "Gastroenterologist",
  dermatologist: "Dermatologist",
  ent_specialist: "ENT specialist",
  ophthalmologist: "Ophthalmologist",
  orthopaedic: "Orthopaedic surgeon",
  neurologist: "Neurologist",
  cardiologist: "Cardiologist",
  pulmonologist: "Pulmonologist",
  endocrinologist: "Endocrinologist",
  urologist: "Urologist",
  gynaecologist: "Gynaecologist",
  paediatrician: "Paediatrician",
  psychiatrist: "Psychiatrist",
  dentist: "Dentist",
  nephrologist: "Nephrologist",
  rheumatologist: "Rheumatologist",
  general_surgeon: "General surgeon",
  physiotherapist: "Physiotherapist",
  emergency_department: "Emergency department",
};

export const CONDITION_LABELS: Record<ConditionTag, string> = {
  reflux: "Reflux & acidity",
  skin_rash: "Skin rash",
  knee_pain: "Knee pain",
  migraine: "Migraine & headaches",
  thyroid: "Thyroid",
  ear_infection: "Ear infection",
  general: "General visit",
};

export const CHANNEL_LABELS: Record<BookingChannel, string> = {
  imessage: "iMessage",
  web: "Web",
  asi_one: "ASI:One",
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  requested: "Requested",
  confirmed: "Confirmed",
  declined: "Declined",
  rescheduled: "Rescheduled",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  emergency: "Emergency",
  urgent_24h: "Within 24 hours",
  soon_72h: "Within 72 hours",
  routine: "Routine",
};

export const URGENCY_NOTES: Record<Urgency, string> = {
  emergency: "Call 108 or go to the nearest emergency department.",
  urgent_24h: "A clinic should see this within 24 hours.",
  soon_72h: "Aim to see a clinician within 72 hours.",
  routine: "Book at a time that works for you.",
};

export const AREAS = [
  "Marathahalli",
  "Indiranagar",
  "Koramangala",
  "HSR Layout",
  "Whitefield",
  "Jayanagar",
  "BTM Layout",
  "Hebbal",
  "Electronic City",
  "Rajajinagar",
] as const;

export const AREA_CENTROIDS: Record<string, { lat: number; lng: number }> = {
  Marathahalli: { lat: 12.9569, lng: 77.7011 },
  Indiranagar: { lat: 12.9719, lng: 77.6412 },
  Koramangala: { lat: 12.9352, lng: 77.6245 },
  "HSR Layout": { lat: 12.9121, lng: 77.6446 },
  Whitefield: { lat: 12.9698, lng: 77.75 },
  Jayanagar: { lat: 12.925, lng: 77.5938 },
  "BTM Layout": { lat: 12.9166, lng: 77.6101 },
  Hebbal: { lat: 13.0358, lng: 77.597 },
  "Electronic City": { lat: 12.8452, lng: 77.6602 },
  Rajajinagar: { lat: 12.9916, lng: 77.552 },
};

export const BENGALURU_CENTER = { lat: 12.9569, lng: 77.7011 };

export function specialtyLabel(value: string): string {
  return SPECIALTY_LABELS[value as Specialty] ?? "Specialist";
}

export function conditionLabel(value: string): string {
  return CONDITION_LABELS[value as ConditionTag] ?? "General visit";
}

export function channelLabel(value: string): string {
  return CHANNEL_LABELS[value as BookingChannel] ?? "Web";
}

export function statusLabel(value: string): string {
  return STATUS_LABELS[value as BookingStatus] ?? "Requested";
}

export function urgencyLabel(value: string): string {
  return URGENCY_LABELS[value as Urgency] ?? "Routine";
}

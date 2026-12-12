export const SPECIALTIES = [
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
] as const;

export type Specialty = (typeof SPECIALTIES)[number];

export type Urgency = "emergency" | "urgent_24h" | "soon_72h" | "routine";

export type TriageResponse = {
  triage_id: string;
  language_detected: string;
  normalized_complaint: string;
  specialty: Specialty;
  specialty_confidence: number;
  alternates: Array<{ specialty: Specialty; confidence: number }>;
  urgency: Urgency;
  red_flags: string[];
  follow_up_questions: string[];
  patient_summary: string;
  disclaimer: string;
};

export type ScoreBreakdown = {
  specialty_fit: number;
  review_relevance: number;
  review_quality: number;
  distance: number;
  availability: number;
};

export type ReviewEvidence = {
  matched_reviews: number;
  summary_bullets: string[];
  sources: string[];
};

export type SearchClinic = {
  clinic_id: string;
  name: string;
  doctor: {
    name: string;
    specialty: Specialty;
    qualifications: string;
    years: number;
    languages?: string[];
  };
  address: string;
  area: string;
  distance_km: number;
  fees_inr: number;
  next_slot: string | null;
  score: number;
  score_breakdown: ScoreBreakdown;
  review_evidence: ReviewEvidence;
  slug?: string;
  is_demo?: boolean;
};

export type ClinicsSearchResponse = {
  results: SearchClinic[];
};

export type BookingStatus =
  | "requested"
  | "confirmed"
  | "declined"
  | "rescheduled";

export type BookingChannel = "imessage" | "web" | "asi_one";

export type BookingResponse = {
  booking_id: string;
  status: "requested";
  doctor_note: string;
  confirmation_eta: string;
};

export type ClinicBooking = {
  booking_id: string;
  clinic_id: string;
  status: BookingStatus;
  channel: BookingChannel;
  slot: string;
  patient_name: string | null;
  complaint: string;
  patient_summary: string;
  doctor_note: string;
  consent_ts: string | null;
  created_at: string;
  is_demo: boolean;
};

export type ConditionTag =
  | "reflux"
  | "skin_rash"
  | "knee_pain"
  | "migraine"
  | "thyroid"
  | "ear_infection"
  | "general";

export type ReviewSource =
  | "patient_submitted"
  | "clinic_onboarded"
  | "partner_feed";

export type ClinicReview = {
  id: string;
  condition_tag: ConditionTag;
  rating: number;
  wait_time_rating: number;
  clarity_rating: number;
  text: string;
  patient_label: string;
  created_at: string;
  verified: boolean;
  source: ReviewSource;
};

export type ClinicHour = {
  day: number; // 0 = Sunday
  label: string;
  open: string | null;
  close: string | null;
  ranges?: Array<[string, string]>;
};

export type ClinicProfile = {
  clinic_id: string;
  slug: string;
  name: string;
  doctor: {
    name: string;
    specialty: Specialty;
    qualifications: string;
    years: number;
    languages: string[];
  };
  address: string;
  area: string;
  pincode: string;
  lat: number;
  lng: number;
  phone: string;
  fees_inr: number;
  hours: ClinicHour[];
  reviews: ClinicReview[];
  is_demo: boolean;
};

export type ApiError = {
  code: string;
  message: string;
};

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };

export type ConsoleClinic = {
  clinic_id: string;
  slug: string;
  name: string;
  doctor_name: string;
  area: string;
  phone: string;
  fees_inr: number;
  is_demo: boolean;
};

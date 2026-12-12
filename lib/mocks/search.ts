// FIXTURE ONLY. This file simulates core search results (including the ranking
// breakdown in the contract) for demo mode. Production ranking is owned by the
// core service and is never implemented in this client.
import { AREA_CENTROIDS, BENGALURU_CENTER } from "@/lib/labels";
import { CLINIC_PROFILES, MOCK_GLOBAL_MEAN } from "@/lib/mocks/data";
import { specialtyFromTriageId } from "@/lib/mocks/triage";
import type {
  ClinicProfile,
  ClinicReview,
  ConditionTag,
  SearchClinic,
  Specialty,
} from "@/lib/types";

const CONDITION_FOR_SPECIALTY: Record<Specialty, ConditionTag> = {
  general_physician: "general",
  gastroenterologist: "reflux",
  dermatologist: "skin_rash",
  ent_specialist: "ear_infection",
  ophthalmologist: "general",
  orthopaedic: "knee_pain",
  neurologist: "migraine",
  cardiologist: "general",
  pulmonologist: "general",
  endocrinologist: "thyroid",
  urologist: "general",
  gynaecologist: "general",
  paediatrician: "general",
  psychiatrist: "general",
  dentist: "general",
  nephrologist: "general",
  rheumatologist: "general",
  general_surgeon: "general",
  physiotherapist: "general",
  emergency_department: "general",
};

const SUMMARY_BULLETS: Record<string, string[]> = {
  cl_sunrise: [
    "She explains things clearly and runs close to time.",
    "Evening slots are useful after work.",
  ],
  cl_lakeside: [
    "The doctor listens without rushing and explains the next step.",
    "Walk-ins are usually handled quickly before 11am.",
  ],
  cl_bloom: [
    "She explains triggers and gives a short, affordable plan.",
    "Patients mention that nothing extra was prescribed.",
  ],
  cl_axis: [
    "He explains the exercise plan with a printout.",
    "Several patients mention surgery was not pushed.",
  ],
  cl_quiet: [
    "She gives unhurried first consultations.",
    "Side effects and sleep are discussed carefully.",
  ],
  cl_cleartone: [
    "The ear cleaning is explained before it is done.",
    "The clinic is easy to reach from BTM.",
  ],
  cl_northline: [
    "She reviews sugar and thyroid logs line by line.",
    "Patients mention a clear diet and daily routine plan.",
  ],
  cl_aster: [
    "The rash trigger and a short treatment plan are explained.",
    "This is a new clinic with a small review set.",
  ],
};

type SlotConfig = { days: number; hour: number; minute: number } | null;

const SLOT_CONFIG: Record<string, SlotConfig> = {
  cl_sunrise: { days: 0, hour: 18, minute: 30 },
  cl_lakeside: { days: 0, hour: 19, minute: 15 },
  cl_bloom: { days: 1, hour: 10, minute: 30 },
  cl_axis: { days: 0, hour: 20, minute: 0 },
  cl_quiet: { days: 1, hour: 16, minute: 0 },
  cl_cleartone: { days: 0, hour: 17, minute: 45 },
  cl_northline: null,
  cl_aster: { days: 1, hour: 9, minute: 30 },
};

function istParts(date: Date) {
  const shifted = new Date(date.getTime() + 330 * 60 * 1000);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
  };
}

function slotAt(days: number, hour: number, minute: number): Date {
  const parts = istParts(new Date());
  return new Date(
    Date.UTC(parts.year, parts.month, parts.day + days, hour, minute) -
      330 * 60 * 1000,
  );
}

export function nextSlotForClinic(clinicId: string): string | null {
  const config = SLOT_CONFIG[clinicId];
  if (!config) return null;
  let candidate = slotAt(config.days, config.hour, config.minute);
  if (config.days === 0 && candidate.getTime() <= Date.now() + 30 * 60 * 1000) {
    candidate = slotAt(1, config.hour, config.minute);
  }
  return candidate.toISOString();
}

export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function bayesianQuality(reviews: ClinicReview[]): number {
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  const average = (8 * MOCK_GLOBAL_MEAN + sum) / (8 + reviews.length);
  return Math.min(1, Math.max(0, average / 5));
}

function hoursUntil(iso: string | null): number | null {
  if (!iso) return null;
  const diff = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(diff)) return null;
  return diff / (60 * 60 * 1000);
}

function matchedReviewsFor(
  clinic: ClinicProfile,
  targetSpecialty: Specialty,
  condition: ConditionTag,
): ClinicReview[] {
  const exact = clinic.doctor.specialty === targetSpecialty;
  const gpFallback = clinic.doctor.specialty === "general_physician";
  return clinic.reviews.filter((review) => {
    if (review.condition_tag === condition) return true;
    if (!exact && gpFallback && review.condition_tag === "general") return true;
    return false;
  });
}

function relevanceFor(
  clinic: ClinicProfile,
  targetSpecialty: Specialty,
  matched: number,
): number {
  const exact = clinic.doctor.specialty === targetSpecialty;
  const gpFallback =
    clinic.doctor.specialty === "general_physician" &&
    targetSpecialty !== "general_physician";

  let relevance: number;
  if (exact) {
    relevance = Math.min(1, 0.55 + 0.045 * matched);
  } else if (gpFallback) {
    relevance = Math.min(0.9, 0.25 + 0.08 * matched);
  } else {
    relevance = Math.min(0.35, 0.05 + 0.2 * (matched / 8));
  }

  if (matched < 3) relevance *= 0.6;
  return relevance;
}

export function searchMockClinics(input: {
  triage_id: string;
  area?: string;
  lat?: number;
  lng?: number;
  radius_km?: number;
  limit?: number;
}): { results: SearchClinic[] } {
  const targetSpecialty =
    specialtyFromTriageId(input.triage_id) ?? "general_physician";

  if (targetSpecialty === "emergency_department") {
    return { results: [] };
  }

  const radius = input.radius_km ?? 6;
  const limit = input.limit ?? 3;
  const condition = CONDITION_FOR_SPECIALTY[targetSpecialty];

  let origin = BENGALURU_CENTER;
  if (
    typeof input.lat === "number" &&
    typeof input.lng === "number" &&
    Number.isFinite(input.lat) &&
    Number.isFinite(input.lng)
  ) {
    origin = { lat: input.lat, lng: input.lng };
  } else if (input.area && AREA_CENTROIDS[input.area]) {
    origin = AREA_CENTROIDS[input.area];
  }

  const results: SearchClinic[] = [];

  for (const clinic of CLINIC_PROFILES) {
    const distance = haversineKm(origin, clinic);
    if (distance > radius) continue;

    const matchedReviews = matchedReviewsFor(clinic, targetSpecialty, condition);
    const matched = matchedReviews.length;
    const exact = clinic.doctor.specialty === targetSpecialty;
    const gpFallback =
      clinic.doctor.specialty === "general_physician" &&
      targetSpecialty !== "general_physician";

    if (!exact && !gpFallback && matched === 0) continue;

    const specialtyFit = exact ? 1 : gpFallback ? 0.6 : 0;
    const reviewRelevance = relevanceFor(clinic, targetSpecialty, matched);
    const reviewQuality = bayesianQuality(clinic.reviews);
    const distanceScore = Math.exp(-distance / 4);
    const nextSlot = nextSlotForClinic(clinic.clinic_id);
    const hours = hoursUntil(nextSlot);
    const availability =
      hours === null ? 0 : hours <= 48 ? 1 : hours <= 168 ? 0.5 : 0;

    const score =
      0.35 * specialtyFit +
      0.25 * reviewRelevance +
      0.2 * reviewQuality +
      0.12 * distanceScore +
      0.08 * availability;

    if (score < 0.35) continue;

    const sources = Array.from(
      new Set(matchedReviews.map((review) => review.source)),
    );

    results.push({
      clinic_id: clinic.clinic_id,
      name: clinic.name,
      doctor: {
        name: clinic.doctor.name,
        specialty: clinic.doctor.specialty,
        qualifications: clinic.doctor.qualifications,
        years: clinic.doctor.years,
        languages: clinic.doctor.languages,
      },
      address: clinic.address,
      area: clinic.area,
      distance_km: Math.max(0.2, Math.round(distance * 10) / 10),
      fees_inr: clinic.fees_inr,
      next_slot: nextSlot,
      score: Math.round(score * 1000) / 1000,
      score_breakdown: {
        specialty_fit: specialtyFit,
        review_relevance: Math.round(reviewRelevance * 1000) / 1000,
        review_quality: Math.round(reviewQuality * 1000) / 1000,
        distance: Math.round(distanceScore * 1000) / 1000,
        availability,
      },
      review_evidence: {
        matched_reviews: matched,
        summary_bullets: SUMMARY_BULLETS[clinic.clinic_id] ?? [],
        sources,
      },
      slug: clinic.slug,
      is_demo: true,
    });
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.distance_km - b.distance_km;
  });

  return { results: results.slice(0, limit) };
}

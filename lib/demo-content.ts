import { nextSlotForClinic } from "@/lib/mocks/search";
import type { SearchClinic } from "@/lib/types";

export function getDemoLandingClinic(): SearchClinic {
  return {
    clinic_id: "cl_sunrise",
    name: "Sunrise Gastro & General",
    doctor: {
      name: "Dr. Meera Rao",
      specialty: "gastroenterologist",
      qualifications: "MBBS, MD (Gastroenterology)",
      years: 12,
      languages: ["English", "हिंदी", "ಕನ್ನಡ"],
    },
    address: "102, 5th Cross, Marathahalli Bridge, Bengaluru 560037",
    area: "Marathahalli",
    distance_km: 2.4,
    fees_inr: 500,
    next_slot: nextSlotForClinic("cl_sunrise"),
    score: 0.9,
    score_breakdown: {
      specialty_fit: 1,
      review_relevance: 0.98,
      review_quality: 0.92,
      distance: 0.55,
      availability: 1,
    },
    review_evidence: {
      matched_reviews: 11,
      summary_bullets: [
        "She explains things clearly and runs close to time.",
      ],
      sources: ["patient_submitted", "clinic_onboarded"],
    },
    slug: "sunrise-gastro-general",
    is_demo: true,
  };
}

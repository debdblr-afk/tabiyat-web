import type {
  ClinicHour,
  ClinicProfile,
  ClinicReview,
  ConditionTag,
  ReviewSource,
} from "@/lib/types";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function day(
  dayIndex: number,
  open: string | null,
  close: string | null,
): ClinicHour {
  return { day: dayIndex, label: DAY_NAMES[dayIndex], open, close };
}

function weeklyHours(options: {
  open: string;
  close: string;
  sunday?: [string, string] | null;
  closedDay?: number;
}): ClinicHour[] {
  return DAY_NAMES.map((_, index) => {
    if (index === options.closedDay) return day(index, null, null);
    if (index === 0) {
      const sunday = options.sunday;
      if (!sunday) return day(index, null, null);
      return day(index, sunday[0], sunday[1]);
    }
    return day(index, options.open, options.close);
  });
}

let reviewSequence = 0;

function review(
  condition_tag: ConditionTag,
  rating: number,
  wait_time_rating: number,
  clarity_rating: number,
  text: string,
  monthsAgo: number,
  patient_label: string,
  source: ReviewSource = "patient_submitted",
): ClinicReview {
  reviewSequence += 1;
  return {
    id: `rv_mock_${String(reviewSequence).padStart(3, "0")}`,
    condition_tag,
    rating,
    wait_time_rating,
    clarity_rating,
    text,
    patient_label,
    created_at: new Date(
      Date.now() - monthsAgo * 30 * 24 * 60 * 60 * 1000,
    ).toISOString(),
    verified: source !== "partner_feed",
    source,
  };
}

const sunriseReviews: ClinicReview[] = [
  review("reflux", 5, 5, 5, "Booked a 6:30pm slot after work. Dr. Rao explained the reflux trigger and what to change first. No long wait.", 1, "R. Sharma"),
  review("reflux", 5, 4, 5, "Burning after dinner for a week. She asked about late meals and coffee, and wrote the plan down.", 2, "A. Kumar"),
  review("reflux", 4, 4, 4, "Clear explanation, though the clinic was busy. The evening slot was the reason I chose it.", 2, "S. Iyer"),
  review("reflux", 5, 5, 5, "Very thorough with my father's acidity. She did not push an endoscopy on day one.", 3, "M. Fernandes"),
  review("reflux", 5, 4, 5, "The front desk sent a reminder and the doctor saw me close to the time.", 3, "P. Reddy"),
  review("reflux", 4, 3, 5, "Good consult. Parking on the side road is tight in the evening.", 4, "N. Bhat"),
  review("reflux", 5, 5, 5, "I had the same burning for months. The plan she gave was simple and worked.", 4, "K. Menon"),
  review("reflux", 5, 4, 5, "She explained the difference between reflux and an ulcer without scaring me.", 5, "T. Joseph"),
  review("reflux", 4, 4, 4, "Second opinion visit. She reviewed my old reports properly.", 6, "V. Rao", "clinic_onboarded"),
  review("reflux", 5, 5, 5, "Short wait, clear advice, and a follow-up call from the clinic.", 7, "D. Prasad"),
  review("reflux", 3, 3, 4, "The doctor was good but I waited 40 minutes past my slot.", 8, "H. Sheikh"),
  review("general", 5, 4, 5, "Family check-up. The clinic is calm and the staff are patient.", 9, "L. Dsouza"),
];

const lakesideReviews: ClinicReview[] = [
  review("general", 5, 5, 5, "Dr. Nair listens without rushing. He wrote down what to watch for.", 1, "S. Gowda"),
  review("general", 4, 4, 5, "Good first visit for a fever. The clinic is small but organised.", 3, "M. Ali"),
  review("reflux", 5, 4, 5, "He adjusted my acidity tablets and explained when to come back.", 2, "P. Nair"),
  review("reflux", 4, 4, 4, "Helpful for a second opinion. Wait was about 20 minutes.", 5, "R. Das"),
  review("reflux", 5, 5, 5, "Late evening hours make this clinic easy after work.", 6, "J. Mathew"),
  review("migraine", 4, 4, 4, "He asked about screen time and sleep before changing anything.", 4, "N. Kulkarni"),
  review("migraine", 5, 5, 5, "First doctor who asked me to keep a headache diary.", 7, "A. Sen"),
  review("ear_infection", 5, 4, 5, "Saw my son's ear infection the same evening. Calm with kids.", 2, "F. Khan"),
  review("ear_infection", 4, 5, 5, "Cleared ear wax and explained the drops clearly.", 9, "G. Pillai", "clinic_onboarded"),
];

const bloomReviews: ClinicReview[] = [
  review("skin_rash", 5, 5, 5, "Dr. Iyer explained the trigger and gave a short, affordable plan.", 1, "A. Jain"),
  review("skin_rash", 5, 4, 5, "My rash settled in five days. She did not over-prescribe.", 2, "K. Rao"),
  review("skin_rash", 4, 4, 4, "Helpful and direct. The clinic is clean and quiet.", 2, "S. Patil"),
  review("skin_rash", 5, 5, 5, "She asked about soaps and detergents before prescribing anything.", 3, "M. Thomas"),
  review("skin_rash", 5, 4, 5, "Follow-up was quick and she remembered my case.", 4, "R. Bhatia"),
  review("skin_rash", 4, 3, 4, "Good advice, but the 10:30 slot ran late.", 5, "D. Kamath"),
  review("skin_rash", 5, 5, 5, "Very clear about what not to put on the rash.", 6, "P. Shetty"),
  review("skin_rash", 4, 4, 5, "The consultation felt unhurried.", 7, "N. Verma"),
  review("skin_rash", 5, 4, 5, "My acne plan was explained step by step.", 8, "I. Dutta", "clinic_onboarded"),
  review("skin_rash", 3, 3, 4, "The doctor was helpful; reception was hard to reach on phone.", 9, "V. Singh"),
];

const axisReviews: ClinicReview[] = [
  review("knee_pain", 5, 4, 5, "Dr. Shetty explained the knee exercise plan with a printout.", 1, "H. Rao"),
  review("knee_pain", 5, 5, 5, "He did not push surgery for my meniscus tear. Gave a conservative plan first.", 2, "A. Ghosh"),
  review("knee_pain", 4, 4, 4, "Good diagnosis. The clinic is busy in the evening.", 2, "S. Naik"),
  review("knee_pain", 5, 5, 5, "My mother's knee pain improved with the physio referral.", 3, "M. Kurian"),
  review("knee_pain", 5, 4, 5, "He checked my gait and shoes before advising anything.", 3, "R. Shetty"),
  review("knee_pain", 4, 4, 5, "Clear about recovery time and what to avoid.", 4, "P. Hegde"),
  review("knee_pain", 5, 5, 4, "Second opinion saved me an unnecessary procedure.", 5, "K. Bhat"),
  review("knee_pain", 4, 3, 4, "Waited 30 minutes, but the consult was thorough.", 6, "N. Menon"),
  review("knee_pain", 5, 4, 5, "The front desk arranged an X-ray without a runaround.", 7, "T. Varghese"),
  review("knee_pain", 5, 5, 5, "He explained the scan images himself.", 8, "D. Shenoy"),
  review("knee_pain", 4, 4, 4, "Good for a sports injury. Bring old reports.", 9, "A. Prabhu"),
  review("knee_pain", 5, 4, 5, "Practical advice for climbing stairs with knee pain.", 10, "S. Kamat", "clinic_onboarded"),
  review("general", 5, 5, 5, "Annual check-up. Straightforward and not pushy.", 4, "L. Noronha"),
  review("general", 4, 4, 4, "Referred me to the right specialist instead of treating everything.", 11, "B. Fernandes"),
];

const quietReviews: ClinicReview[] = [
  review("general", 5, 5, 5, "Dr. Bose gives unhurried first consultations. I did not feel rushed.", 1, "A. M."),
  review("general", 5, 5, 4, "She explained how the medication works and what to expect.", 2, "R. K."),
  review("general", 4, 4, 5, "First session was mostly listening, which is what I needed.", 3, "S. P."),
  review("general", 5, 5, 5, "The clinic sends a quiet reminder before follow-ups.", 4, "M. T."),
  review("general", 5, 4, 5, "Very careful about side effects and sleep.", 5, "N. D."),
  review("general", 4, 4, 4, "Good care. The waiting room is small, so arrive close to your slot.", 7, "K. V."),
  review("general", 5, 5, 5, "Follow-up was as useful as the first visit.", 8, "P. R.", "clinic_onboarded"),
];

const clearToneReviews: ClinicReview[] = [
  review("ear_infection", 5, 5, 5, "Dr. Menon explained the ear cleaning before doing it.", 1, "S. Bhat"),
  review("ear_infection", 4, 4, 5, "My son's ear infection was treated without antibiotics for too long.", 2, "A. Dsouza"),
  review("ear_infection", 5, 4, 5, "Hearing test was quick and clearly explained.", 2, "R. Iyer"),
  review("ear_infection", 5, 5, 5, "Easy to reach from BTM. The 5:45pm slot was on time.", 3, "N. Gowda"),
  review("ear_infection", 4, 4, 4, "Good consult, small waiting area.", 5, "M. Reddy"),
  review("ear_infection", 5, 5, 5, "He showed me the wax removal on screen.", 6, "P. Rao", "clinic_onboarded"),
  review("general", 4, 4, 5, "Sinus trouble for weeks. He explained the difference from allergy.", 4, "V. S."),
  review("general", 5, 4, 5, "Referred me to an allergist when it was out of his area.", 8, "L. C."),
];

const northlineReviews: ClinicReview[] = [
  review("thyroid", 5, 5, 5, "Dr. Gupta reviews my sugar log line by line.", 1, "R. Bhat"),
  review("thyroid", 5, 4, 4, "She adjusted my thyroid dose after looking at two reports together.", 2, "S. Rao"),
  review("thyroid", 4, 4, 5, "Clear about diet and daily routine. Not a rushed visit.", 3, "A. Hegde"),
  review("thyroid", 5, 5, 5, "First time someone explained what the TSH number means.", 4, "M. Shetty"),
  review("thyroid", 5, 4, 5, "Good follow-up plan and a reminder from the clinic.", 5, "K. Nair", "clinic_onboarded"),
  review("thyroid", 4, 4, 4, "Helpful, though the clinic does not take online slots today.", 6, "P. Menon"),
  review("thyroid", 5, 5, 5, "My mother's diabetes review was thorough.", 7, "N. Kamath"),
  review("general", 4, 4, 4, "Walk-in for a fever. Straightforward advice.", 8, "T. S."),
  review("general", 3, 3, 4, "Good doctor; the phone is hard to reach in the afternoon.", 9, "V. R."),
];

const asterReviews: ClinicReview[] = [
  review("skin_rash", 5, 5, 4, "Dr. Deshpande explained the rash trigger and a short treatment plan.", 2, "A. M."),
  review("skin_rash", 4, 4, 5, "New clinic, quiet and easy to book. She did not over-prescribe.", 4, "S. N."),
];

export const MOCK_REVIEWS_TOTAL =
  sunriseReviews.length +
  lakesideReviews.length +
  bloomReviews.length +
  axisReviews.length +
  quietReviews.length +
  clearToneReviews.length +
  northlineReviews.length +
  asterReviews.length;

export const MOCK_GLOBAL_MEAN =
  [
    ...sunriseReviews,
    ...lakesideReviews,
    ...bloomReviews,
    ...axisReviews,
    ...quietReviews,
    ...clearToneReviews,
    ...northlineReviews,
    ...asterReviews,
  ].reduce((sum, item) => sum + item.rating, 0) / MOCK_REVIEWS_TOTAL;

export const CLINIC_PROFILES: ClinicProfile[] = [
  {
    clinic_id: "cl_sunrise",
    slug: "sunrise-gastro-general",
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
    pincode: "560037",
    lat: 12.941,
    lng: 77.715,
    phone: "+91 80 4567 1201",
    fees_inr: 500,
    hours: weeklyHours({ open: "09:00", close: "20:30", sunday: ["10:00", "14:00"] }),
    reviews: sunriseReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_lakeside",
    slug: "lakeside-family-clinic",
    name: "Lakeside Family Clinic",
    doctor: {
      name: "Dr. Arjun Nair",
      specialty: "general_physician",
      qualifications: "MBBS",
      years: 8,
      languages: ["English", "हिंदी", "ಕನ್ನಡ", "தமிழ்"],
    },
    address: "7, 12th Main, Indiranagar 2nd Stage, Bengaluru 560038",
    area: "Indiranagar",
    pincode: "560038",
    lat: 12.96,
    lng: 77.66,
    phone: "+91 80 4567 1202",
    fees_inr: 400,
    hours: weeklyHours({ open: "08:30", close: "21:00", sunday: ["09:00", "13:00"] }),
    reviews: lakesideReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_bloom",
    slug: "bloom-skin-hair",
    name: "Bloom Skin & Hair",
    doctor: {
      name: "Dr. Kavya Iyer",
      specialty: "dermatologist",
      qualifications: "MBBS, MD (Dermatology)",
      years: 9,
      languages: ["English", "हिंदी", "ಕನ್ನಡ"],
    },
    address: "18, 80 Feet Road, Koramangala 4th Block, Bengaluru 560034",
    area: "Koramangala",
    pincode: "560034",
    lat: 12.945,
    lng: 77.67,
    phone: "+91 80 4567 1203",
    fees_inr: 650,
    hours: weeklyHours({ open: "10:00", close: "19:00", sunday: ["10:00", "14:00"], closedDay: 1 }),
    reviews: bloomReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_axis",
    slug: "axis-orthopaedics",
    name: "Axis Orthopaedics & Sports",
    doctor: {
      name: "Dr. Rohan Shetty",
      specialty: "orthopaedic",
      qualifications: "MBBS, MS (Orthopaedics)",
      years: 15,
      languages: ["English", "हिंदी", "ಕನ್ನಡ", "Tulu"],
    },
    address: "44, 27th Main, HSR Layout Sector 2, Bengaluru 560102",
    area: "HSR Layout",
    pincode: "560102",
    lat: 12.9121,
    lng: 77.6446,
    phone: "+91 80 4567 1204",
    fees_inr: 700,
    hours: weeklyHours({ open: "09:00", close: "20:00", sunday: null }),
    reviews: axisReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_quiet",
    slug: "quiet-mind-clinic",
    name: "Quiet Mind Clinic",
    doctor: {
      name: "Dr. Nandini Bose",
      specialty: "psychiatrist",
      qualifications: "MBBS, MD (Psychiatry)",
      years: 11,
      languages: ["English", "हिंदी", "বাংলা"],
    },
    address: "9, 30th Cross, HSR Layout Sector 3, Bengaluru 560102",
    area: "HSR Layout",
    pincode: "560102",
    lat: 12.92,
    lng: 77.665,
    phone: "+91 80 4567 1205",
    fees_inr: 900,
    hours: weeklyHours({ open: "11:00", close: "19:00", sunday: null, closedDay: 0 }),
    reviews: quietReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_cleartone",
    slug: "cleartone-ent",
    name: "ClearTone ENT",
    doctor: {
      name: "Dr. Vivek Menon",
      specialty: "ent_specialist",
      qualifications: "MBBS, MS (ENT)",
      years: 10,
      languages: ["English", "हिंदी", "ಕನ್ನಡ"],
    },
    address: "31, 16th Main, BTM Layout 2nd Stage, Bengaluru 560076",
    area: "BTM Layout",
    pincode: "560076",
    lat: 12.9166,
    lng: 77.6101,
    phone: "+91 80 4567 1206",
    fees_inr: 550,
    hours: weeklyHours({ open: "09:30", close: "19:30", sunday: ["10:00", "13:00"] }),
    reviews: clearToneReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_northline",
    slug: "northline-family-diabetes",
    name: "Northline Family & Diabetes",
    doctor: {
      name: "Dr. Shalini Gupta",
      specialty: "general_physician",
      qualifications: "MBBS, PG Diploma (Diabetes)",
      years: 14,
      languages: ["English", "हिंदी", "ಕನ್ನಡ"],
    },
    address: "6, Kalamandir Road, Marathahalli, Bengaluru 560037",
    area: "Marathahalli",
    pincode: "560037",
    lat: 12.935,
    lng: 77.665,
    phone: "+91 80 4567 1207",
    fees_inr: 800,
    hours: weeklyHours({ open: "08:00", close: "17:00", sunday: null }),
    reviews: northlineReviews,
    is_demo: true,
  },
  {
    clinic_id: "cl_aster",
    slug: "aster-skin-studio",
    name: "Aster Skin Studio",
    doctor: {
      name: "Dr. Priya Deshpande",
      specialty: "dermatologist",
      qualifications: "MBBS, DDVL",
      years: 7,
      languages: ["English", "हिंदी", "मराठी"],
    },
    address: "12, Whitefield Main Road, Bengaluru 560066",
    area: "Whitefield",
    pincode: "560066",
    lat: 12.98,
    lng: 77.74,
    phone: "+91 80 4567 1208",
    fees_inr: 450,
    hours: weeklyHours({ open: "10:00", close: "18:00", sunday: ["10:00", "14:00"] }),
    reviews: asterReviews,
    is_demo: true,
  },
];

export function getMockClinic(idOrSlug: string): ClinicProfile | undefined {
  // The real core seed calls Sunrise cl_001. Keep the fixture id but let the
  // seeded console session resolve it in mock mode too.
  const alias = idOrSlug === "cl_001" ? "cl_sunrise" : idOrSlug;
  return CLINIC_PROFILES.find(
    (clinic) => clinic.clinic_id === alias || clinic.slug === idOrSlug,
  );
}

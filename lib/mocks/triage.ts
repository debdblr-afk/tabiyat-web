// FIXTURE ONLY. This file simulates a core triage response so the UI can be built
// and demoed before the core service is live. Production routing is the core service.
// It is never called when NEXT_PUBLIC_MOCK is off and the core is configured.
import type { Specialty, TriageResponse, Urgency } from "@/lib/types";

export const SPECIALTY_CODES: Record<string, Specialty> = {
  gp: "general_physician",
  gastro: "gastroenterologist",
  derm: "dermatologist",
  ent: "ent_specialist",
  ortho: "orthopaedic",
  neuro: "neurologist",
  cardio: "cardiologist",
  pulmo: "pulmonologist",
  endo: "endocrinologist",
  urology: "urologist",
  gyn: "gynaecologist",
  paed: "paediatrician",
  psych: "psychiatrist",
  dentist: "dentist",
  nephro: "nephrologist",
  rheum: "rheumatologist",
  surgeon: "general_surgeon",
  physio: "physiotherapist",
  eye: "ophthalmologist",
  emergency: "emergency_department",
};

export const SPECIALTY_CODES_BY_SPECIALTY = Object.fromEntries(
  Object.entries(SPECIALTY_CODES).map(([code, specialty]) => [specialty, code]),
) as Record<Specialty, string>;

const RED_FLAGS: Array<{ label: string; pattern: RegExp }> = [
  {
    label: "chest pain or pressure",
    pattern:
      /chest pain|pain in (?:the )?chest|chest tightness|pressure in (?:the )?chest|heart attack|seene? me+ dard/i,
  },
  {
    label: "breathless at rest",
    pattern:
      /can(?:'|no)?t breathe|short(?:ness)? of breath|breathless|gasping|saans (?:nahi|nhi|nahin)/i,
  },
  {
    label: "uncontrolled bleeding",
    pattern:
      /(?:heavy|uncontrolled|severe) bleeding|bleeding (?:a lot|heavily)|khoon (?:beh|nikal)/i,
  },
  {
    label: "face droop, arm weakness or slurred speech",
    pattern:
      /face droop|drooping face|slurred speech|arm weakness|one side weak|stroke|paralysis|lakwa/i,
  },
  {
    label: "seizure",
    pattern: /seizure|convulsion|\bfits\b|mirgi/i,
  },
  {
    label: "sudden vision loss",
    pattern: /sudden vision loss|lost (?:my )?vision|can(?:'|no)?t see|achanak nazar/i,
  },
  {
    label: "severe abdominal pain with a rigid abdomen",
    pattern: /rigid abdomen|stomach (?:is )?hard|severe abdominal pain|pet (?:bahut )?kad[ah]?/i,
  },
  {
    label: "high fever with neck stiffness or rash",
    pattern:
      /stiff neck|neck stiffness|meningitis|fever.{0,25}(?:rash|stiff)|rash.{0,25}fever/i,
  },
  {
    label: "suicidal or self-harm intent",
    pattern: /suicid|self[- ]harm|end my life|kill myself|marna chahta|jeena nahi/i,
  },
  {
    label: "pregnancy with bleeding",
    pattern: /pregnan.{0,35}bleed|bleed.{0,35}pregnan|garbh.{0,20}khoon/i,
  },
  {
    label: "infant under 3 months with fever",
    pattern:
      /(?:newborn|infant|baby|3 month).{0,30}(?:fever|temperature)|(?:fever|temperature).{0,30}(?:newborn|infant|baby)/i,
  },
  {
    label: "swelling of the lips, tongue or throat",
    pattern: /throat (?:is )?(?:tight|closing|swelling)|lips? swelling|tongue swelling|anaphyla/i,
  },
  {
    label: "head injury with vomiting or drowsiness",
    pattern:
      /head injury.{0,35}(?:vomit|drowsy|unconscious|sleepy)|hit (?:my|his|her) head.{0,35}(?:vomit|drowsy)/i,
  },
];

function isNegated(text: string, index: number): boolean {
  const before = text.slice(Math.max(0, index - 30), index).toLowerCase();
  return /\b(no|not|without|never|denies|n't)\b[^.;]{0,26}$/i.test(before);
}

export function detectRedFlags(text: string): string[] {
  const found: string[] = [];
  for (const flag of RED_FLAGS) {
    const match = flag.pattern.exec(text);
    if (!match) continue;
    if (isNegated(text, match.index)) continue;
    if (!found.includes(flag.label)) found.push(flag.label);
  }
  return found;
}

function detectLanguage(text: string, hint?: string): string {
  if (hint && hint !== "auto" && hint !== "en") return hint;
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u0C80-\u0CFF]/.test(text)) return "kn";
  if (
    /\b(dard|pet|jalan|khana|khane|bhukh|sir|bukhar|khujli|thak|subah|raat|din|hai|ho|raha|mera|meri|bahut|thoda|nahi|nhi)\b/i.test(
      text,
    )
  ) {
    return "hi-Latn";
  }
  return hint === "en" ? "en" : "en";
}

function durationOf(text: string): string {
  const match = text.match(
    /(\d+)\s*(day|days|din|divas|week|weeks|hafte|hafta|month|months|mahine|hour|hours|ghante)/i,
  );
  if (!match) {
    if (/last night|kal raat/i.test(text)) return "since last night";
    return "recently";
  }
  const amount = match[1];
  const unit = match[2].toLowerCase();
  if (/week|hafte|hafta/.test(unit)) return `${amount} week${amount === "1" ? "" : "s"}`;
  if (/month|mahine/.test(unit)) return `${amount} month${amount === "1" ? "" : "s"}`;
  if (/hour|ghante/.test(unit)) return `${amount} hour${amount === "1" ? "" : "s"}`;
  return `${amount} day${amount === "1" ? "" : "s"}`;
}

function urgencyFor(text: string): Urgency {
  if (/\b(mild|routine|check[- ]?up|annual)\b/i.test(text)) return "routine";
  if (
    /\b(severe|worse|worsening|10 days|two weeks|3 weeks|high fever|103|104)\b/i.test(
      text,
    )
  ) {
    return "urgent_24h";
  }
  return "soon_72h";
}

type Route = {
  specialty: Specialty;
  normalized: string;
  summary: string;
  confidence: number;
  followUps: string[];
};

function routeFor(text: string, duration: string): Route {
  const value = text.toLowerCase();

  if (
    /stomach|acidity|reflux|heartburn|gastric|indigestion|burning after|burning in (?:the )?(?:upper )?abdomen|\bgas\b|constipation|loose motion|diarrh|vomit|nausea|pet|khaan[ae] ke baad/i.test(
      value,
    )
  ) {
    return {
      specialty: "gastroenterologist",
      normalized: `burning upper-abdominal pain after meals, ${duration}`,
      summary: `${duration} of burning upper-abdominal pain after meals, no alarm features.`,
      confidence: 0.82,
      followUps: [
        "Any vomiting blood or black stools?",
        "Does food or an antacid change the burning?",
      ],
    };
  }

  if (
    /skin|rash|itch|itchy|acne|pimple|hair fall|dandruff|mole|eczema|hives|khujli/i.test(
      value,
    )
  ) {
    return {
      specialty: "dermatologist",
      normalized: `itchy skin rash, ${duration}`,
      summary: `${duration} of an itchy skin rash, no fever or breathing trouble.`,
      confidence: 0.78,
      followUps: [
        "Is the rash spreading, or in one area?",
        "Any new soap, food or medicine in the last week?",
      ],
    };
  }

  if (
    /knee|joint|back pain|shoulder|ankle|sprain|fracture|neck pain|orthop|ghutna|kamar/i.test(
      value,
    )
  ) {
    return {
      specialty: "orthopaedic",
      normalized: `knee pain that is worse on movement, ${duration}`,
      summary: `${duration} of knee pain that is worse on movement, no injury with deformity.`,
      confidence: 0.8,
      followUps: [
        "Can you put weight on the leg?",
        "Any numbness, or did the knee lock or give way?",
      ],
    };
  }

  if (
    /ear|throat|nose|sinus|hearing|tonsil|kaan|gala|naak|sore throat/i.test(value)
  ) {
    return {
      specialty: "ent_specialist",
      normalized: `ear pain with blocked hearing, ${duration}`,
      summary: `${duration} of ear pain, no discharge or high fever.`,
      confidence: 0.79,
      followUps: [
        "Any discharge from the ear or fever?",
        "Is the hearing reduced on one side?",
      ],
    };
  }

  if (/migraine|headache|head pain|sir dard|dizzi|vertigo|numb|tingl/i.test(value)) {
    return {
      specialty: "neurologist",
      normalized: `recurrent headaches, ${duration}`,
      summary: `${duration} of headaches without weakness, vision change or fever.`,
      confidence: 0.74,
      followUps: [
        "Is the headache on one side or both?",
        "Any weakness, numbness or change in vision?",
      ],
    };
  }

  if (/thyroid|weight gain|weight loss|diabetes|sugar|fatigue|thakaan/i.test(value)) {
    return {
      specialty: "endocrinologist",
      normalized: `thyroid and energy concerns, ${duration}`,
      summary: `${duration} of fatigue and a request to review thyroid or sugar control.`,
      confidence: 0.72,
      followUps: [
        "Do you have recent thyroid or sugar reports?",
        "Any change in weight or sleep?",
      ],
    };
  }

  if (
    /anxiety|anxious|depress|panic|sleep|stress|sad|mood|mental|ghabra/i.test(
      value,
    )
  ) {
    return {
      specialty: "psychiatrist",
      normalized: `low mood and sleep difficulty, ${duration}`,
      summary: `${duration} of low mood and sleep difficulty, no immediate safety concern reported.`,
      confidence: 0.75,
      followUps: [
        "How is your sleep and appetite?",
        "Is there someone you can talk to today?",
      ],
    };
  }

  if (/eye|vision|red eye|conjunctiv|aankh/i.test(value)) {
    return {
      specialty: "ophthalmologist",
      normalized: `eye irritation, ${duration}`,
      summary: `${duration} of eye irritation, no sudden vision loss.`,
      confidence: 0.74,
      followUps: [
        "Any discharge, pain or light sensitivity?",
        "Is the vision blurred in one eye?",
      ],
    };
  }

  if (/cough|wheez|asthma|sputum|chest cold/i.test(value)) {
    return {
      specialty: "pulmonologist",
      normalized: `persistent cough, ${duration}`,
      summary: `${duration} of a persistent cough, no breathlessness at rest.`,
      confidence: 0.72,
      followUps: [
        "Any fever or blood in the sputum?",
        "Does the cough get worse at night?",
      ],
    };
  }

  if (/period|mens|gynae|pregnan|discharge/i.test(value)) {
    return {
      specialty: "gynaecologist",
      normalized: `menstrual or gynaecological concern, ${duration}`,
      summary: `${duration} of a menstrual concern, no heavy bleeding reported.`,
      confidence: 0.7,
      followUps: [
        "Any bleeding between periods?",
        "Any chance you could be pregnant?",
      ],
    };
  }

  return {
    specialty: "general_physician",
    normalized: `${duration} of a symptom a general physician can assess`,
    summary: `${duration} of an unspecified symptom with no alarm features; a general physician can start.`,
    confidence: 0.3,
    followUps: [
      "How long has this been going on?",
      "Is anything making it better or worse?",
    ],
  };
}

export function mockTriage(input: {
  text: string;
  language_hint?: string;
}): TriageResponse {
  const text = input.text.trim();
  const redFlags = detectRedFlags(text);
  const language = detectLanguage(text, input.language_hint);
  const idPart = Math.random().toString(36).slice(2, 10);

  if (redFlags.length > 0) {
    return {
      triage_id: `tr_mock_emergency_${idPart}`,
      language_detected: language,
      normalized_complaint: "possible emergency: patient-reported red flag",
      specialty: "emergency_department",
      specialty_confidence: 1,
      alternates: [],
      urgency: "emergency",
      red_flags: redFlags,
      follow_up_questions: [],
      patient_summary:
        "A possible emergency red flag was reported. The patient was advised to call 108 or go to the nearest emergency department.",
      disclaimer: "Not medical advice.",
    };
  }

  const duration = durationOf(text);
  const route = routeFor(text, duration);
  const code = SPECIALTY_CODES_BY_SPECIALTY[route.specialty] ?? "gp";
  const urgency = urgencyFor(text);

  const alternates: Array<{ specialty: Specialty; confidence: number }> = [];
  if (route.specialty !== "general_physician") {
    alternates.push({
      specialty: "general_physician",
      confidence: Math.max(0.08, Math.round((1 - route.confidence) * 100) / 100),
    });
  }

  return {
    triage_id: `tr_mock_${code}_${idPart}`,
    language_detected: language,
    normalized_complaint: route.normalized,
    specialty: route.specialty,
    specialty_confidence: route.confidence,
    alternates,
    urgency,
    red_flags: [],
    follow_up_questions: route.followUps,
    patient_summary: route.summary,
    disclaimer: "Not medical advice.",
  };
}

export function specialtyFromTriageId(triageId: string): Specialty | null {
  const match = /^tr_mock_([a-z]+)_/.exec(triageId);
  if (!match) return null;
  return SPECIALTY_CODES[match[1]] ?? null;
}

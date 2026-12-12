# Tabiyat core service contract

Committed verbatim from the build brief. The web client codes against these names exactly.

Auth header: `X-Api-Key: ${INTERNAL_API_KEY}`. Errors arrive as
`{error:{code,message}}` — surface `message` in the UI, never a raw stack trace.

## POST /v1/triage

```jsonc
// request
{ "text": "stomach burning after eating 4 days",
  "language_hint": "auto" }            // or "hi", "kn", "en"

// 200 response
{ "triage_id": "tr_01H...",
  "language_detected": "hi-Latn",
  "normalized_complaint": "burning epigastric pain after meals, 4 days",
  "specialty": "gastroenterologist",   // closed enum
  "specialty_confidence": 0.82,        // 0..1
  "alternates": [ { "specialty": "general_physician", "confidence": 0.12 } ],
  "urgency": "soon_72h",               // emergency | urgent_24h | soon_72h | routine
  "red_flags": [],                     // [] means pass
  "follow_up_questions": ["Any vomiting blood or black stools?"],
  "patient_summary": "4 days of burning upper-abdominal pain after meals, no alarm features.",
  "disclaimer": "Not medical advice." }
```

If `red_flags` is non-empty → `urgency` MUST be `emergency` and the client must show the
emergency message and stop. The client must never render clinic suggestions in that case.

## POST /v1/clinics/search

```jsonc
// request
{ "triage_id": "tr_01H...",
  "area": "Marathahalli",            // or pincode, or lat/lng
  "lat": 12.9569, "lng": 77.7011,    // optional, preferred if present
  "radius_km": 6, "limit": 3 }

// 200
{ "results": [ {
    "clinic_id": "cl_001", "name": "Sunrise Gastro & General Clinic",
    "doctor": { "name": "Dr. Meera Rao", "specialty": "gastroenterologist",
                "qualifications": "MBBS, MD (Gastro)", "years": 12 },
    "address": "…", "area": "Marathahalli", "distance_km": 2.4,
    "fees_inr": 500, "next_slot": "2026-12-12T18:30:00+05:30",
    "score": 0.81,
    "score_breakdown": { "specialty_fit":1.0, "review_relevance":0.74,
                         "review_quality":0.79, "distance":0.68, "availability":1.0 },
    "review_evidence": {
      "matched_reviews": 11,
      "summary_bullets": ["Patients with reflux-like complaints mention thorough
                           explanations and short waiting times."],
      "sources": ["patient_submitted","clinic_onboarded"] } } ] }
```

`limit` is always 3 in the UI. Never return a clinic with `score < 0.35`; return fewer instead.

## POST /v1/bookings

```jsonc
// request
{ "triage_id": "tr_01H...", "clinic_id": "cl_001",
  "slot": "2026-12-12T18:30:00+05:30",
  "channel": "imessage",              // imessage | web | asi_one
  "patient_name": "A. Kumar",          // optional
  "phone_hash": "sha256:…",            // never raw phone
  "consent": true }

// 201
{ "booking_id": "bk_01H...", "status": "requested",
  "doctor_note": "TABIYAT PRE-VISIT NOTE\n…",   // plain text, <= 900 chars
  "confirmation_eta": "usually within 2 hours" }
```

## Bookings

- `GET /v1/bookings?clinic_id=&status=`
- `PATCH /v1/bookings/{id}` `{"status":"confirmed"|"declined"|"rescheduled","slot":"…"}`

Returns the booking. The console uses this; the core service fires the patient notification back
through the originating channel adapter (`POST /v1/notify` on the A or C side, best-effort).

## Clinics

- `GET /v1/clinics/{id}` → public profile (safe fields only)
- `POST /v1/clinics/{id}/reviews` → patient-submitted, structured
- `POST /v1/reviews/summarize` → `{clinic_id, complaint_terms[]}` → `{bullets[], matched}`
- `GET /healthz` → `{"ok":true,"db":"up","model":"up"}`

## Ranking formula (deterministic, explainable)

```
score = 0.35*specialty_fit + 0.25*review_relevance + 0.20*review_quality
      + 0.12*distance + 0.08*availability
```

- `specialty_fit`: 1.0 exact match · 0.6 general_physician fallback · 0 otherwise.
- `review_relevance`: share of condition-matched reviews with 12-month half-life decay.
  `<3 matched reviews` → multiply by 0.6 and say so in the UI.
- `review_quality`: Bayesian average, `((8*global_mean) + sum(ratings)) / (8 + n)`.
- `distance`: `exp(-km/4)`.
- `availability`: 1.0 if a slot within 48h, 0.5 within 7d, 0 otherwise.

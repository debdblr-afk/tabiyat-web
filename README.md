# Tabiyat Web

**Text what's wrong. See the right doctor today.**

Tabiyat routes a symptom to the right specialist type, then to three nearby private clinics in
Bengaluru, ranked by relevant patient reviews. This repo is the **web surface**: the patient
fallback for people without iMessage, the clinic console, and shareable clinic pages. It is a
client of the core service; it does not contain triage, ranking or model calls.

**Live demo:** https://tabiyat-web.vercel.app

**Clinic demo login:** `clinic@demo.in` · code `123456` (prefilled at `/clinic`)

> Tabiyat helps you find care. It is not medical advice. Every clinic, doctor and review in the
> demo is fictional and labelled demo data.

## The 30-second tour

1. Open `/`, read the promise, copy the iMessage number, or tap **No iMessage? Use the web →**.
2. At `/intake`, tap **Stomach burning** (or type your own). Continue → area → **See clinics**.
3. Three clinic cards appear with relevant-review counts, next slots and a "Why this clinic?"
   score breakdown. Book a slot, read the pre-visit note, agree and send.
4. Open `/clinic`, sign in, see the request at the top of the inbox and press **Confirm**.
   The status flips to Confirmed and the toast says **Patient notified**.
5. Emergency check: `/intake?demo=emergency` (or type "chest pain and sweating") shows only
   **Call 108**, with no clinics and no booking button.

Small-sample honesty is visible: **Aster Skin Studio** has two reviews, so its card says
"Only 2 reviews mention this" and the public page repeats the count per condition group.

## Screenshots

| Landing — desktop | Landing — 390px |
|---|---|
| ![Landing desktop](public/screenshots/01-landing-desktop.png) | ![Landing mobile](public/screenshots/02-landing-mobile.png) |
| **Intake step 1 — symptom** | **Intake step 3 — three clinics** |
| ![Intake symptom](public/screenshots/03-intake-symptom.png) | ![Intake results](public/screenshots/04-intake-results.png) |
| **Booking sheet — slot, note, consent** | **Emergency state — 108 only** |
| ![Booking sheet](public/screenshots/05-booking-sheet.png) | ![Emergency](public/screenshots/06-emergency.png) |
| **Clinic console — inbox** | **Public clinic page** |
| ![Clinic console](public/screenshots/07-clinic-console.png) | ![Public clinic](public/screenshots/08-public-clinic.png) |

## Stack

- Next.js 15 App Router, TypeScript strict, Tailwind CSS 4
- shadcn-style primitives, Radix Dialog, Sonner toasts, lucide icons
- Leaflet + OpenStreetMap tiles (no API key, no Google Maps)
- No database, no ORM, no auth library, no payments
- Node 20+ (built on Node 22)

## Run locally — mocks (the deployed demo)

```bash
git clone https://github.com/debdblr-afk/tabiyat-web.git
cd tabiyat-web
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. `NEXT_PUBLIC_MOCK=1` is already in `.env.example`, so the full flow
works without a core service. The seeded data lives in `lib/mocks/` (8 clinics, 6–14 reviews
each; one 2-review clinic, one GP-only clinic, one clinic with no online slot today).

The mock booking loop is real within one browser: a booking is stored in an **httpOnly cookie**
(`tabiyat_mock_bookings`, capped at 3) so `/intake` → `/clinic` works without a database. Clear
cookies to reset. In real mode bookings come from `GET /v1/bookings`.

## Run against the real core service

The frontend is a thin client. All core calls happen in server actions (`app/actions.ts`) and
server-only code (`lib/core.ts`); the browser never sees the key.

```bash
NEXT_PUBLIC_MOCK=0
CORE_API_URL=http://localhost:8080
INTERNAL_API_KEY=dev_key
MOCK_FALLBACK_ON_ERROR=0   # surface real outages instead of demo fixtures
npm run dev
```

The request/response shapes are frozen in [`docs/contract.md`](docs/contract.md). The client
sends `X-Api-Key`, times out after 9s, and surfaces the core's `error.message` — never a stack
trace. With `NEXT_PUBLIC_MOCK=0`, a network failure falls back to fixtures only when
`MOCK_FALLBACK_ON_ERROR` is not `0`; the fallback data is still marked demo.

The real path was exercised against the local core: triage → search → booking → console
Confirm → public profile (`cl_001`). The public-profile normalizer accepts both the brief's
`doctor` / `hours` / `reviews` and the running core's `doctors[]` / `hours` object /
`recent_reviews`, mapping specialty-tagged reviews into the condition vocabulary for display.

### Environment

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_MOCK` | public | `1` = use `lib/mocks/` fixtures without calling core |
| `NEXT_PUBLIC_TABIYAT_NUMBER` | public | Number shown on the landing page |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL for metadata/OG |
| `CORE_API_URL` | **server only** | Core service base URL |
| `INTERNAL_API_KEY` | **server only** | `X-Api-Key` value. Never expose it. |
| `MOCK_FALLBACK_ON_ERROR` | server only | `0` disables fixture fallback on network errors |
| `SESSION_SECRET` | server only | HMAC for the seeded clinic cookie |
| `PHONE_SALT` | server only | Salt for the one-way phone hash |

## Routes

| Route | What it is |
|---|---|
| `/` | Landing: promise, iMessage number + copy, phone mock, demo stat strip, evidence and console teaser |
| `/intake` | Three-step web fallback: symptom → area → results, then slot/note/consent sheet |
| `/clinic` | Seeded clinic console: Inbox, Today, Reviews; confirm/reschedule/decline |
| `/c/[slug]` | Public clinic page with doctor block, map, hours, grouped reviews and star distribution |
| `/privacy` | What is stored, what is never done, deletion request |

## What is real vs. fixture

- **Real:** the client code path, server boundaries, error handling, keyboard/mobile behaviour,
  seeded login and cookie session, consent gate, mock booking persistence, test suite.
- **Fixture:** `/v1/triage` routing and clinic ranking in `lib/mocks/` (clearly labelled at the
  top of those files). These exist only so the UI can be built and demoed before the core is
  live; with `NEXT_PUBLIC_MOCK=0` they are not used unless a network failure triggers fallback.
- **Not built:** diagnosis, prescriptions, payments, chat, video, a doctor editor, real auth,
  email, or a database. Out of scope on purpose.

## Safety and honesty rules enforced in the UI

- `red_flags.length > 0` or `urgency === "emergency"` replaces the whole flow with one red
  108 card. No clinic names, no booking button.
- The card always prints a matched-review number. Under three, it says "Only N reviews mention
  this" instead of rounding up.
- Stars use the Bayesian quality score from the core, not a raw average.
- Public reviews are grouped by condition tag with their counts; the star distribution is bars,
  not one big number.
- Every demo surface carries a demo chip. The disclaimer appears on every page.

## Tests and proof

```bash
npm run typecheck
npm run test:e2e            # 7 Playwright tests at 390px
npm run build
npm run check:secrets       # greps .next/static for core keys/URL
npm run lighthouse          # requires the production server on :3000
```

- **Acceptance results:** [`docs/acceptance.md`](docs/acceptance.md) — 7/7 Playwright tests pass;
  the real core path also books and confirms end to end; Lighthouse mobile **100 performance /
  100 accessibility / 100 best practices / 100 SEO**; no key or core URL in `.next/static`.
- **Build record:** [`docs/build-log.md`](docs/build-log.md) — Architect → Coder → Tester →
  Reviewer, including the bugs found and fixed.
- **Contract:** [`docs/contract.md`](docs/contract.md), committed verbatim.
- **Lighthouse reports:** `docs/lighthouse-mobile.report.json` / `.html` and
  `docs/lighthouse-live.json` (the deployed URL also scores 100 across all four categories).
- **Sponsor note:** the 3-line private note for Shelled reviewers and the exported run-log
  screenshot are kept outside this public repo. This build ran in OpenCode, not Shelled Omni,
  so there is no Omni run link to publish.

## Deploy

The demo is deployed to Vercel with:

```
NEXT_PUBLIC_MOCK=1
NEXT_PUBLIC_TABIYAT_NUMBER=+91 90000 00000
```

For a production-connected build, add the server-only core variables in Vercel Project Settings
and set `NEXT_PUBLIC_MOCK=0`; redeploy. No server key is ever bundled into the client.

## Known demo limits

- Clinic login is one hard-coded map (`lib/auth.ts`), not a real auth system.
- The console is seeded for Sunrise Gastro & General. Bookings to other clinics are still saved
  in the browser cookie but will not appear in that clinic's console.
- Mock data resets when cookies are cleared; serverless instances do not share in-memory state.
- The iMessage number is a demo line, not a live Linq sandbox.

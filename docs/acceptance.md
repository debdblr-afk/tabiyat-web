# Acceptance results

Run on 12 December 2026. Production build, Chromium, 390 × 844 Playwright viewport.

## Automated tests

```
$ npm run test:e2e
Running 7 tests using 1 worker

✓ acceptance 1: symptom to three clinics in under two seconds (1.2s)
✓ acceptance 2: emergency replaces the entire flow with 108 only (307ms)
✓ acceptance 3: a two-review clinic says only two reviews mention this (1.1s)
✓ acceptance 4: booking appears in the console and confirms (2.3s)
✓ acceptance 5: every screen fits 390px without horizontal scroll (497ms)
✓ acceptance 7: keyboard-only intake with visible focus (1.5s)
✓ geolocation denial is explained, not broken (565ms)

7 passed (17.0s)
```

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | `/intake` "stomach burning after eating 4 days" → 3 cards in <2s | Pass | measured 1.2s end to end against mocks; 3 cards |
| 2 | Emergency mock → only the 108 card, no clinics | Pass | 0 clinic cards, 0 Book buttons, `tel:108` |
| 3 | A 2-review clinic renders "Only 2 reviews mention this" | Pass | Aster Skin Studio card + public group |
| 4 | Book → appears at `/clinic` → Confirm → confirmed | Pass | Playwright + live Toast "Patient notified" |
| 5 | Every screen usable at 390px with no horizontal scroll | Pass | `scrollWidth <= clientWidth` on 6 pages |
| 6 | No core key or URL in client bundle | Pass | `npm run check:secrets` |
| 7 | Keyboard-only intake, focus rings visible | Pass | Tab/Enter/Space only; outline + ring asserted |
| 8 | Lighthouse mobile performance ≥ 85 | Pass | 100 |

## Secret scan

```
$ npm run check:secrets
PASS: no INTERNAL_API_KEY, CORE_API_URL or localhost:8080 in .next/static.
```

The string `INTERNAL_API_KEY` appears only in server chunks, as the name of the environment
variable read by `lib/core.ts`. The key value itself is not in any bundle.

## Lighthouse

```
performance      100
accessibility    100
best-practices   100
seo              100

LCP 0.8 s · CLS 0 · TBT 0 ms
```

Full reports: `docs/lighthouse-mobile.report.json` and `.html`.

Live URL check (`https://tabiyat-web.vercel.app`): also **100 / 100 / 100 / 100**, LCP 1.0s,
CLS 0, TBT 0ms. Raw report: `docs/lighthouse-live.json`.

## Real core path

The repo also runs against the actual local core service (`CORE_API_URL=http://localhost:8080`,
`NEXT_PUBLIC_MOCK=0`, `MOCK_FALLBACK_ON_ERROR=0`). Verified on 12 December 2026:

- `/v1/triage` returned a real `triage_id`; `/v1/clinics/search` returned three real seeded
  clinics for Marathahalli (Sunrise + two GP fallbacks).
- Booking a real slot sent `X-Api-Key`, `channel:"web"` and `consent:true`; the core returned a
  real `booking_id` and `doctor_note`.
- The booking appeared in `/clinic` (`cl_001`), Confirm flipped it to Confirmed, and the public
  page `/c/cl_001` showed Dr. Meera Rao, the two daily hour ranges, and the review groups.
- The client bundle built with real env still had no `INTERNAL_API_KEY` or `CORE_API_URL`.
- Browser console: no page errors.

The deployed Vercel demo uses `NEXT_PUBLIC_MOCK=1` because the core is local-only. Switching the
deployment to the real service is an env change, not a code change.

## Live Vercel smoke test

Against `https://tabiyat-web.vercel.app`, 390 × 844:

- 3 clinic cards in 1.35s after "See clinics".
- Booking sent from `/intake`, appeared at the top of `/clinic`, Confirm flipped it to
  Confirmed and the toast read "Patient notified · Web request · BK-EWO34A".
- Emergency demo: 0 clinic cards, 0 booking buttons.
- Aster public page: "Only 2 reviews mention this." shown.
- No page errors in the browser console.

## Manual checks

- Landing H1, number copy button and "No iMessage? Use the web →" CTA at 390 and 1440.
- "Widening the search…" path when no exact specialist is within 6 km.
- Geolocation success ("Using your current location") and denial copy.
- Reschedule and decline actions update the console and fire "Patient notified".
- Today tab sorts confirmed/rescheduled visits by time and highlights today's hours on the
  public page.
- Emergency page at 390 has no clinic names, no booking button, one `tel:108` link.
- Full pre-visit note has real line breaks, copy button, and a consent line that is only added
  when the request is sent.

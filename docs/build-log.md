# Build record — Tabiyat Web

This is the execution record for the build. It ran in **OpenCode** (DeepSeek V4.1 Flash),
not in Shelled Omni. There is no Omni run link for this build. The private 3-line sponsor
note is stored outside this public repo, as requested.

## Architect

- Read `00-PRD.md`, `01-CONTRACT.md`, the Shelled lane prompt and the frozen core contract.
- Fixed the client boundary: browser → server action → core. No key in the browser.
- Mapped five routes: `/`, `/intake`, `/clinic`, `/c/[slug]`, `/privacy`.
- Chose no database, no auth library, no payments. Mock bookings persist in an httpOnly
  cookie for the demo; real bookings come from `GET /v1/bookings`.
- Wrote `docs/contract.md` from the brief before coding against it.
- Seeded 8 fictional Bengaluru clinics, 71 reviews, one 2-review clinic, one GP-only clinic,
  one clinic with no online slot today.

## Coder

- Next.js 15 App Router, TypeScript strict, Tailwind, shadcn-style primitives, Radix Dialog,
  Leaflet + OpenStreetMap, Sonner.
- Built the landing, three-step intake, emergency state, booking sheet, seeded clinic console,
  public clinic page and privacy page.
- Built both data paths: `lib/core.ts` (server-only, `X-Api-Key`, timeout, error mapping) and
  `lib/mocks/*` fixtures. `NEXT_PUBLIC_MOCK=1` uses fixtures; otherwise the real core is called
  and demo fixtures are used only on a network failure (configurable).
- Added the same clinic card in full and mini variants; prizes matched-review counts and the
  Bayesian quality score over a raw average.
- Added the 300-char counter, language chips, SpeechRecognition (hidden if unsupported),
  geolocation with a denied-permission message, skeleton and widening states.

## Tester

- Playwright, 390px viewport. Seven tests, all passing:
  normal flow under 2s, emergency-only state, two-review clinic honesty, booking → console →
  confirm, no horizontal scroll on every page, keyboard-only intake with visible focus, and
  geolocation denial.
- Bugs found and fixed during the run:
  1. Cookie booking store de-duplicated the newly created booking away (`W10` = empty array).
     Fixed the filter so the new booking is prepended and older entries are de-duplicated.
  2. `buildDoctorNote` ended with a whitespace-collapsing trim, so the `<pre>` note lost its
     line breaks. Added a newline-preserving trim.
  3. A stale `next start` process was serving an old build to Lighthouse, producing false
     accessibility failures. Killed the process, rebuilt and reran.
  4. Preview note said consent was already recorded. Added a `consentPending` line.
- See `docs/acceptance.md` for the exact results.

## Reviewer

- Real-core run with `NEXT_PUBLIC_MOCK=0` against the local FastAPI service: three real seeded
  clinics, a real booking, console Confirm, and the real public profile (`doctors[]`,
  `recent_reviews`, two daily hour ranges). No browser errors.
- Adapted the profile normalizer to accept both the brief's shape and the running core's shape,
  and mapped specialty-tagged reviews into the closed condition vocabulary for display.
- `npm run check:secrets`: no `INTERNAL_API_KEY`, `CORE_API_URL` or `localhost:8080` in
  `.next/static`.
- Lighthouse mobile (simulated throttling): performance 100, accessibility 100,
  best-practices 100, SEO 100. LCP 0.8s, CLS 0, TBT 0ms.
- Checked every page at 390px. No horizontal scroll.
- Checked emergency path contains no clinic name and no booking button.
- Checked that all clinics, doctors and reviews are marked demo and that small samples are
  surfaced instead of hidden.

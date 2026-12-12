"use client";

import * as React from "react";
import Link from "next/link";

import { searchClinicsAction, triageAction } from "@/app/actions";
import { DemoChip } from "@/components/demo-chip";
import { AreaStep } from "@/components/intake/area-step";
import { BookingSheet } from "@/components/intake/booking-sheet";
import { EmergencyCard } from "@/components/intake/emergency-card";
import {
  ResultsStep,
  type IntakePhase,
} from "@/components/intake/results-step";
import { SymptomStep } from "@/components/intake/symptom-step";
import { Logo } from "@/components/logo";
import { DISCLAIMER, specialtyLabel } from "@/lib/labels";
import type {
  ApiError,
  SearchClinic,
  TriageResponse,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type LanguageChoice = "auto" | "en" | "hi" | "kn";
type WizardPhase = IntakePhase | "emergency";

const DEMO_EMERGENCY_TEXT = "chest pain and sweating for the last 20 minutes";

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ProgressDots({ step }: { step: 1 | 2 | 3 }) {
  const labels = ["Symptom", "Area", "Clinics"];
  return (
    <ol className="flex items-center gap-2" aria-label="Progress">
      {labels.map((label, index) => {
        const number = (index + 1) as 1 | 2 | 3;
        const active = step === number;
        const done = step > number;
        return (
          <li
            key={label}
            className="flex items-center gap-2"
            aria-current={active ? "step" : undefined}
          >
            <span
              className={cn(
                "block h-2.5 rounded-full transition-all",
                active
                  ? "w-7 bg-accent"
                  : done
                    ? "w-2.5 bg-accent/55"
                    : "w-2.5 bg-[#dcd9d2]",
              )}
            />
            <span
              className={cn(
                "text-xs",
                active ? "font-medium text-ink" : "text-muted",
                "hidden sm:inline",
              )}
            >
              {label}
            </span>
            <span className="sr-only">
              Step {number}: {label}
              {active ? " (current)" : ""}
            </span>
          </li>
        );
      })}
      <li className="ml-auto font-mono text-xs text-muted sm:hidden">
        {step}/3
      </li>
    </ol>
  );
}

export function IntakeWizard({
  initialArea = "",
  initialClinic,
  demo,
}: {
  initialArea?: string;
  initialClinic?: { name: string; slug: string; area: string };
  demo?: string;
}) {
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [text, setText] = React.useState(
    demo === "emergency" ? DEMO_EMERGENCY_TEXT : "",
  );
  const [language, setLanguage] = React.useState<LanguageChoice>("auto");
  const [area, setArea] = React.useState(initialArea || initialClinic?.area || "");
  const [coords, setCoords] = React.useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locationLabel, setLocationLabel] = React.useState("");
  const [phase, setPhase] = React.useState<WizardPhase>("idle");
  const [triage, setTriage] = React.useState<TriageResponse | null>(null);
  const [results, setResults] = React.useState<SearchClinic[]>([]);
  const [widened, setWidened] = React.useState(false);
  const [widenReason, setWidenReason] = React.useState<string | null>(null);
  const [error, setError] = React.useState<ApiError | null>(null);
  const [selected, setSelected] = React.useState<SearchClinic | null>(null);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const runRef = React.useRef(0);
  const autoRef = React.useRef(false);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const areaLabel = coords
    ? "your location"
    : area.trim() || "Bengaluru";

  const runFlow = React.useCallback(
    async (
      symptomText: string,
      options?: { area?: string; lat?: number; lng?: number },
    ) => {
      const chosenArea = options?.area !== undefined ? options.area : area;
      const lat = options?.lat;
      const lng = options?.lng;
      const localAreaLabel = lat !== undefined ? "your location" : chosenArea.trim() || "Bengaluru";
      const runId = ++runRef.current;

      setStep(3);
      setPhase("triage");
      setError(null);
      setTriage(null);
      setResults([]);
      setWidened(false);
      setWidenReason(null);

      const triageResult = await triageAction({
        text: symptomText,
        languageHint: language === "auto" ? undefined : language,
      });

      if (runId !== runRef.current) return;

      if (!triageResult.ok) {
        setError(triageResult.error);
        setPhase("error");
        return;
      }

      if (
        triageResult.data.urgency === "emergency" ||
        triageResult.data.red_flags.length > 0
      ) {
        setTriage(triageResult.data);
        setPhase("emergency");
        return;
      }

      setTriage(triageResult.data);
      setPhase("searching");

      const first = await searchClinicsAction({
        triageId: triageResult.data.triage_id,
        area: lat !== undefined ? undefined : chosenArea.trim() || undefined,
        lat,
        lng,
        radiusKm: 6,
      });

      if (runId !== runRef.current) return;

      if (!first.ok) {
        setError(first.error);
        setPhase("error");
        return;
      }

      let nextResults = first.data.results;
      const hasExact = nextResults.some(
        (clinic) => clinic.score_breakdown.specialty_fit >= 1,
      );

      if (nextResults.length === 0 || !hasExact) {
        setPhase("widening");
        await delay(650);
        if (runId !== runRef.current) return;

        const wide = await searchClinicsAction({
          triageId: triageResult.data.triage_id,
          area: lat !== undefined ? undefined : chosenArea.trim() || undefined,
          lat,
          lng,
          radiusKm: 12,
        });

        if (runId !== runRef.current) return;

        if (!wide.ok) {
          setError(wide.error);
          setPhase("error");
          return;
        }

        nextResults = wide.data.results;
        setWidened(true);
        if (nextResults.length === 0) {
          setWidenReason(
            `We widened to 12 km around ${localAreaLabel} and still found no clinic that passed the review bar.`,
          );
        } else if (first.data.results.length === 0) {
          setWidenReason(
            `No clinics passed the review bar within 6 km of ${localAreaLabel}. We widened to 12 km.`,
          );
        } else {
          setWidenReason(
            `No exact ${specialtyLabel(triageResult.data.specialty).toLowerCase()} was within 6 km, so we widened to 12 km.`,
          );
        }
      }

      setResults(nextResults);
      setPhase("results");
    },
    [area, language],
  );

  React.useEffect(() => {
    if (demo === "emergency" && !autoRef.current) {
      autoRef.current = true;
      void runFlow(DEMO_EMERGENCY_TEXT, { area: "" });
    }
  }, [demo, runFlow]);

  React.useEffect(() => {
    if (step > 1) {
      contentRef.current?.focus({ preventScroll: true });
    }
  }, [step]);

  function goBack(target: 1 | 2) {
    runRef.current += 1;
    setPhase("idle");
    setStep(target);
  }

  function handleContinueFromSymptom() {
    setStep(2);
  }

  function handleAreaSearch() {
    setStep(3);
    void runFlow(text);
  }

  function handleSearchAll() {
    setArea("");
    setCoords(null);
    setLocationLabel("");
    setStep(3);
    void runFlow(text, { area: "" });
  }

  async function handleWiden() {
    if (!triage) return;
    const runId = ++runRef.current;
    setPhase("widening");
    const wide = await searchClinicsAction({
      triageId: triage.triage_id,
      area: coords ? undefined : area.trim() || undefined,
      lat: coords?.lat,
      lng: coords?.lng,
      radiusKm: 12,
    });
    if (runId !== runRef.current) return;
    if (!wide.ok) {
      setError(wide.error);
      setPhase("error");
      return;
    }
    setResults(wide.data.results);
    setWidened(true);
    setWidenReason("You widened the search to 12 km.");
    setPhase("results");
  }

  function handleBook(clinic: SearchClinic) {
    setSelected(clinic);
    setSheetOpen(true);
  }

  const showFlow = phase !== "emergency";

  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-5">
          <Logo />
          <div className="flex items-center gap-3">
            <DemoChip label="demo" className="hidden sm:inline-flex" />
            <Link
              href="/"
              className="rounded-md px-2 py-1.5 text-sm text-muted transition-colors hover:text-ink"
            >
              Exit
            </Link>
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-4xl px-4 pb-14 pt-6 sm:px-5 sm:pt-9"
      >
        {showFlow ? <ProgressDots step={step} /> : null}

        <div
          ref={contentRef}
          tabIndex={-1}
          className={cn(
            "outline-none focus:outline-none focus-visible:outline-none",
            showFlow ? "mt-6" : "mt-1",
          )}
        >
          {phase === "emergency" && triage ? (
            <EmergencyCard triage={triage} demo={demo === "emergency"} />
          ) : null}

          {showFlow && step === 1 ? (
            <SymptomStep
              text={text}
              setText={setText}
              language={language}
              setLanguage={setLanguage}
              onContinue={handleContinueFromSymptom}
              clinicName={initialClinic?.name}
              demoNote={
                demo === "emergency"
                  ? "Emergency demo loaded. Continue to see what Tabiyat shows."
                  : undefined
              }
            />
          ) : null}

          {showFlow && step === 2 ? (
            <AreaStep
              area={area}
              setArea={setArea}
              coords={coords}
              setCoords={setCoords}
              locationLabel={locationLabel}
              setLocationLabel={setLocationLabel}
              onBack={() => goBack(1)}
              onSearch={handleAreaSearch}
              onSearchAll={handleSearchAll}
              clinicName={initialClinic?.name}
            />
          ) : null}

          {showFlow && step === 3 ? (
            <ResultsStep
              phase={phase}
              triage={triage}
              results={results}
              widened={widened}
              widenReason={widenReason}
              error={error}
              areaLabel={areaLabel}
              fromClinicName={initialClinic?.name}
              onRetry={() => void runFlow(text)}
              onWiden={() => void handleWiden()}
              onBook={handleBook}
              onChangeArea={() => goBack(2)}
              onChangeSymptom={() => goBack(1)}
            />
          ) : null}
        </div>

        {showFlow ? (
          <p className="mt-10 border-t border-line pt-4 text-xs leading-relaxed text-muted">
            {DISCLAIMER} No diagnosis, prescriptions or payments. If this is an
            emergency, call 108.
          </p>
        ) : null}
      </main>

      <BookingSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        clinic={selected}
        triage={triage}
        complaint={text}
      />
    </div>
  );
}

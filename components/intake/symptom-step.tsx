"use client";

import * as React from "react";
import { Mic, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type LanguageChoice = "auto" | "en" | "hi" | "kn";

type SpeechResultEvent = Event & {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

const SAMPLES = [
  {
    label: "Stomach burning",
    value: "stomach burning after eating 4 days",
  },
  {
    label: "Itchy rash",
    value: "itchy skin rash for 5 days, mostly on my arm",
  },
  {
    label: "Chest pain + sweating",
    value: "chest pain and sweating for the last 20 minutes",
  },
];

const LANGUAGE_CHOICES: Array<{
  value: Exclude<LanguageChoice, "auto">;
  label: string;
  lang: string;
}> = [
  { value: "en", label: "English", lang: "en-IN" },
  { value: "hi", label: "हिंदी", lang: "hi-IN" },
  { value: "kn", label: "ಕನ್ನಡ", lang: "kn-IN" },
];

export function SymptomStep({
  text,
  setText,
  language,
  setLanguage,
  onContinue,
  clinicName,
  demoNote,
}: {
  text: string;
  setText: (value: string) => void;
  language: LanguageChoice;
  setLanguage: (value: LanguageChoice) => void;
  onContinue: () => void;
  clinicName?: string;
  demoNote?: string;
}) {
  const [speechSupported, setSpeechSupported] = React.useState(false);
  const [listening, setListening] = React.useState(false);
  const [speechError, setSpeechError] = React.useState<string | null>(null);
  const recognitionRef = React.useRef<SpeechRecognitionLike | null>(null);

  React.useEffect(() => {
    const speechWindow = window as SpeechWindow;
    const Constructor =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    setSpeechSupported(Boolean(Constructor));
    return () => {
      recognitionRef.current?.stop();
      recognitionRef.current = null;
    };
  }, []);

  function startVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const speechWindow = window as SpeechWindow;
    const Constructor =
      speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Constructor) return;

    setSpeechError(null);
    const recognition = new Constructor();
    recognition.lang =
      LANGUAGE_CHOICES.find((choice) => choice.value === language)?.lang ??
      "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let index = 0; index < event.results.length; index += 1) {
        transcript += event.results[index][0]?.transcript ?? "";
      }
      const cleaned = transcript.trim().slice(0, 300);
      if (cleaned) setText(cleaned);
    };
    recognition.onerror = () => {
      setSpeechError("Voice input didn't work. You can type instead.");
      setListening(false);
    };
    recognition.onend = () => {
      setListening(false);
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setSpeechError("Voice input didn't work. You can type instead.");
      setListening(false);
    }
  }

  const canContinue = text.trim().length >= 3;

  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-accent">
        Step 1 of 3 · Symptom
      </p>
      <h1 className="mt-3 text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[40px]">
        What&apos;s bothering you?
      </h1>
      <p className="mt-3 max-w-xl text-base leading-relaxed text-muted">
        One line is enough. We&apos;ll find the right specialist type — not a
        diagnosis.
      </p>

      {clinicName ? (
        <div className="mt-5 rounded-[10px] border border-[#cfe5e1] bg-accent-soft px-4 py-3 text-sm text-accent-strong">
          Booking with <span className="font-semibold">{clinicName}</span>. We
          still show the three best matches, so you can compare.
        </div>
      ) : null}

      {demoNote ? (
        <div className="mt-5 rounded-[10px] border border-line bg-card px-4 py-3 text-sm text-muted">
          {demoNote}
        </div>
      ) : null}

      <form
        className="mt-7"
        onSubmit={(event) => {
          event.preventDefault();
          if (canContinue) onContinue();
        }}
      >
        <Label htmlFor="symptom">
          What&apos;s bothering you? One line is enough.
        </Label>
        <Textarea
          id="symptom"
          name="symptom"
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, 300))}
          maxLength={300}
          rows={4}
          className="mt-2 min-h-[132px]"
          placeholder="e.g. burning in my stomach after dinner, 4 days"
          aria-describedby="symptom-help symptom-count"
          autoComplete="off"
        />
        <div className="mt-1.5 flex items-start justify-between gap-3">
          <p id="symptom-help" className="text-xs leading-relaxed text-muted">
            Hindi, Hinglish or Kannada is fine. We read it in your words.
          </p>
          <p
            id="symptom-count"
            className={cn(
              "shrink-0 font-mono text-xs tabular-nums",
              text.length >= 290 ? "text-amber-ink" : "text-muted",
            )}
            aria-live="polite"
          >
            {text.length}/300
          </p>
        </div>

        <fieldset className="mt-5">
          <legend className="text-sm font-medium text-ink">
            Language{" "}
            <span className="font-normal text-muted">(optional)</span>
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {LANGUAGE_CHOICES.map((choice) => {
              const active = language === choice.value;
              return (
                <button
                  key={choice.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLanguage(active ? "auto" : choice.value)}
                  className={cn(
                    "inline-flex h-10 items-center rounded-full border px-3.5 text-sm transition-colors",
                    active
                      ? "border-accent bg-accent-soft font-medium text-accent-strong"
                      : "border-line bg-card text-ink hover:bg-[#f3f1ec]",
                  )}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Button type="submit" size="lg" block disabled={!canContinue}>
            Continue
          </Button>
          {speechSupported ? (
            <Button
              type="button"
              size="lg"
              variant="secondary"
              onClick={startVoice}
              aria-pressed={listening}
              className="sm:w-auto"
            >
              {listening ? (
                <Square aria-hidden="true" size={15} />
              ) : (
                <Mic aria-hidden="true" size={16} />
              )}
              {listening ? "Listening…" : "Speak"}
            </Button>
          ) : null}
        </div>
        {speechError ? (
          <p role="status" className="mt-2 text-xs text-amber-ink">
            {speechError}
          </p>
        ) : null}
      </form>

      <div className="mt-8 border-t border-line pt-4">
        <p className="text-xs font-medium uppercase tracking-[0.08em] text-muted">
          Try a sample
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => {
                setText(sample.value);
                setLanguage("en");
              }}
              className="rounded-full border border-line bg-card px-3 py-1.5 text-xs text-muted transition-colors hover:border-accent hover:text-ink"
            >
              {sample.label}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          We keep the complaint text for 30 days. No account, no raw phone
          number.{" "}
          <a href="/privacy" className="text-accent hover:underline">
            What we store
          </a>
        </p>
      </div>
    </div>
  );
}

import { PhoneCall } from "lucide-react";

import { DemoChip } from "@/components/demo-chip";
import { buttonVariants } from "@/components/ui/button";
import type { TriageResponse } from "@/lib/types";

export function EmergencyCard({
  triage,
  demo = false,
}: {
  triage: TriageResponse;
  demo?: boolean;
}) {
  return (
    <section
      aria-labelledby="emergency-heading"
      className="rounded-card border-2 border-emergency bg-emergency-soft p-6 sm:p-8"
    >
      {demo ? <DemoChip label="emergency demo" className="mb-4 bg-white" /> : null}
      <h1
        id="emergency-heading"
        className="text-[28px] font-semibold leading-tight tracking-[-0.025em] text-emergency sm:text-[36px]"
      >
        This could be an emergency.
      </h1>
      <p className="mt-4 text-lg font-medium leading-relaxed text-ink">
        Call <span className="font-mono">108</span> or go to the nearest
        emergency department now. Don&apos;t wait for an appointment.
      </p>
      <p className="mt-2 text-base text-ink">
        If you&apos;re alone, tell someone nearby.
      </p>

      <a
        href="tel:108"
        className={buttonVariants({
          variant: "emergency",
          size: "lg",
          block: true,
          className: "mt-6 w-full sm:w-auto",
        })}
      >
        <PhoneCall aria-hidden="true" size={18} />
        Call 108
      </a>

      {triage.red_flags.length > 0 ? (
        <p className="mt-5 text-sm leading-relaxed text-ink">
          We stopped here because the message mentions{" "}
          <span className="font-medium">{triage.red_flags.join(", ")}</span>.
        </p>
      ) : null}

      <p className="mt-4 text-xs leading-relaxed text-muted">
        Tabiyat does not show clinic options for this message. This is not a
        diagnosis — call 108 for emergency help.
      </p>
    </section>
  );
}

import type { Metadata } from "next";

import { IntakeWizard } from "@/components/intake/intake-wizard";
import { getClinicProfile } from "@/lib/core";

export const metadata: Metadata = {
  title: "Find a clinic today",
  description:
    "Describe a symptom in English, Hindi, Hinglish or Kannada. See three nearby private clinics in Bengaluru, ranked by relevant reviews.",
};

type IntakeSearchParams = {
  clinic?: string | string[];
  area?: string | string[];
  demo?: string | string[];
};

function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function IntakePage({
  searchParams,
}: {
  searchParams: Promise<IntakeSearchParams>;
}) {
  const params = await searchParams;
  const clinicSlug = one(params.clinic);
  const areaParam = one(params.area);
  const demo = one(params.demo);

  let initialClinic:
    | { name: string; slug: string; area: string }
    | undefined;

  if (clinicSlug) {
    try {
      const profile = await getClinicProfile(clinicSlug);
      if (profile) {
        initialClinic = {
          name: profile.name,
          slug: profile.slug,
          area: profile.area,
        };
      }
    } catch {
      // The intake flow still works without the clinic context.
    }
  }

  return (
    <IntakeWizard
      initialArea={areaParam || undefined}
      initialClinic={initialClinic}
      demo={demo || undefined}
    />
  );
}

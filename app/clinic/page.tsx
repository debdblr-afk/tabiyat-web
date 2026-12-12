import type { Metadata } from "next";
import Link from "next/link";

import { ClinicConsole } from "@/components/clinic/clinic-console";
import { ClinicLogin } from "@/components/clinic/clinic-login";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";
import { CoreApiError, getClinicProfile, listBookings } from "@/lib/core";
import { getClinicSession } from "@/lib/session";
import { getSiteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Clinic console",
  description:
    "Confirm, reschedule or decline Tabiyat booking requests. Demo console for Sunrise Gastro & General.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function ConsoleError({ message }: { message: string }) {
  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 max-w-5xl items-center px-5">
          <Logo />
        </div>
      </header>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 py-16">
        <div className="rounded-card border border-line bg-card p-6">
          <h1 className="text-2xl font-semibold tracking-[-0.02em]">
            The console couldn&apos;t load.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">{message}</p>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link href="/clinic" className={buttonVariants({ size: "md" })}>
              Try again
            </Link>
            <Link
              href="/"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              Go to home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default async function ClinicPage({
  searchParams,
}: {
  searchParams: Promise<{ login?: string }>;
}) {
  const session = await getClinicSession();
  if (!session) {
    const params = await searchParams;
    return (
      <ClinicLogin
        error={
          params.login === "invalid"
            ? "That email or code does not match. Use the prefilled demo access."
            : null
        }
      />
    );
  }

  try {
    const [clinic, bookings] = await Promise.all([
      getClinicProfile(session.clinicId),
      listBookings({ clinicId: session.clinicId }),
    ]);

    if (!clinic) {
      return (
        <ConsoleError message="The clinic profile could not be found. The demo login maps to the seeded Sunrise clinic." />
      );
    }

    return (
      <ClinicConsole
        clinic={clinic}
        initialBookings={bookings}
        reviewLink={`${getSiteUrl()}/c/${clinic.slug || clinic.clinic_id}#reviews`}
      />
    );
  } catch (error) {
    return (
      <ConsoleError
        message={
          error instanceof CoreApiError
            ? error.message
            : "The clinic service did not respond. Please try again."
        }
      />
    );
  }
}

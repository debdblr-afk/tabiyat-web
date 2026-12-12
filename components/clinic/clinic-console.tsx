"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Toaster, toast } from "sonner";

import { logoutAction } from "@/app/actions";
import { DemoChip } from "@/components/demo-chip";
import { InboxPanel } from "@/components/clinic/inbox-panel";
import { ReviewsPanel } from "@/components/clinic/reviews-panel";
import { TodayPanel } from "@/components/clinic/today-panel";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  formatSlotLong,
  isToday,
} from "@/lib/format";
import { DISCLAIMER } from "@/lib/labels";
import type {
  BookingStatus,
  ClinicBooking,
  ClinicProfile,
} from "@/lib/types";
import { cn } from "@/lib/utils";

type Tab = "inbox" | "today" | "reviews";

export function ClinicConsole({
  clinic,
  initialBookings,
  reviewLink,
}: {
  clinic: ClinicProfile;
  initialBookings: ClinicBooking[];
  reviewLink: string;
}) {
  const router = useRouter();
  const [tab, setTab] = React.useState<Tab>("inbox");
  const [bookings, setBookings] =
    React.useState<ClinicBooking[]>(initialBookings);
  const [logoutPending, startLogout] = React.useTransition();

  const pendingToday = bookings.filter(
    (booking) =>
      booking.status === "requested" && isToday(booking.created_at),
  ).length;
  const confirmedToday = bookings.filter(
    (booking) =>
      isToday(booking.slot) &&
      (booking.status === "confirmed" || booking.status === "rescheduled"),
  ).length;
  const requestedCount = bookings.filter(
    (booking) => booking.status === "requested",
  ).length;

  function onUpdated(
    id: string,
    status: BookingStatus,
    slot?: string,
  ) {
    setBookings((current) =>
      current.map((booking) => {
        if (booking.booking_id !== id) return booking;
        return {
          ...booking,
          status,
          slot: slot ?? booking.slot,
          doctor_note: slot
            ? booking.doctor_note.replace(
                /^Slot requested: .*$/m,
                `Slot requested: ${formatSlotLong(slot)}`,
              )
            : booking.doctor_note,
        };
      }),
    );
  }

  function logout() {
    startLogout(async () => {
      const result = await logoutAction();
      if (!result.ok) {
        toast.error("Could not sign out", {
          description: result.error.message,
        });
        return;
      }
      router.refresh();
    });
  }

  const tabs: Array<{ id: Tab; label: string; count: number }> = [
    { id: "inbox", label: "Inbox", count: requestedCount },
    { id: "today", label: "Today", count: confirmedToday },
    { id: "reviews", label: "Reviews", count: clinic.reviews.length },
  ];

  return (
    <div className="min-h-dvh bg-paper">
      <Toaster
        position="top-center"
        theme="light"
        toastOptions={{
          style: {
            background: "#ffffff",
            border: "1px solid #e7e5e0",
            color: "#141414",
            borderRadius: "10px",
            boxShadow: "0 1px 2px rgba(0,0,0,0.06)",
          },
        }}
      />
      <header className="border-b border-line bg-card">
        <div className="mx-auto max-w-5xl px-4 sm:px-5">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3 py-4">
            <div className="min-w-0">
              <Link
                href="/"
                className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
              >
                Tabiyat · clinic console
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <h1 className="truncate text-[19px] font-semibold leading-tight tracking-[-0.02em]">
                  {clinic.name}
                </h1>
                {clinic.is_demo ? (
                  <DemoChip label="demo data" />
                ) : (
                  <span className="rounded-full border border-[#cfe5e1] bg-accent-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.06em] text-accent-strong">
                    live
                  </span>
                )}
              </div>
              <p className="mt-0.5 truncate text-xs text-muted">
                {clinic.doctor.name} · {clinic.area}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-xs text-muted">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-full bg-accent"
                />
                <span className="font-semibold text-ink">{pendingToday}</span>
                requests today
              </span>
              <Link
                href={`/c/${clinic.slug || clinic.clinic_id}`}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                Public page
              </Link>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={logout}
                disabled={logoutPending}
              >
                {logoutPending ? "Signing out…" : "Sign out"}
              </Button>
            </div>
          </div>

          <div
            className="mt-1 inline-flex w-full max-w-md rounded-[10px] border border-line bg-paper p-1"
            role="tablist"
            aria-label="Clinic console sections"
          >
            {tabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`tab-${item.id}`}
                aria-selected={tab === item.id}
                aria-controls={`panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[7px] text-sm transition-colors",
                  tab === item.id
                    ? "bg-card font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
                    : "text-muted hover:text-ink",
                )}
              >
                {item.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                    tab === item.id
                      ? "bg-[#f1efe9] text-muted"
                      : "bg-transparent text-muted",
                  )}
                >
                  {item.count}
                </span>
              </button>
            ))}
          </div>
          <div className="h-4" />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-5 sm:py-8"
      >
        <div
          role="tabpanel"
          id={`panel-${tab}`}
          aria-labelledby={`tab-${tab}`}
        >
          {tab === "inbox" ? (
            <InboxPanel bookings={bookings} onUpdated={onUpdated} />
          ) : null}
          {tab === "today" ? <TodayPanel bookings={bookings} /> : null}
          {tab === "reviews" ? (
            <ReviewsPanel reviews={clinic.reviews} reviewLink={reviewLink} />
          ) : null}
        </div>

        <p className="mt-10 border-t border-line pt-4 text-xs leading-relaxed text-muted">
          {DISCLAIMER} Console actions update the request status and notify the
          patient on the originating channel. This demo stores no real patient
          data.
        </p>
      </main>
    </div>
  );
}

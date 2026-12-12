"use client";

import { DemoChip } from "@/components/demo-chip";
import { BookingCard } from "@/components/clinic/booking-card";
import type { BookingStatus, ClinicBooking } from "@/lib/types";

export function InboxPanel({
  bookings,
  onUpdated,
}: {
  bookings: ClinicBooking[];
  onUpdated: (
    id: string,
    status: BookingStatus,
    slot?: string,
  ) => void;
}) {
  const requested = bookings.filter(
    (booking) => booking.status === "requested",
  ).length;

  return (
    <section aria-labelledby="inbox-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2
              id="inbox-heading"
              className="text-xl font-semibold tracking-[-0.02em]"
            >
              Inbox
            </h2>
            <span className="rounded-full bg-[#f1efe9] px-2 py-0.5 text-xs font-medium text-muted">
              {requested} pending
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            Newest first. Confirm, reschedule or decline — the patient is
            notified.
          </p>
        </div>
        <DemoChip label="demo data" />
      </div>

      {bookings.length === 0 ? (
        <p className="mt-6 rounded-card border border-line bg-card p-5 text-sm leading-relaxed text-muted">
          New booking requests will appear here with the patient&apos;s words,
          a summary, and the full pre-visit note.
        </p>
      ) : (
        <div className="mt-5 space-y-3">
          {bookings.map((booking, index) => (
            <BookingCard
              key={booking.booking_id}
              booking={booking}
              onUpdated={onUpdated}
              defaultOpenNote={index === 0}
            />
          ))}
        </div>
      )}
    </section>
  );
}

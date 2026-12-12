"use client";

import { Clock3, MessageSquareText } from "lucide-react";

import { StatusPill } from "@/components/clinic/status-pill";
import { DemoChip } from "@/components/demo-chip";
import {
  formatDayHeading,
  formatTime,
  isToday,
  shortRef,
} from "@/lib/format";
import { channelLabel } from "@/lib/labels";
import type { ClinicBooking } from "@/lib/types";

export function TodayPanel({ bookings }: { bookings: ClinicBooking[] }) {
  const queue = bookings
    .filter(
      (booking) =>
        isToday(booking.slot) &&
        (booking.status === "confirmed" || booking.status === "rescheduled"),
    )
    .sort(
      (a, b) => new Date(a.slot).getTime() - new Date(b.slot).getTime(),
    );

  return (
    <section aria-labelledby="today-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="today-heading"
            className="text-xl font-semibold tracking-[-0.02em]"
          >
            Today
          </h2>
          <p className="mt-1 text-sm text-muted">
            Aaj · {formatDayHeading()} · all times IST
          </p>
        </div>
        <DemoChip label="demo data" />
      </div>

      {queue.length === 0 ? (
        <p className="mt-6 rounded-card border border-line bg-card p-5 text-sm leading-relaxed text-muted">
          Confirmed visits for today will appear here, sorted by time.
        </p>
      ) : (
        <div className="mt-5 overflow-hidden rounded-card border border-line bg-card">
          <div className="divide-y divide-line">
            {queue.map((booking) => (
              <div key={booking.booking_id} className="flex gap-4 p-4 sm:p-5">
                <div className="w-16 shrink-0">
                  <p className="font-mono text-sm font-medium text-ink">
                    {formatTime(booking.slot)}
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    {shortRef(booking.booking_id)}
                  </p>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-semibold">
                        {booking.patient_name || "Name not given"}
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                        <MessageSquareText aria-hidden="true" size={12} />
                        {channelLabel(booking.channel)}
                        <span aria-hidden="true">·</span>
                        <Clock3 aria-hidden="true" size={12} />
                        {booking.doctor_note
                          ? "Pre-visit note attached"
                          : "No note"}
                      </p>
                    </div>
                    <StatusPill status={booking.status} />
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                    “{booking.complaint || "Complaint not included."}”
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

import { ArrowUp } from "lucide-react";

import { ClinicCard } from "@/components/clinic-card";
import { getDemoLandingClinic } from "@/lib/demo-content";

export function PhoneMock() {
  const clinic = getDemoLandingClinic();

  return (
    <div className="mx-auto w-full max-w-[330px]">
      <div
        className="rounded-[34px] border border-[#d8d5ce] bg-[#e9e6df] p-[7px] shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
        aria-label="Static demo of a Tabiyat iMessage conversation"
      >
        <div className="overflow-hidden rounded-[28px] border border-line bg-[#f6f4ef]">
          <div className="border-b border-line bg-[#fbfaf7] px-4 pb-2.5 pt-3">
            <div className="mx-auto mb-2 h-1 w-16 rounded-full bg-[#d9d5cc]" />
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-semibold text-white">
                T
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold leading-tight">Tabiyat</p>
                <p className="text-[10px] leading-tight text-muted">
                  Bengaluru · demo conversation
                </p>
              </div>
              <span className="text-[10px] text-muted">6:04 PM</span>
            </div>
          </div>

          <div className="space-y-2 px-3 py-3">
            <p className="text-center text-[10px] text-muted">Today 6:04 PM</p>

            <div className="flex justify-end">
              <p className="max-w-[88%] rounded-[15px] rounded-br-[5px] bg-accent px-3 py-2 text-[12px] leading-snug text-white">
                stomach burning after eating, 4 days
              </p>
            </div>

            <div className="flex justify-start">
              <p className="max-w-[90%] rounded-[15px] rounded-bl-[5px] border border-line bg-white px-3 py-2 text-[12px] leading-snug text-ink">
                That needs a gastroenterologist. 3 options near you:
              </p>
            </div>

            <div className="flex justify-start">
              <div className="w-full rounded-[15px] rounded-bl-[5px] border border-line bg-white p-1.5">
                <ClinicCard clinic={clinic} variant="mini" />
              </div>
            </div>

            <div className="flex justify-start">
              <p className="max-w-[90%] rounded-[15px] rounded-bl-[5px] border border-line bg-white px-3 py-2 text-[12px] leading-snug text-ink">
                Reply <span className="font-semibold">1</span> and I&apos;ll send
                a request. You can change the slot.
              </p>
            </div>
          </div>

          <div className="border-t border-line bg-[#fbfaf7] px-3 py-2.5">
            <div className="flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5">
              <span className="flex-1 text-[11px] text-muted">Text Tabiyat</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent text-white">
                <ArrowUp aria-hidden="true" size={13} />
              </span>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-[11px] text-muted">
        Static demo. Real replies depend on the clinic&apos;s confirmation.
      </p>
    </div>
  );
}

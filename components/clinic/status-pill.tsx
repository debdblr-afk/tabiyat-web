import { Badge } from "@/components/ui/badge";
import { statusLabel } from "@/lib/labels";
import type { BookingStatus } from "@/lib/types";

export function StatusPill({ status }: { status: BookingStatus }) {
  if (status === "confirmed") {
    return <Badge variant="accent">{statusLabel(status)}</Badge>;
  }
  if (status === "requested") {
    return <Badge variant="amber">{statusLabel(status)}</Badge>;
  }
  if (status === "rescheduled") {
    return <Badge variant="outline">{statusLabel(status)}</Badge>;
  }
  return <Badge variant="muted">{statusLabel(status)}</Badge>;
}

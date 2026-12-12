export const IST = "Asia/Kolkata";

function dateKey(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: IST,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function timeLabel(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(date)
    .replace(/\s/g, "")
    .toLowerCase();
}

export function formatSlot(iso: string | null): string {
  if (!iso) return "Call to book";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Time to be confirmed";

  const today = new Date();
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
  const key = dateKey(date);

  if (key === dateKey(today)) return `Today ${timeLabel(date)}`;
  if (key === dateKey(tomorrow)) return `Tomorrow ${timeLabel(date)}`;

  const day = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
  return `${day}, ${timeLabel(date)}`;
}

export function formatSlotLong(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Time to be confirmed";
  const day = new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
  return `${day}, ${timeLabel(date)}`;
}

export function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return timeLabel(date);
}

export function formatDayHeading(value: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(value);
}

export function isToday(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return dateKey(date) === dateKey(new Date());
}

export function timeAgo(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const minutes = Math.max(
    0,
    Math.round((Date.now() - date.getTime()) / (60 * 1000)),
  );
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

export function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: IST,
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatFees(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDistance(km: number): string {
  return `${km.toFixed(1)} km`;
}

export function formatMoney(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function initials(name: string): string {
  return name
    .replace(/^Dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function shortRef(id: string): string {
  const tail = id.replace(/[^a-zA-Z0-9]/g, "").slice(-6).toUpperCase();
  return `BK-${tail || "000000"}`;
}

export function starValue(reviewQuality: number): string {
  const value = Math.min(5, Math.max(1, reviewQuality * 5));
  return value.toFixed(1);
}

export function sentenceCase(value: string): string {
  if (!value) return value;
  return value[0].toUpperCase() + value.slice(1);
}

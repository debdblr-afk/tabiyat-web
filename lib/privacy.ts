import "server-only";

import { createHash, randomUUID } from "node:crypto";

export function hashPhone(phone?: string | null): string {
  const salt = process.env.PHONE_SALT ?? "tabiyat-demo-phone-salt";
  const value = phone?.trim()
    ? phone.replace(/[^\d+]/g, "")
    : `anonymous_${randomUUID()}`;
  return `sha256:${createHash("sha256").update(`${salt}:${value}`).digest("hex")}`;
}

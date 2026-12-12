import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

import type { ClinicUser } from "@/lib/auth";

const COOKIE = "tabiyat_clinic";
const SECRET = process.env.SESSION_SECRET ?? "tabiyat-demo-session-secret";
const MAX_AGE = 60 * 60 * 8;

export type ClinicSession = {
  email: string;
  clinicId: string;
  slug: string;
  name: string;
};

function sign(value: string): string {
  return createHmac("sha256", SECRET).update(value).digest("base64url");
}

function encode(session: ClinicSession): string {
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

function decode(value: string): ClinicSession | null {
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as ClinicSession;
    if (!parsed?.clinicId || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setClinicSession(user: ClinicUser) {
  const store = await cookies();
  store.set(
    COOKIE,
    encode({
      email: user.email,
      clinicId: user.clinicId,
      slug: user.slug,
      name: user.name,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
      secure: process.env.NODE_ENV === "production",
    },
  );
}

export async function getClinicSession(): Promise<ClinicSession | null> {
  const store = await cookies();
  const value = store.get(COOKIE)?.value;
  if (!value) return null;
  return decode(value);
}

export async function clearClinicSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

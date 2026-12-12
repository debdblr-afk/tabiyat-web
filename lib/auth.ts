import "server-only";

export type ClinicUser = {
  email: string;
  code: string;
  clinicId: string;
  slug: string;
  name: string;
};

// Seeded demo login. This is a hard-coded map, not an auth system.
export const CLINIC_USERS: Record<string, ClinicUser> = {
  "clinic@demo.in": {
    email: "clinic@demo.in",
    code: "123456",
    // The core seed uses cl_001 for Sunrise; fixtures alias it to cl_sunrise.
    clinicId: "cl_001",
    slug: "sunrise-gastro-general",
    name: "Sunrise Gastro & General",
  },
};

export function findClinicUser(email: string, code: string): ClinicUser | null {
  const user = CLINIC_USERS[email.trim().toLowerCase()];
  if (!user) return null;
  if (user.code !== code.trim()) return null;
  return user;
}

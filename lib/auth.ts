import { createHmac, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "dash_session";

export function passwordConfigured(): boolean {
  return Boolean(process.env.DASHBOARD_PASSWORD);
}

export function sessionToken(): string | null {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) return null;
  const secret = process.env.SESSION_SECRET || password;
  return createHmac("sha256", secret).update(`dash:${password}`).digest("hex");
}

export function tokensMatch(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function passwordMatches(input: string): boolean {
  const expected = process.env.DASHBOARD_PASSWORD;
  if (!expected) return false;
  const left = createHmac("sha256", "pw").update(input).digest();
  const right = createHmac("sha256", "pw").update(expected).digest();
  return timingSafeEqual(left, right);
}

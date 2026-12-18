import { cookies } from "next/headers";
import { SESSION_COOKIE, sessionToken, tokensMatch } from "@/lib/auth";

export async function isSignedIn(): Promise<boolean> {
  const expected = sessionToken();
  if (!expected) return false;
  const store = await cookies();
  const value = store.get(SESSION_COOKIE)?.value;
  if (!value) return false;
  return tokensMatch(value, expected);
}

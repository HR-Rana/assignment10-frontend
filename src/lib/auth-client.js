import { createAuthClient } from "better-auth/react";

/**
 * BetterAuth browser client. Uses the current origin so requests pass through the
 * Next.js `/api/*` rewrite and cookies remain first-party in every environment.
 */
export const authClient = createAuthClient();

/**
 * BetterAuth's JWT plugin exposes GET /api/auth/token which returns `{ token }` for the
 * current cookie session. Express verifies this JWT locally (JWKS) on every API call.
 */
export async function fetchJwtToken() {
  try {
    const response = await fetch("/api/auth/token", {
      method: "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const data = await response.json().catch(() => null);
    return data?.token || null;
  } catch {
    return null;
  }
}

export function authErrorMessage(error, fallback = "Something went wrong. Please try again.") {
  if (!error) return fallback;
  const message = error.message || error.error?.message || "";
  if (/invalid email or password/i.test(message)) return "Incorrect email or password. Please try again.";
  if (/user already exists|already exists/i.test(message)) return "An account with this email already exists. Try logging in instead.";
  if (/password too short/i.test(message)) return "Password must be at least 6 characters long.";
  return message || fallback;
}

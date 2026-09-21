import { NextRequest } from "next/server";

/**
 * Lightweight reviewer authentication.
 *
 * There is no user database in this app yet, so reviewers are identified by
 * a hardcoded allowlist of email addresses (REVIEWER_EMAILS env var). A
 * successful login gets a signed, httpOnly cookie — not a password, and not
 * a full session store. The signature (HMAC-SHA256, via Web Crypto so this
 * works in both the Node and Edge runtimes) is what stops someone from
 * forging or editing the cookie by hand.
 */

const COOKIE_NAME = "sentinelux_reviewer";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export const REVIEWER_COOKIE_NAME = COOKIE_NAME;
export const REVIEWER_SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;

function getSecret(): string {
  const secret = process.env.REVIEWER_SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "REVIEWER_SESSION_SECRET must be set to a long random value (e.g. `openssl rand -hex 32`)."
    );
  }
  return secret;
}

function getAllowlist(): Set<string> {
  const raw = process.env.REVIEWER_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map(email => email.trim().toLowerCase())
      .filter(Boolean)
  );
}

export function isAllowedReviewerEmail(email: string): boolean {
  return getAllowlist().has(email.trim().toLowerCase());
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  bytes.forEach(byte => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(value.length + ((4 - (value.length % 4)) % 4), "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, char => char.charCodeAt(0));
}

async function hmacKey(): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(getSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function sign(payload: string): Promise<string> {
  const key = await hmacKey();
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

/** Constant-time string compare so signature checks don't leak timing information. */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

export async function createReviewerSession(email: string): Promise<string> {
  const payload = JSON.stringify({
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  });
  const encodedPayload = toBase64Url(new TextEncoder().encode(payload));
  const signature = await sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

/** Verifies a raw cookie token and returns the reviewer's email, or null if invalid/expired/not allowlisted. */
export async function verifyReviewerToken(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSignature = await sign(encodedPayload);
  if (!timingSafeEqual(expectedSignature, signature)) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encodedPayload))) as {
      email?: string;
      exp?: number;
    };
    if (typeof payload.email !== "string" || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    // Re-check the allowlist at verify time too, not just at login time, so
    // removing someone from REVIEWER_EMAILS revokes access immediately.
    if (!isAllowedReviewerEmail(payload.email)) return null;
    return payload.email;
  } catch {
    return null;
  }
}

export async function getReviewerFromRequest(request: NextRequest): Promise<string | null> {
  return verifyReviewerToken(request.cookies.get(COOKIE_NAME)?.value);
}

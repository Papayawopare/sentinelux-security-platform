import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";

/**
 * User session cookies use the exact same signed-cookie technique as
 * lib/reviewer-auth.ts, deliberately kept as a separate module with its own
 * secret and cookie name. A leaked/forged reviewer cookie should never grant
 * regular user access, and vice versa — the two systems shouldn't be able
 * to affect each other even if one secret were ever compromised.
 */

const SESSION_COOKIE_NAME = "sentinelux_user_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const USER_SESSION_COOKIE_NAME = SESSION_COOKIE_NAME;
export const USER_SESSION_MAX_AGE_SECONDS = SESSION_TTL_MS / 1000;

const BCRYPT_ROUNDS = 12;
const MIN_PASSWORD_LENGTH = 8;

export function isValidPassword(password: unknown): password is string {
  return typeof password === "string" && password.length >= MIN_PASSWORD_LENGTH && password.length <= 200;
}

export function isValidEmail(email: unknown): email is string {
  return typeof email === "string" && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= 200;
}

export const MIN_SIGNUP_AGE = 16;

function calculateAge(dob: Date, on: Date = new Date()): number {
  let age = on.getFullYear() - dob.getFullYear();
  const monthDiff = on.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && on.getDate() < dob.getDate())) age -= 1;
  return age;
}

/** Returns a valid Date if the value is a real date, not in the future, and meets MIN_SIGNUP_AGE — otherwise null. */
export function isValidDateOfBirth(value: unknown): Date | null {
  if (typeof value !== "string" || !value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const now = new Date();
  if (date > now) return null;
  const age = calculateAge(date, now);
  if (age < MIN_SIGNUP_AGE || age > 120) return null;
  return date;
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("SESSION_SECRET must be set to a long random value (e.g. `openssl rand -hex 32`).");
  }
  return secret;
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

async function hmacKey(secret: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

async function sign(payload: string): Promise<string> {
  const key = await hmacKey(getSessionSecret());
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload));
  return toBase64Url(new Uint8Array(signature));
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

export async function createUserSession(userId: string): Promise<string> {
  const payload = JSON.stringify({ userId, exp: Date.now() + SESSION_TTL_MS });
  const encodedPayload = toBase64Url(new TextEncoder().encode(payload));
  const signature = await sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export async function verifyUserSessionToken(token: string | undefined | null): Promise<string | null> {
  if (!token) return null;
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSignature = await sign(encodedPayload);
  if (!timingSafeEqual(expectedSignature, signature)) return null;

  try {
    const payload = JSON.parse(new TextDecoder().decode(fromBase64Url(encodedPayload))) as {
      userId?: string;
      exp?: number;
    };
    if (typeof payload.userId !== "string" || typeof payload.exp !== "number") return null;
    if (payload.exp < Date.now()) return null;
    return payload.userId;
  } catch {
    return null;
  }
}

export async function getUserIdFromRequest(request: NextRequest): Promise<string | null> {
  return verifyUserSessionToken(request.cookies.get(SESSION_COOKIE_NAME)?.value);
}

/** SHA-256 hash of an email-verification (or password-reset) token, for storing/looking it up without ever keeping the raw value. */
export async function hashVerificationToken(rawToken: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(rawToken));
  return toBase64Url(new Uint8Array(digest));
}

export function newRawVerificationToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

// Password-reset tokens use the exact same hashing scheme as email
// verification — a separate name is kept just for readability at call sites.
export const hashPasswordResetToken = hashVerificationToken;
export const newRawPasswordResetToken = newRawVerificationToken;

export function isValidGender(value: unknown, allowed: readonly string[]): value is string {
  return typeof value === "string" && allowed.includes(value);
}

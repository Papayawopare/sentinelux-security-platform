import { NextRequest, NextResponse } from "next/server";
import { audit, rateLimit } from "@/lib/safety";
import {
  createReviewerSession,
  isAllowedReviewerEmail,
  REVIEWER_COOKIE_NAME,
  REVIEWER_SESSION_MAX_AGE_SECONDS,
} from "@/lib/reviewer-auth";

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`reviewer-login:${client}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many login attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = typeof body?.email === "string" ? body.email.trim() : "";

  // Deliberately generic: never reveal whether the email was close to a
  // match, just that this specific attempt didn't work.
  if (!email || !isAllowedReviewerEmail(email)) {
    audit("reviewer_login_failed", "reviewer-portal", { email: email || "(none provided)" });
    return NextResponse.json({ error: "Invalid credentials." }, { status: 403 });
  }

  const token = await createReviewerSession(email);
  audit("reviewer_login", "reviewer-portal", { email: email.toLowerCase() });

  const response = NextResponse.json({ status: "ok", email: email.toLowerCase() });
  response.cookies.set(REVIEWER_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: REVIEWER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

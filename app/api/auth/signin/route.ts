import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import {
  createUserSession,
  isValidEmail,
  normaliseEmail,
  USER_SESSION_COOKIE_NAME,
  USER_SESSION_MAX_AGE_SECONDS,
  verifyPassword,
} from "@/lib/user-auth";

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`signin:${client}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many sign-in attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  if (!isValidEmail(body?.email) || typeof body?.password !== "string") {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const email = normaliseEmail(body.email);
  const user = await prisma.user.findUnique({ where: { email } });

  // Same generic error whether the account doesn't exist, the password is
  // wrong, or the email isn't verified yet — never reveal which case it is,
  // except for the verified check, where telling them is the whole point of
  // the flow (they need to know to go check their inbox).
  if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  if (!user.emailVerified) {
    return NextResponse.json(
      { error: "Please verify your email before signing in. Check your inbox, or request a new link." },
      { status: 403 }
    );
  }

  const token = await createUserSession(user.id);
  const response = NextResponse.json({ status: "ok", email: user.email });
  response.cookies.set(USER_SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: USER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mail";
import {
  hashPassword,
  hashVerificationToken,
  isValidEmail,
  isValidPassword,
  newRawVerificationToken,
  normaliseEmail,
} from "@/lib/user-auth";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`signup:${client}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many sign-up attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown; password?: unknown } | null;
  if (!isValidEmail(body?.email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!isValidPassword(body?.password)) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const email = normaliseEmail(body.email);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    // Deliberately generic — don't confirm or deny whether an email is
    // already registered to avoid leaking account existence.
    return NextResponse.json(
      { status: "ok", message: "If that email isn't already registered, check your inbox for a verification link." },
      { status: 202 }
    );
  }

  const passwordHash = await hashPassword(body.password);
  const user = await prisma.user.create({ data: { email, passwordHash } });

  const rawToken = newRawVerificationToken();
  const tokenHash = await hashVerificationToken(rawToken);
  await prisma.verificationToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS) },
  });

  const verifyUrl = new URL(`/api/auth/verify?token=${encodeURIComponent(rawToken)}`, request.nextUrl.origin).toString();

  try {
    await sendVerificationEmail(email, verifyUrl);
  } catch {
    // The account still exists — don't leave the person stuck with no way
    // forward if the email provider hiccups.
    return NextResponse.json(
      { status: "ok", message: "Account created, but the verification email couldn't be sent. Use \"resend verification email\" on the sign-in page." },
      { status: 202 }
    );
  }

  return NextResponse.json(
    { status: "ok", message: "Check your email for a verification link to finish creating your account." },
    { status: 202 }
  );
}

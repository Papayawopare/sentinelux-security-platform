import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mail";
import { GENDER_OPTIONS } from "@/lib/options";
import {
  hashPassword,
  hashVerificationToken,
  isNonEmptyString,
  isValidDateOfBirth,
  isValidEmail,
  isValidGender,
  isValidPassword,
  MIN_SIGNUP_AGE,
  newRawVerificationToken,
  normaliseEmail,
} from "@/lib/user-auth";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

async function issueVerificationToken(userId: string, email: string, origin: string) {
  await prisma.verificationToken.deleteMany({ where: { userId } });
  const rawToken = newRawVerificationToken();
  const tokenHash = await hashVerificationToken(rawToken);
  await prisma.verificationToken.create({
    data: { userId, tokenHash, expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS) },
  });
  const verifyUrl = new URL(`/api/auth/verify?token=${encodeURIComponent(rawToken)}`, origin).toString();
  await sendVerificationEmail(email, verifyUrl);
}

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`signup:${client}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many sign-up attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    password?: unknown;
    firstName?: unknown;
    middleName?: unknown;
    lastName?: unknown;
    gender?: unknown;
    countryOfResidence?: unknown;
    nationality?: unknown;
    dateOfBirth?: unknown;
    occupation?: unknown;
    organisation?: unknown;
  } | null;

  if (!isValidEmail(body?.email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!isValidPassword(body?.password)) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.firstName)) {
    return NextResponse.json({ error: "Enter your first name." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.lastName)) {
    return NextResponse.json({ error: "Enter your last name." }, { status: 400 });
  }
  const middleName = typeof body?.middleName === "string" ? body.middleName.trim() : "";
  if (!isValidGender(body?.gender, GENDER_OPTIONS)) {
    return NextResponse.json({ error: "Select a gender option." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.countryOfResidence)) {
    return NextResponse.json({ error: "Select your country of residence." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.nationality)) {
    return NextResponse.json({ error: "Select your nationality." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.occupation)) {
    return NextResponse.json({ error: "Enter your occupation." }, { status: 400 });
  }
  if (!isNonEmptyString(body?.organisation)) {
    return NextResponse.json({ error: "Enter your organisation or business name." }, { status: 400 });
  }
  const dateOfBirth = isValidDateOfBirth(body?.dateOfBirth);
  if (!dateOfBirth) {
    return NextResponse.json(
      { error: `Enter a valid date of birth. You must be at least ${MIN_SIGNUP_AGE} years old to sign up.` },
      { status: 400 }
    );
  }

  const email = normaliseEmail(body.email);
  const genericPending = NextResponse.json(
    { status: "ok", message: "If that email isn't already registered, check your inbox for a verification link." },
    { status: 202 }
  );
  const genericSent = NextResponse.json(
    { status: "ok", message: "Check your email for a verification link to finish creating your account." },
    { status: 202 }
  );

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    if (existing.emailVerified) {
      return genericPending;
    }
    try {
      await issueVerificationToken(existing.id, existing.email, request.nextUrl.origin);
    } catch {
      return NextResponse.json(
        { status: "ok", message: "Account found, but the verification email couldn't be sent. Use \"resend verification email\" on the sign-in page." },
        { status: 202 }
      );
    }
    return genericSent;
  }

  const passwordHash = await hashPassword(body.password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      firstName: body.firstName.trim(),
      middleName: middleName || null,
      lastName: body.lastName.trim(),
      gender: body.gender,
      countryOfResidence: body.countryOfResidence.trim(),
      nationality: body.nationality.trim(),
      dateOfBirth,
      occupation: body.occupation.trim(),
      organisation: body.organisation.trim(),
    },
  });

  try {
    await issueVerificationToken(user.id, user.email, request.nextUrl.origin);
  } catch {
    return NextResponse.json(
      { status: "ok", message: "Account created, but the verification email couldn't be sent. Use \"resend verification email\" on the sign-in page." },
      { status: 202 }
    );
  }

  return genericSent;
}

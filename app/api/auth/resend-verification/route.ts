import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/mail";
import { hashVerificationToken, isValidEmail, newRawVerificationToken, normaliseEmail } from "@/lib/user-auth";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`resend-verify:${client}`, 3, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const generic = NextResponse.json(
    { status: "ok", message: "If that email has a pending account, a new verification link is on its way." },
    { status: 202 }
  );

  if (!isValidEmail(body?.email)) return generic;
  const email = normaliseEmail(body.email);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.emailVerified) return generic; // don't confirm/deny account existence either way

  await prisma.verificationToken.deleteMany({ where: { userId: user.id } });
  const rawToken = newRawVerificationToken();
  const tokenHash = await hashVerificationToken(rawToken);
  await prisma.verificationToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + VERIFICATION_TTL_MS) },
  });

  const verifyUrl = new URL(`/api/auth/verify?token=${encodeURIComponent(rawToken)}`, request.nextUrl.origin).toString();
  await sendVerificationEmail(email, verifyUrl).catch(() => {});

  return generic;
}

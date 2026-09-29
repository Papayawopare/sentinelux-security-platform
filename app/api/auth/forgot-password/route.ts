import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/mail";
import { hashPasswordResetToken, isValidEmail, newRawPasswordResetToken, normaliseEmail } from "@/lib/user-auth";

const RESET_TTL_MS = 60 * 60 * 1000; // 1 hour — shorter than email verification, since this grants a password change

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`forgot-password:${client}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const generic = NextResponse.json(
    { status: "ok", message: "If that email has an account, a password reset link is on its way." },
    { status: 202 }
  );

  if (!isValidEmail(body?.email)) return generic;
  const email = normaliseEmail(body.email);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return generic; // never reveal whether the account exists

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
  const rawToken = newRawPasswordResetToken();
  const tokenHash = await hashPasswordResetToken(rawToken);
  await prisma.passwordResetToken.create({
    data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + RESET_TTL_MS) },
  });

  const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(rawToken)}`, request.nextUrl.origin).toString();
  await sendPasswordResetEmail(email, resetUrl).catch(() => {});

  return generic;
}

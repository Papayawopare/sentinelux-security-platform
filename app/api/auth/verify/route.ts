import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createUserSession, hashVerificationToken, USER_SESSION_COOKIE_NAME, USER_SESSION_MAX_AGE_SECONDS } from "@/lib/user-auth";

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token");
  const resultUrl = (status: "success" | "invalid" | "expired") =>
    new URL(`/verify?status=${status}`, request.nextUrl.origin);

  if (!token) {
    return NextResponse.redirect(resultUrl("invalid"));
  }

  const tokenHash = await hashVerificationToken(token);
  const record = await prisma.verificationToken.findUnique({ where: { tokenHash } });

  if (!record) {
    return NextResponse.redirect(resultUrl("invalid"));
  }
  if (record.expiresAt < new Date()) {
    await prisma.verificationToken.delete({ where: { id: record.id } }).catch(() => {});
    return NextResponse.redirect(resultUrl("expired"));
  }

  // Deliberately NOT deleting the token here. Email providers and security
  // software (AVG, Outlook Safe Links, corporate scanners, etc.) commonly
  // "pre-visit" links in emails to check them for phishing before a person
  // ever clicks — which would silently burn a strictly single-use token
  // before the real click happens. Marking emailVerified is idempotent, so
  // letting the token work repeatedly until it naturally expires (24h) is
  // safe and avoids that entire class of false failures.
  const user = await prisma.user.update({
    where: { id: record.userId },
    data: { emailVerified: true },
  });

  const sessionToken = await createUserSession(user.id);
  const response = NextResponse.redirect(resultUrl("success"));
  response.cookies.set(USER_SESSION_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: USER_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

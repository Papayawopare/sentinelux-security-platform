import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/safety";
import { prisma } from "@/lib/prisma";
import { hashPassword, hashPasswordResetToken, isValidPassword } from "@/lib/user-auth";

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`reset-password:${client}`, 8, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  const body = (await request.json().catch(() => null)) as { token?: unknown; password?: unknown } | null;
  const token = typeof body?.token === "string" ? body.token : "";
  if (!token) {
    return NextResponse.json({ error: "This reset link is invalid." }, { status: 400 });
  }
  if (!isValidPassword(body?.password)) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const tokenHash = await hashPasswordResetToken(token);
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });

  if (!record) {
    return NextResponse.json({ error: "This reset link is invalid or has already been used." }, { status: 400 });
  }
  if (record.expiresAt < new Date()) {
    await prisma.passwordResetToken.delete({ where: { id: record.id } }).catch(() => {});
    return NextResponse.json({ error: "This reset link has expired. Request a new one." }, { status: 400 });
  }

  const passwordHash = await hashPassword(body.password);
  await prisma.user.update({ where: { id: record.userId }, data: { passwordHash } });

  // Unlike email verification links, this one performs a sensitive action
  // (changing the password) only via an explicit form POST, never a bare
  // link click — so there's no email-prefetch risk here, and the token
  // should be fully single-use.
  await prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } });

  return NextResponse.json({ status: "ok", message: "Your password has been reset. You can now sign in." });
}

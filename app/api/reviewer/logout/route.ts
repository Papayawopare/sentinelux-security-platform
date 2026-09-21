import { NextResponse } from "next/server";
import { REVIEWER_COOKIE_NAME } from "@/lib/reviewer-auth";

export async function POST() {
  const response = NextResponse.json({ status: "ok" });
  response.cookies.set(REVIEWER_COOKIE_NAME, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}

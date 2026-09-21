import { NextResponse } from "next/server";
import { USER_SESSION_COOKIE_NAME } from "@/lib/user-auth";

export async function POST() {
  const response = NextResponse.json({ status: "ok" });
  response.cookies.set(USER_SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return response;
}

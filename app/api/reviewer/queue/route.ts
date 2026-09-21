import { NextRequest, NextResponse } from "next/server";
import { getReviewerFromRequest } from "@/lib/reviewer-auth";

export async function GET(request: NextRequest) {
  const email = await getReviewerFromRequest(request);
  if (!email) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  return NextResponse.json({ email });
}

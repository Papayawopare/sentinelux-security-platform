import { NextRequest, NextResponse } from "next/server";
import { getReviewerFromRequest } from "@/lib/reviewer-auth";
import { store } from "@/lib/safety";

export async function GET(request: NextRequest) {
  const reviewer = await getReviewerFromRequest(request);
  if (!reviewer) return NextResponse.json({ error: "Reviewer authentication required." }, { status: 401 });

  const pending = Array.from(store.verifications.values())
    .filter(v => v.method === "business_registration" && v.status === "under_review")
    .sort((a, b) => (a.evidenceReceivedAt ?? a.createdAt).localeCompare(b.evidenceReceivedAt ?? b.createdAt))
    .map(v => ({
      id: v.id,
      domain: v.domain,
      createdAt: v.createdAt,
      expiresAt: v.expiresAt,
      evidenceFileType: v.evidenceFileType ?? null,
      evidenceSize: v.evidenceSize ?? null,
      evidenceReceivedAt: v.evidenceReceivedAt ?? null,
    }));

  return NextResponse.json({ reviewer, email: reviewer, pending });
}


import { NextRequest, NextResponse } from "next/server";
import { audit, rateLimit, store } from "@/lib/safety";
import { getReviewerFromRequest } from "@/lib/reviewer-auth";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const reviewer = await getReviewerFromRequest(request);
  if (!reviewer) return NextResponse.json({ error: "Reviewer authentication required." }, { status: 401 });

  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`review:${client}`, 20, 60_000)) {
    return NextResponse.json({ error: "Too many review actions. Please wait a minute." }, { status: 429 });
  }

  const { id } = await params;
  const verification = store.verifications.get(id);
  if (!verification || verification.method !== "business_registration") {
    return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
  }
  if (verification.status !== "under_review") {
    return NextResponse.json(
      { error: `This request is already "${verification.status}" and cannot be reviewed again.` },
      { status: 409 }
    );
  }

  const body = (await request.json().catch(() => null)) as { decision?: unknown; reason?: unknown } | null;
  const decision = body?.decision;
  if (decision !== "approve" && decision !== "reject") {
    return NextResponse.json({ error: '"decision" must be "approve" or "reject".' }, { status: 400 });
  }
  const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 500) : undefined;

  verification.reviewedBy = reviewer;
  verification.reviewedAt = new Date().toISOString();

  if (decision === "approve") {
    verification.status = "verified";
    verification.verifiedAt = verification.reviewedAt;
    store.allowlist.add(verification.domain);
    audit("verification_approved", verification.domain, { verificationId: verification.id, reviewer });
    return NextResponse.json({ status: "verified", domain: verification.domain, allowlisted: true, next: "/api/scans" });
  }

  verification.status = "rejected";
  verification.rejectionReason = reason;
  audit("verification_rejected", verification.domain, {
    verificationId: verification.id,
    reviewer,
    ...(reason ? { reason } : {}),
  });
  return NextResponse.json({ status: "rejected", domain: verification.domain, reason: reason ?? null });
}

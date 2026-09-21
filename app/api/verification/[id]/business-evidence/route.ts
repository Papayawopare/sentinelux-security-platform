import { NextRequest, NextResponse } from "next/server";
import { audit, rateLimit, store } from "@/lib/safety";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`evidence:${client}`, 3, 60_000)) return NextResponse.json({ error: "Too many upload attempts. Please wait a minute." }, { status: 429 });
  const { id } = await params; const verification = store.verifications.get(id);
  if (!verification || verification.method !== "business_registration") return NextResponse.json({ error: "Business verification request not found." }, { status: 404 });
  const form = await request.formData(); const evidence = form.get("evidence");
  if (!(evidence instanceof File) || evidence.size === 0 || evidence.size > 10_000_000 || !["application/pdf", "image/png", "image/jpeg"].includes(evidence.type)) return NextResponse.json({ error: "Upload a PDF, PNG, or JPEG business registration document no larger than 10 MB." }, { status: 400 });
  // A production deployment stores encrypted evidence in private object storage, malware-scans it, and grants reviewer-only access. This starter retains no file bytes.
  verification.status = "under_review";
  verification.evidenceFileType = evidence.type;
  verification.evidenceSize = evidence.size;
  verification.evidenceReceivedAt = new Date().toISOString();
  audit("business_evidence_received", verification.domain, { verificationId: id, fileType: evidence.type, size: evidence.size });
  return NextResponse.json({ status: "under_review", message: "Evidence received. A reviewer must approve it before scanning is available." }, { status: 202 });
}

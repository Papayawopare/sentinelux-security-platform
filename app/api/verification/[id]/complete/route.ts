import { NextRequest, NextResponse } from "next/server";
import { audit, rateLimit, store, verifyDns, verifyFile } from "@/lib/safety";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const verification = store.verifications.get(id);
  if (!verification) return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
  return NextResponse.json({
    id: verification.id,
    domain: verification.domain,
    method: verification.method,
    status: verification.status,
    verified: verification.status === "verified",
    rejectionReason: verification.rejectionReason,
  });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`complete:${client}`, 10, 60_000)) return NextResponse.json({ error: "Too many confirmation attempts. Please wait a minute." }, { status: 429 });
  const { id } = await params; const verification = store.verifications.get(id);
  if (!verification) return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
  if (new Date(verification.expiresAt) < new Date()) { verification.status = "expired"; return NextResponse.json({ error: "This verification request has expired." }, { status: 410 }); }

  if (verification.status === "verified") {
    store.allowlist.add(verification.domain);
    return NextResponse.json({ status: "verified", domain: verification.domain, allowlisted: true, next: "/api/scans" });
  }

  if (verification.status === "rejected") {
    return NextResponse.json({ status: "rejected", message: verification.rejectionReason ?? "This business verification was rejected by a reviewer." }, { status: 403 });
  }

  if (verification.method === "business_registration") {
    return NextResponse.json({ status: "under_review", message: "Business evidence is under review. An allowlisted reviewer must approve it at /reviewer before scanning is available." }, { status: 202 });
  }

  const matched = verification.method === "dns_txt" ? await verifyDns(verification.domain, verification.token) : await verifyFile(verification.domain, verification.token);
  if (!matched) return NextResponse.json({ status: "pending", message: "We could not confirm the ownership proof yet. Check the exact record or file content and try again." }, { status: 202 });
  verification.status = "verified"; verification.verifiedAt = new Date().toISOString(); store.allowlist.add(verification.domain); audit("verification_completed", verification.domain, { verificationId: verification.id, method: verification.method });
  return NextResponse.json({ status: "verified", domain: verification.domain, allowlisted: true, next: "/api/scans" });
}


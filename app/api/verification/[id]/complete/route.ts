import { NextRequest, NextResponse } from "next/server";
import { audit, rateLimit, store, verifyDns, verifyFile } from "@/lib/safety";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`complete:${client}`, 5, 60_000)) return NextResponse.json({ error: "Too many confirmation attempts. Please wait a minute." }, { status: 429 });
  const { id } = await params; const verification = store.verifications.get(id);
  if (!verification) return NextResponse.json({ error: "Verification request not found." }, { status: 404 });
  if (new Date(verification.expiresAt) < new Date()) { verification.status = "expired"; return NextResponse.json({ error: "This verification request has expired." }, { status: 410 }); }
  if (verification.method === "business_registration") return NextResponse.json({ status: "under_review", message: "Business evidence requires a reviewer decision before the domain is allowlisted." }, { status: 202 });
  const matched = verification.method === "dns_txt" ? await verifyDns(verification.domain, verification.token) : await verifyFile(verification.domain, verification.token);
  if (!matched) return NextResponse.json({ status: "pending", message: "We could not confirm the ownership proof yet. Check the exact record or file content and try again." }, { status: 202 });
  verification.status = "verified"; verification.verifiedAt = new Date().toISOString(); store.allowlist.add(verification.domain); audit("verification_completed", verification.domain, { verificationId: verification.id, method: verification.method });
  return NextResponse.json({ status: "verified", domain: verification.domain, allowlisted: true, next: "/api/scans" });
}

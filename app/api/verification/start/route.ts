import { NextRequest, NextResponse } from "next/server";
import { audit, CONSENT_VERSION, expiresAt, newToken, normaliseDomain, rateLimit, store, type ConsentRecord, type DomainVerification, type VerificationMethod } from "@/lib/safety";
import { randomUUID } from "node:crypto";

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`verification:${client}`, 4, 60_000)) return NextResponse.json({ error: "Too many verification requests. Please wait a minute." }, { status: 429 });
  const body = await request.json().catch(() => null) as { domain?: unknown; method?: unknown; consent?: unknown } | null;
  const domain = normaliseDomain(body?.domain);
  const method = body?.method;
  if (!domain || !["dns_txt", "file", "business_registration"].includes(String(method))) return NextResponse.json({ error: "Provide a valid domain and verification method." }, { status: 400 });
  if (body?.consent !== true) return NextResponse.json({ error: "Explicit owner or authorised-representative consent is required." }, { status: 403 });
  const consent: ConsentRecord = { id: randomUUID(), domain, version: CONSENT_VERSION, acceptedAt: new Date().toISOString(), purpose: "Public-facing, non-invasive website safety report" };
  const verification: DomainVerification = { id: randomUUID(), domain, method: method as VerificationMethod, token: newToken(), status: method === "business_registration" ? "under_review" : "pending", createdAt: new Date().toISOString(), expiresAt: expiresAt(), consentId: consent.id };
  store.consents.set(consent.id, consent); store.verifications.set(verification.id, verification);
  audit("consent_recorded", domain, { consentId: consent.id, version: consent.version }); audit("verification_started", domain, { verificationId: verification.id, method: verification.method });
  const instruction = verification.method === "dns_txt" ? { record: `_sentinelux.${domain}`, value: `sentinelux-verification=${verification.token}` } : verification.method === "file" ? { path: `https://${domain}/.well-known/sentinelux-verification.txt`, content: verification.token } : { acceptedTypes: ["application/pdf", "image/png", "image/jpeg"], maxBytes: 10_000_000 };
  return NextResponse.json({ verificationId: verification.id, domain, method: verification.method, status: verification.status, expiresAt: verification.expiresAt, instruction, retention: { reportDays: 30, verificationDays: 30, note: "Records are kept only for verification, audit, and report access, then scheduled for deletion." } }, { status: 201 });
}

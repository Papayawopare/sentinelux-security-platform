import { NextRequest, NextResponse } from "next/server";
import { audit, normaliseDomain, rateLimit, safePublicScan, store } from "@/lib/safety";

export async function POST(request: NextRequest) {
  const client = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
  if (!rateLimit(`scan:${client}`, 2, 60_000)) return NextResponse.json({ error: "Safe checks are limited to two per minute. Please wait before retrying." }, { status: 429 });
  const body = await request.json().catch(() => null) as { domain?: unknown; verificationId?: unknown; confirmPublicOnly?: unknown } | null;
  const domain = normaliseDomain(body?.domain); const verification = typeof body?.verificationId === "string" ? store.verifications.get(body.verificationId) : undefined;
  if (!domain || !verification || verification.domain !== domain || verification.status !== "verified" || !store.allowlist.has(domain)) { if (domain) audit("scan_blocked", domain, { reason: "verification_or_allowlist_missing" }); return NextResponse.json({ error: "This domain must complete ownership verification before a safe check can run." }, { status: 403 }); }
  if (body?.confirmPublicOnly !== true) return NextResponse.json({ error: "Confirm that you want a public-facing, non-invasive check." }, { status: 400 });
  audit("scan_requested", domain, { verificationId: verification.id });
  try { return NextResponse.json(await safePublicScan(domain), { status: 201 }); }
  catch (error) { const code = error instanceof Error ? error.message : "SCAN_FAILED"; return NextResponse.json({ error: code === "DOMAIN_NOT_PUBLIC" ? "The verified domain does not resolve to a public address." : "The safe check could not be completed." }, { status: 422 }); }
}

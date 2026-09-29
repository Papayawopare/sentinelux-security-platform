import { NextRequest, NextResponse } from "next/server";

/**
 * Safety boundary for the future verified-domain check workflow.
 * This route intentionally does not make outbound requests, enumerate paths,
 * attempt authentication, or execute vulnerability probes.
 */
const LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 5;
const requests = new Map<string, { count: number; startedAt: number }>();

function clientKey(request: NextRequest) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "anonymous";
}

function withinRateLimit(key: string) {
  const now = Date.now();
  const entry = requests.get(key);
  if (!entry || now - entry.startedAt > LIMIT_WINDOW_MS) {
    requests.set(key, { count: 1, startedAt: now });
    return true;
  }
  if (entry.count >= MAX_REQUESTS_PER_WINDOW) return false;
  entry.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const key = clientKey(request);
  if (!withinRateLimit(key)) {
    return NextResponse.json({ error: "Too many requests. Please try again shortly." }, { status: 429 });
  }

  let body: { domain?: unknown; consent?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "A JSON request body is required." }, { status: 400 });
  }

  if (typeof body.domain !== "string" || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i.test(body.domain)) {
    return NextResponse.json({ error: "Provide a valid domain name, without a URL path." }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ error: "Explicit owner or authorised-representative consent is required." }, { status: 403 });
  }

  // Persist an audit event here in production: hashed user ID, domain, time,
  // consent text/version, and verification method. Never log secrets or tokens.
  return NextResponse.json({
    status: "verification_required",
    domain: body.domain.toLowerCase(),
    nextSteps: ["Choose DNS TXT or verification-file ownership proof", "Complete verification", "Review the retention policy before requesting a public-signal report"],
    scope: [
      "HTTPS/TLS configuration & ciphers",
      "DNS security records (SPF, DMARC, CAA)",
      "Multi-page internal link crawling (headers & mixed content)",
      "Sensitive configuration & repository exposure (.env, .git)",
      "Software version fingerprinting & CVE advisories",
      "Security headers & cookie flags"
    ],
    excluded: [
      "password & credential brute-force attacks",
      "active exploit execution or weaponized payloads",
      "invasive state-changing transactions",
      "automated credential login / authenticated testing"
    ],
  }, { status: 202 });
}

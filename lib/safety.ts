import { lookup, resolveTxt } from "node:dns/promises";
import tls from "node:tls";
import { randomBytes, randomUUID } from "node:crypto";

export type VerificationMethod = "dns_txt" | "file" | "business_registration";
export type VerificationStatus = "pending" | "verified" | "under_review" | "rejected" | "expired";
export type AuditAction =
  | "consent_recorded"
  | "verification_started"
  | "verification_completed"
  | "business_evidence_received"
  | "scan_requested"
  | "scan_completed"
  | "scan_blocked"
  | "reviewer_login"
  | "reviewer_login_failed"
  | "verification_approved"
  | "verification_rejected";

export type ConsentRecord = { id: string; domain: string; version: string; acceptedAt: string; purpose: string };
export type DomainVerification = {
  id: string;
  domain: string;
  method: VerificationMethod;
  token: string;
  status: VerificationStatus;
  createdAt: string;
  expiresAt: string;
  consentId: string;
  verifiedAt?: string;
  // Set when business-registration evidence is uploaded (evidence/route.ts).
  evidenceFileType?: string;
  evidenceSize?: number;
  evidenceReceivedAt?: string;
  // Set when a reviewer approves or rejects a business-registration request.
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
};
export type AuditEntry = { id: string; action: AuditAction; domain: string; at: string; details: Record<string, string | number | boolean> };
export type ScanReport = { id: string; domain: string; createdAt: string; expiresAt: string; score: number; status: "complete"; findings: Finding[]; redirects: string[]; tls: TlsResult; scannedScope: string[] };
export type Finding = { id: string; category: "https" | "headers" | "cookies" | "content" | "metadata" | "redirects"; severity: "info" | "low" | "medium"; title: string; detail: string; remediation: string };
export type TlsResult = { reachable: boolean; protocol?: string; cipher?: string; validTo?: string; error?: string };

type Store = { consents: Map<string, ConsentRecord>; verifications: Map<string, DomainVerification>; allowlist: Set<string>; audits: AuditEntry[]; reports: Map<string, ScanReport>; limits: Map<string, { count: number; startedAt: number }> };
const globalStore = globalThis as unknown as { sentineluxStore?: Store };
export const store: Store = globalStore.sentineluxStore ?? { consents: new Map(), verifications: new Map(), allowlist: new Set(), audits: [], reports: new Map(), limits: new Map() };
globalStore.sentineluxStore = store;

export const RETENTION_DAYS = 30;
export const CONSENT_VERSION = "2026-09-01";

export function normaliseDomain(value: unknown) {
  if (typeof value !== "string") return null;
  const domain = value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/$/, "");
  if (domain.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain)) return null;
  return domain;
}

export function newToken() { return randomBytes(24).toString("hex"); }
export function expiresAt(days = 7) { return new Date(Date.now() + days * 86_400_000).toISOString(); }
export function audit(action: AuditAction, domain: string, details: AuditEntry["details"] = {}) { store.audits.unshift({ id: randomUUID(), action, domain, at: new Date().toISOString(), details }); }

export function rateLimit(key: string, max = 5, windowMs = 60_000) {
  const now = Date.now(); const previous = store.limits.get(key);
  if (!previous || now - previous.startedAt > windowMs) { store.limits.set(key, { count: 1, startedAt: now }); return true; }
  if (previous.count >= max) return false;
  previous.count += 1; return true;
}

function forbiddenIp(address: string) {
  if (address === "::1" || address === "0.0.0.0" || address.startsWith("fe80:") || address.startsWith("fc") || address.startsWith("fd")) return true;
  const p = address.split(".").map(Number);
  return p.length === 4 && (p[0] === 10 || p[0] === 127 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168));
}

/** Blocks localhost/private-network targets before any file verification or scan connection. */
export async function isPublicDomain(domain: string) {
  try { const answers = await lookup(domain, { all: true, verbatim: true }); return answers.length > 0 && answers.every(({ address }) => !forbiddenIp(address)); }
  catch { return false; }
}

export async function verifyDns(domain: string, token: string) {
  const records = await resolveTxt(`_sentinelux.${domain}`);
  return records.some(parts => parts.join("").trim() === `sentinelux-verification=${token}`);
}

export async function verifyFile(domain: string, token: string) {
  if (!(await isPublicDomain(domain))) return false;
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(`https://${domain}/.well-known/sentinelux-verification.txt`, { redirect: "manual", signal: controller.signal, headers: { "user-agent": "SentinelUX-Verification/1.0" } });
    if (!response.ok) return false;
    const length = Number(response.headers.get("content-length") ?? 0);
    if (length > 4096) return false;
    return (await response.text()).trim() === token;
  } catch { return false; } finally { clearTimeout(timer); }
}

function tlsInfo(domain: string): Promise<TlsResult> {
  return new Promise(resolve => {
    const socket = tls.connect({ host: domain, port: 443, servername: domain, rejectUnauthorized: true, timeout: 8_000 }, () => {
      const cert = socket.getPeerCertificate(); const cipher = socket.getCipher(); const result = { reachable: true, protocol: socket.getProtocol() ?? undefined, cipher: cipher?.name, validTo: cert.valid_to || undefined };
      socket.end(); resolve(result);
    });
    socket.on("timeout", () => { socket.destroy(); resolve({ reachable: false, error: "Connection timed out" }); });
    socket.on("error", error => resolve({ reachable: false, error: error.message.slice(0, 120) }));
  });
}

const securityHeaders = [
  ["strict-transport-security", "Enable HSTS after confirming all subdomains support HTTPS.", "medium"],
  ["content-security-policy", "Add a Content-Security-Policy tailored to the resources your site needs.", "medium"],
  ["x-content-type-options", "Set X-Content-Type-Options: nosniff.", "low"],
  ["referrer-policy", "Set a Referrer-Policy such as strict-origin-when-cross-origin.", "low"],
  ["permissions-policy", "Use Permissions-Policy to limit browser features your site does not need.", "low"],
] as const;

/** A bounded, unauthenticated, public-signal review. No crawling, probes, forms, paths, or login attempts. */
export async function safePublicScan(domain: string): Promise<ScanReport> {
  if (!store.allowlist.has(domain)) throw new Error("DOMAIN_NOT_VERIFIED");
  if (!(await isPublicDomain(domain))) throw new Error("DOMAIN_NOT_PUBLIC");
  const findings: Finding[] = []; const redirects: string[] = []; const tls = await tlsInfo(domain);
  if (!tls.reachable) findings.push({ id: "https-unreachable", category: "https", severity: "medium", title: "HTTPS connection could not be confirmed", detail: tls.error ?? "The TLS connection did not complete.", remediation: "Confirm that the domain serves a valid TLS certificate on port 443." });
  else if (tls.protocol && !["TLSv1.2", "TLSv1.3"].includes(tls.protocol)) findings.push({ id: "legacy-tls", category: "https", severity: "medium", title: "Legacy TLS protocol detected", detail: `The endpoint negotiated ${tls.protocol}.`, remediation: "Configure the server to support TLS 1.2 or TLS 1.3 only." });
  let response: Response | undefined; let current = `https://${domain}/`;
  for (let hop = 0; hop < 3; hop += 1) {
    const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 10_000);
    try { response = await fetch(current, { redirect: "manual", signal: controller.signal, headers: { "user-agent": "SentinelUX-SafeCheck/1.0", accept: "text/html,application/xhtml+xml" } }); }
    catch { findings.push({ id: "home-unavailable", category: "https", severity: "medium", title: "Homepage could not be read", detail: "The verified homepage did not respond within the safe-check limit.", remediation: "Check your HTTPS configuration and availability." }); break; }
    finally { clearTimeout(timer); }
    if (![301, 302, 303, 307, 308].includes(response.status)) break;
    const location = response.headers.get("location"); if (!location) break;
    const next = new URL(location, current); redirects.push(next.href);
    if (next.protocol !== "https:" || next.hostname !== domain) { findings.push({ id: "external-redirect", category: "redirects", severity: "info", title: "Redirect leaves the verified domain", detail: `The homepage redirects to ${next.origin}. SentinelUX did not follow it.`, remediation: "Confirm this redirect is intentional and that the destination is trusted." }); break; }
    current = next.href;
  }
  if (response) {
    for (const [header, remediation, severity] of securityHeaders) if (!response.headers.get(header)) findings.push({ id: `missing-${header}`, category: "headers", severity, title: `Missing ${header} header`, detail: "This public response did not include the header.", remediation });
    const cookies = response.headers.getSetCookie?.() ?? (response.headers.get("set-cookie") ? [response.headers.get("set-cookie")!] : []);
    cookies.forEach((cookie, index) => {
      const attrs = cookie.toLowerCase();
      if (!attrs.includes("secure")) findings.push({ id: `cookie-secure-${index}`, category: "cookies", severity: "medium", title: "Cookie missing Secure flag", detail: "A response cookie did not declare Secure.", remediation: "Set the Secure flag on cookies used over HTTPS." });
      if (!attrs.includes("httponly")) findings.push({ id: `cookie-http-${index}`, category: "cookies", severity: "low", title: "Cookie missing HttpOnly flag", detail: "A response cookie did not declare HttpOnly.", remediation: "Set HttpOnly for cookies that JavaScript does not need to read." });
      if (!attrs.includes("samesite")) findings.push({ id: `cookie-samesite-${index}`, category: "cookies", severity: "low", title: "Cookie missing SameSite attribute", detail: "A response cookie did not declare SameSite.", remediation: "Choose an appropriate SameSite policy for the cookie." });
    });
    const contentType = response.headers.get("content-type") ?? ""; const contentLength = Number(response.headers.get("content-length") ?? 0);
    if (contentType.includes("text/html") && contentLength <= 524_288) {
      const html = await response.text();
      if (/\b(?:src|href)=["']http:\/\//i.test(html)) findings.push({ id: "mixed-content", category: "content", severity: "medium", title: "Potential mixed-content reference", detail: "The homepage contains an HTTP resource reference.", remediation: "Serve every subresource over HTTPS or use relative HTTPS-safe URLs." });
      if (/<form\b(?![^>]*\baction=["']https:\/\/)/i.test(html)) findings.push({ id: "form-guidance", category: "content", severity: "info", title: "Review form submission security", detail: "A form may use a relative or non-HTTPS action. SentinelUX did not submit it.", remediation: "Ensure forms send data to HTTPS endpoints and provide clear privacy guidance." });
      if (/<!--\s*(?:todo|fixme|debug)/i.test(html)) findings.push({ id: "comment-metadata", category: "metadata", severity: "info", title: "Development comment exposed in homepage", detail: "A public HTML comment appears to contain development metadata.", remediation: "Review public markup and remove information not intended for visitors." });
    }
  }
  const penalty = findings.reduce((sum, finding) => sum + (finding.severity === "medium" ? 12 : finding.severity === "low" ? 5 : 1), 0);
  const report: ScanReport = { id: randomUUID(), domain, createdAt: new Date().toISOString(), expiresAt: expiresAt(RETENTION_DAYS), score: Math.max(0, 100 - penalty), status: "complete", findings, redirects, tls, scannedScope: ["TLS handshake", "homepage redirects (maximum 3)", "response headers", "response cookies", "homepage HTML (maximum 512 KB)"] };
  store.reports.set(report.id, report); audit("scan_completed", domain, { reportId: report.id, findings: findings.length }); return report;
}

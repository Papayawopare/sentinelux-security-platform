import { lookup, resolveTxt, resolveCaa } from "node:dns/promises";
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
  evidenceFileName?: string;
  evidenceFileType?: string;
  evidenceSize?: number;
  evidenceReceivedAt?: string;
  evidenceBase64?: string;
  // Set when a reviewer approves or rejects a business-registration request.
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
};
export type AuditEntry = { id: string; action: AuditAction; domain: string; at: string; details: Record<string, string | number | boolean> };
export type ScanReport = { id: string; domain: string; createdAt: string; expiresAt: string; score: number; status: "complete"; findings: Finding[]; redirects: string[]; tls: TlsResult; scannedScope: string[] };
export type FindingCategory = "https" | "headers" | "cookies" | "content" | "metadata" | "redirects" | "dns" | "exposure" | "software";
export type FindingSeverity = "info" | "low" | "medium" | "high";
export type Finding = { id: string; category: FindingCategory; severity: FindingSeverity; title: string; detail: string; remediation: string };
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
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const answers = await Promise.race([
      lookup(domain, { all: true, verbatim: true }),
      new Promise<any[]>((_, reject) => setTimeout(() => reject(new Error("DNS_TIMEOUT")), 3500))
    ]);
    clearTimeout(timer);
    return answers.length > 0 && answers.every(({ address }) => !forbiddenIp(address));
  } catch {
    // If local lookup times out or fails, check via DoH A record
    try {
      const records = await queryDnsRecords(domain, "A");
      return records.length > 0 && records.every(addr => !forbiddenIp(addr));
    } catch {
      return false;
    }
  }
}

export async function verifyDns(domain: string, token: string) {
  const records = await queryDnsRecords(`_sentinelux.${domain}`, "TXT");
  return records.some(txt => txt.trim() === `sentinelux-verification=${token}`);
}

export async function verifyFile(domain: string, token: string) {
  if (!(await isPublicDomain(domain))) return false;
  const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 6_000);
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
    const socket = tls.connect({ host: domain, port: 443, servername: domain, rejectUnauthorized: true, timeout: 6_000 }, () => {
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

/** Fast, robust DNS query with DoH and strict 3.5s timeout */
async function queryDnsRecords(name: string, type: "TXT" | "CAA" | "A"): Promise<string[]> {
  const timeoutMs = 3500;

  // 1. Try Cloudflare DoH (fast, secure, bypasses local UDP blocks)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`, {
      headers: { accept: "application/dns-json" },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.Answer)) {
        return json.Answer.map((ans: { data: string }) => ans.data.replace(/^"|"$/g, "").replace(/\\"/g, '"'));
      }
      return [];
    }
  } catch {
    // Fall back to Google DoH
  }

  // 2. Try Google DoH
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, {
      headers: { accept: "application/json" },
      signal: controller.signal
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = await res.json();
      if (Array.isArray(json.Answer)) {
        return json.Answer.map((ans: { data: string }) => ans.data.replace(/^"|"$/g, "").replace(/\\"/g, '"'));
      }
      return [];
    }
  } catch {
    // Fall back to node:dns/promises
  }

  // 3. Fallback to Node DNS with strict timeout
  try {
    if (type === "TXT") {
      const promise = resolveTxt(name);
      const timeout = new Promise<string[][]>((_, reject) => setTimeout(() => reject(new Error("TIMEOUT")), timeoutMs));
      const records = await Promise.race([promise, timeout]);
      return records.map(parts => parts.join(""));
    }
    if (type === "CAA") {
      const promise = resolveCaa(name);
      const timeout = new Promise<any[]>((_, reject) => setTimeout(() => reject(new Error("TIMEOUT")), timeoutMs));
      const records = await Promise.race([promise, timeout]);
      return records.map(r => `${r.critical} issue "${r.issue ?? r.issuewild ?? ''}"`);
    }
  } catch {
    return [];
  }

  return [];
}

/** Analyzes DNS security posture: SPF, DMARC, and CAA records */
async function checkDnsSecurity(domain: string): Promise<Finding[]> {
  const findings: Finding[] = [];

  const [spfRes, dmarcRes, caaRes] = await Promise.allSettled([
    queryDnsRecords(domain, "TXT"),
    queryDnsRecords(`_dmarc.${domain}`, "TXT"),
    queryDnsRecords(domain, "CAA"),
  ]);

  const rootTxt = spfRes.status === "fulfilled" ? spfRes.value : [];
  const dmarcTxt = dmarcRes.status === "fulfilled" ? dmarcRes.value : [];
  const caaRecords = caaRes.status === "fulfilled" ? caaRes.value : [];

  // 1. SPF Check
  const spfRecord = rootTxt.find(txt => txt.startsWith("v=spf1"));
  if (!spfRecord) {
    findings.push({
      id: "dns-missing-spf",
      category: "dns",
      severity: "medium",
      title: "Missing SPF (Sender Policy Framework) record",
      detail: "No TXT record starting with 'v=spf1' was found on your domain apex.",
      remediation: "Add an SPF TXT record on your apex domain (e.g., 'v=spf1 include:_spf.google.com ~all') to authorize legitimate mail servers."
    });
  } else {
    if (spfRecord.includes("+all")) {
      findings.push({
        id: "dns-spf-permissive",
        category: "dns",
        severity: "high",
        title: "Overly permissive SPF record (+all)",
        detail: `The SPF record ("${spfRecord}") uses '+all', which permits any server on the internet to send mail as your domain.`,
        remediation: "Change '+all' to softfail ('~all') or hardfail ('-all') to stop domain spoofing."
      });
    } else if (!spfRecord.includes("~all") && !spfRecord.includes("-all") && !spfRecord.includes("?all")) {
      findings.push({
        id: "dns-spf-mechanism",
        category: "dns",
        severity: "low",
        title: "SPF record lacks explicit default fallback mechanism",
        detail: `The SPF record ("${spfRecord}") does not terminate with ~all or -all.`,
        remediation: "Ensure the SPF record explicitly ends with ~all or -all to define the disposition of unauthorized senders."
      });
    }
  }

  // 2. DMARC Check
  const dmarcRecord = dmarcTxt.find(txt => txt.startsWith("v=DMARC1"));
  if (!dmarcRecord) {
    findings.push({
      id: "dns-missing-dmarc",
      category: "dns",
      severity: "medium",
      title: "Missing DMARC policy",
      detail: `No TXT record starting with 'v=DMARC1' was found at _dmarc.${domain}.`,
      remediation: `Publish a DMARC TXT record at _dmarc.${domain} (e.g., 'v=DMARC1; p=quarantine; rua=mailto:dmarc@${domain}').`
    });
  } else {
    const matchPolicy = dmarcRecord.match(/\bp\s*=\s*([a-z]+)/i);
    const policy = matchPolicy ? matchPolicy[1].toLowerCase() : "";
    if (policy === "none") {
      findings.push({
        id: "dns-dmarc-policy-none",
        category: "dns",
        severity: "low",
        title: "DMARC policy in monitoring-only mode (p=none)",
        detail: "The DMARC policy is set to 'p=none', which receives telemetry but does not reject or quarantine spoofed messages.",
        remediation: "Once valid senders are authenticated with SPF and DKIM, escalate your DMARC policy to 'p=quarantine' or 'p=reject'."
      });
    }
  }

  // 3. CAA Check
  if (caaRecords.length === 0) {
    findings.push({
      id: "dns-missing-caa",
      category: "dns",
      severity: "low",
      title: "Missing CAA (Certification Authority Authorization) record",
      detail: "No CAA records found in DNS. Any public Certificate Authority can issue SSL/TLS certificates for this domain.",
      remediation: "Publish CAA DNS records specifying which CAs (such as Let's Encrypt or DigiCert) are authorized to issue certificates for your domain."
    });
  }

  return findings;
}

/** Fingerprints server software versions and checks for legacy/vulnerable releases */
function checkSoftwareFingerprints(headers: Headers, html: string): Finding[] {
  const findings: Finding[] = [];
  const server = headers.get("server");
  const xPoweredBy = headers.get("x-powered-by");
  const xAspNetVersion = headers.get("x-aspnet-version");

  if (server) {
    const versionMatch = server.match(/\b([a-zA-Z\-_]+)\/(\d+[\.\d]+[a-zA-Z0-9\-_]*)/);
    if (versionMatch) {
      findings.push({
        id: "server-version-disclosure",
        category: "software",
        severity: "low",
        title: "Web server software version disclosure",
        detail: `The 'Server' header exposes detailed software and version information: '${server}'.`,
        remediation: "Disable server version tokens in your web server configuration (e.g., 'ServerTokens Prod' in Apache, 'server_tokens off;' in Nginx)."
      });

      const sLower = server.toLowerCase();
      if (sLower.includes("apache/2.2") || sLower.includes("apache/2.4.49") || sLower.includes("apache/2.4.50")) {
        findings.push({
          id: "cve-apache-vulnerable",
          category: "software",
          severity: "high",
          title: "Vulnerable or legacy Apache HTTP Server version",
          detail: `Detected ${server}. Versions prior to 2.4.51 have known critical CVEs (such as CVE-2021-41773 and CVE-2021-42013 path traversal and remote code execution).`,
          remediation: "Immediately upgrade Apache HTTP Server to version 2.4.51 or later."
        });
      }
    }
  }

  if (xPoweredBy) {
    findings.push({
      id: "x-powered-by-disclosure",
      category: "software",
      severity: "low",
      title: "Technology stack disclosure (X-Powered-By)",
      detail: `The 'X-Powered-By' header discloses runtime technology: '${xPoweredBy}'.`,
      remediation: "Remove the 'X-Powered-By' header from your application responses (e.g. 'expose_php = Off' in php.ini, or 'app.disable(\"x-powered-by\")' in Express)."
    });

    const pLower = xPoweredBy.toLowerCase();
    if (pLower.includes("php/5.") || pLower.includes("php/7.")) {
      findings.push({
        id: "cve-php-eol",
        category: "software",
        severity: "high",
        title: "End-of-Life PHP runtime detected",
        detail: `The response discloses ${xPoweredBy}. PHP versions 5.x and 7.x have reached official End-of-Life (EOL) and no longer receive security updates.`,
        remediation: "Migrate your application to an actively supported PHP 8.x branch to protect against unpatched vulnerabilities."
      });
    }
  }

  if (xAspNetVersion) {
    findings.push({
      id: "aspnet-version-disclosure",
      category: "software",
      severity: "low",
      title: "ASP.NET version disclosure",
      detail: `The 'X-AspNet-Version' header reveals '${xAspNetVersion}'.`,
      remediation: "Disable 'enableVersionHeader' in web.config (<httpRuntime enableVersionHeader=\"false\" />)."
    });
  }

  const generatorMatch = html.match(/<meta\b[^>]*\bname=["']generator["'][^>]*\bcontent=["']([^"']+)["']/i);
  if (generatorMatch) {
    const generator = generatorMatch[1];
    findings.push({
      id: "meta-generator-disclosure",
      category: "software",
      severity: "info",
      title: "CMS / Framework generator metadata exposed",
      detail: `The homepage HTML contains '<meta name="generator" content="${generator}">'.`,
      remediation: "Remove generator meta tags in your CMS or framework settings to minimize passive reconnaissance."
    });
  }

  return findings;
}

/** Defensive check for accidentally exposed sensitive files (.env, .git) or public admin interfaces */
async function checkExposedPaths(domain: string): Promise<Finding[]> {
  const findings: Finding[] = [];
  const timeoutMs = 3500;

  const checks = [
    {
      path: "/.env",
      handler: (text: string) => {
        if (/(?:DB_PASSWORD|DATABASE_URL|APP_KEY|AWS_SECRET|SECRET_KEY|API_KEY|REDIS_PASSWORD|POSTGRES_)\s*=/i.test(text)) {
          return {
            id: "exposure-env-file",
            category: "exposure" as const,
            severity: "high" as const,
            title: "Critical: Publicly accessible environment configuration file (.env)",
            detail: `The endpoint https://${domain}/.env is publicly reachable and contains sensitive configuration variables.`,
            remediation: "Immediately block web access to all dotfiles ('.*') in your web server configuration and rotate all credentials stored in this file."
          };
        }
        return null;
      }
    },
    {
      path: "/.git/HEAD",
      handler: (text: string) => {
        if (/^ref:\s*refs\/[a-zA-Z0-9_\-\/]+/i.test(text.trim())) {
          return {
            id: "exposure-git-repository",
            category: "exposure" as const,
            severity: "high" as const,
            title: "Critical: Publicly accessible Git repository (.git/HEAD)",
            detail: "The .git metadata directory is exposed over HTTP. Attackers could download full source code, commit history, and hidden credentials.",
            remediation: "Block public access to '/.git' and all subpaths in your reverse proxy or web server configuration."
          };
        }
        return null;
      }
    },
    {
      path: "/admin",
      handler: (_: string, status: number) => {
        if (status === 200 || status === 302) {
          return {
            id: "exposure-admin-portal-admin",
            category: "exposure" as const,
            severity: "info" as const,
            title: "Administrative interface accessible (/admin)",
            detail: `The login portal at https://${domain}/admin responded with HTTP ${status}.`,
            remediation: "Ensure administrative portals require multi-factor authentication (MFA), are protected by rate limiting, or are placed behind a VPN/Zero-Trust gateway."
          };
        }
        return null;
      }
    }
  ];

  await Promise.allSettled(checks.map(async ({ path, handler }) => {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(`https://${domain}${path}`, {
        method: "GET",
        signal: controller.signal,
        redirect: "manual",
        headers: { "user-agent": "SentinelUX-SafeCheck/1.0" }
      });
      clearTimeout(timer);

      if (res.status === 200 || res.status === 302) {
        const text = await res.text().catch(() => "");
        const finding = handler(text, res.status);
        if (finding) findings.push(finding);
      }
    } catch {
      // Ignored
    }
  }));

  return findings;
}

/** Extracts same-origin internal links from HTML for bounded crawling */
function extractInternalLinks(html: string, domain: string): string[] {
  const links = new Set<string>();
  const baseOrigin = `https://${domain}`;
  const regex = /<a\b[^>]*\bhref=["']([^"']+)["']/gi;
  let match;

  while ((match = regex.exec(html)) !== null) {
    const rawHref = match[1].trim();
    if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("javascript:") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
      continue;
    }
    try {
      const url = new URL(rawHref, baseOrigin);
      if (url.origin === baseOrigin) {
        const path = url.pathname;
        if (!/\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|woff|woff2|ttf|eot|pdf|zip|tar|gz|mp4|webm)$/i.test(path)) {
          if (path !== "/" && path !== "") {
            links.add(path);
          }
        }
      }
    } catch {
      // Ignore URL parsing errors
    }
  }

  return Array.from(links).slice(0, 4); // Up to 4 internal pages
}

/** Safely audits internal crawled pages in parallel */
async function auditInternalPages(domain: string, paths: string[]): Promise<{ findings: Finding[]; crawledPaths: string[] }> {
  const crawledPaths: string[] = [];
  const findings: Finding[] = [];
  const timeoutMs = 3500;

  await Promise.allSettled(paths.map(async (path) => {
    const url = `https://${domain}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        headers: { "user-agent": "SentinelUX-SafeCheck/1.0", accept: "text/html,application/xhtml+xml" }
      });
      clearTimeout(timer);
      crawledPaths.push(path);

      for (const [header, remediation, severity] of securityHeaders) {
        if (!res.headers.get(header)) {
          findings.push({
            id: `missing-${header}-${path.replace(/[^a-z0-9]/gi, "")}`,
            category: "headers",
            severity,
            title: `Missing ${header} on ${path}`,
            detail: `The internal page at ${path} did not include the ${header} header.`,
            remediation
          });
        }
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("text/html")) {
        const text = await res.text().catch(() => "");
        if (/\b(?:src|href)=["']http:\/\//i.test(text)) {
          findings.push({
            id: `mixed-content-${path.replace(/[^a-z0-9]/gi, "")}`,
            category: "content",
            severity: "medium",
            title: `Mixed-content reference on ${path}`,
            detail: `The crawled page at ${path} references insecure HTTP resources.`,
            remediation: "Ensure all assets and links on this page use HTTPS."
          });
        }
      }
    } catch {
      clearTimeout(timer);
    }
  }));

  return { findings, crawledPaths };
}

/** Safely audits internal crawled pages for header consistency and mixed content */
async function auditInternalPages(domain: string, paths: string[]): Promise<{ findings: Finding[]; crawledPaths: string[] }> {
  const crawledPaths: string[] = [];
  const findings: Finding[] = [];

  for (const path of paths) {
    const url = `https://${domain}${path}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6_000);
    try {
      const res = await fetch(url, {
        method: "GET",
        signal: controller.signal,
        headers: { "user-agent": "SentinelUX-SafeCheck/1.0", accept: "text/html,application/xhtml+xml" }
      });
      clearTimeout(timer);
      crawledPaths.push(path);

      for (const [header, remediation, severity] of securityHeaders) {
        if (!res.headers.get(header)) {
          const id = `missing-${header}-${path.replace(/[^a-z0-9]/gi, "")}`;
          findings.push({
            id,
            category: "headers",
            severity,
            title: `Missing ${header} on ${path}`,
            detail: `The internal page at ${path} did not include the ${header} header.`,
            remediation
          });
        }
      }

      const contentType = res.headers.get("content-type") ?? "";
      if (contentType.includes("text/html")) {
        const text = await res.text();
        if (/\b(?:src|href)=["']http:\/\//i.test(text)) {
          findings.push({
            id: `mixed-content-${path.replace(/[^a-z0-9]/gi, "")}`,
            category: "content",
            severity: "medium",
            title: `Mixed-content reference on ${path}`,
            detail: `The crawled page at ${path} references insecure HTTP resources.`,
            remediation: "Ensure all assets and links on this page use HTTPS."
          });
        }
      }
    } catch {
      clearTimeout(timer);
    }
  }

  return { findings, crawledPaths };
}

/** A comprehensive, safe, ownership-gated posture assessment */
export async function safePublicScan(domain: string): Promise<ScanReport> {
  if (!store.allowlist.has(domain)) throw new Error("DOMAIN_NOT_VERIFIED");
  if (!(await isPublicDomain(domain))) throw new Error("DOMAIN_NOT_PUBLIC");

  const findings: Finding[] = [];
  const redirects: string[] = [];
  const tls = await tlsInfo(domain);

  // 1. TLS Handshake checks
  if (!tls.reachable) {
    findings.push({
      id: "https-unreachable",
      category: "https",
      severity: "medium",
      title: "HTTPS connection could not be confirmed",
      detail: tls.error ?? "The TLS connection did not complete.",
      remediation: "Confirm that the domain serves a valid TLS certificate on port 443."
    });
  } else if (tls.protocol && !["TLSv1.2", "TLSv1.3"].includes(tls.protocol)) {
    findings.push({
      id: "legacy-tls",
      category: "https",
      severity: "medium",
      title: "Legacy TLS protocol detected",
      detail: `The endpoint negotiated ${tls.protocol}.`,
      remediation: "Configure the server to support TLS 1.2 or TLS 1.3 only."
    });
  }

  // 2. DNS Security Checks (SPF, DMARC, CAA)
  const dnsFindings = await checkDnsSecurity(domain);
  findings.push(...dnsFindings);

  // 3. Exposed Sensitive Paths & Configuration Files (.env, .git, /admin)
  const exposureFindings = await checkExposedPaths(domain);
  findings.push(...exposureFindings);

  // 4. Homepage request and redirect following
  let response: Response | undefined;
  let current = `https://${domain}/`;
  for (let hop = 0; hop < 3; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      response = await fetch(current, {
        redirect: "manual",
        signal: controller.signal,
        headers: { "user-agent": "SentinelUX-SafeCheck/1.0", accept: "text/html,application/xhtml+xml" }
      });
    } catch {
      findings.push({
        id: "home-unavailable",
        category: "https",
        severity: "medium",
        title: "Homepage could not be read",
        detail: "The verified homepage did not respond within the safe-check limit.",
        remediation: "Check your HTTPS configuration and availability."
      });
      break;
    } finally {
      clearTimeout(timer);
    }

    if (![301, 302, 303, 307, 308].includes(response.status)) break;
    const location = response.headers.get("location");
    if (!location) break;
    const next = new URL(location, current);
    redirects.push(next.href);
    if (next.protocol !== "https:" || next.hostname !== domain) {
      findings.push({
        id: "external-redirect",
        category: "redirects",
        severity: "info",
        title: "Redirect leaves the verified domain",
        detail: `The homepage redirects to ${next.origin}. SentinelUX did not follow it.`,
        remediation: "Confirm this redirect is intentional and that the destination is trusted."
      });
      break;
    }
    current = next.href;
  }

  let crawledPages: string[] = [];

  if (response) {
    for (const [header, remediation, severity] of securityHeaders) {
      if (!response.headers.get(header)) {
        findings.push({
          id: `missing-${header}`,
          category: "headers",
          severity,
          title: `Missing ${header} header`,
          detail: "This public response did not include the header.",
          remediation
        });
      }
    }

    const cookies = response.headers.getSetCookie?.() ?? (response.headers.get("set-cookie") ? [response.headers.get("set-cookie")!] : []);
    cookies.forEach((cookie, index) => {
      const attrs = cookie.toLowerCase();
      if (!attrs.includes("secure")) findings.push({ id: `cookie-secure-${index}`, category: "cookies", severity: "medium", title: "Cookie missing Secure flag", detail: "A response cookie did not declare Secure.", remediation: "Set the Secure flag on cookies used over HTTPS." });
      if (!attrs.includes("httponly")) findings.push({ id: `cookie-http-${index}`, category: "cookies", severity: "low", title: "Cookie missing HttpOnly flag", detail: "A response cookie did not declare HttpOnly.", remediation: "Set HttpOnly for cookies that JavaScript does not need to read." });
      if (!attrs.includes("samesite")) findings.push({ id: `cookie-samesite-${index}`, category: "cookies", severity: "low", title: "Cookie missing SameSite attribute", detail: "A response cookie did not declare SameSite.", remediation: "Choose an appropriate SameSite policy for the cookie." });
    });

    const contentType = response.headers.get("content-type") ?? "";
    const contentLength = Number(response.headers.get("content-length") ?? 0);
    let html = "";
    if (contentType.includes("text/html") && contentLength <= 524_288) {
      html = await response.text();
      if (/\b(?:src|href)=["']http:\/\//i.test(html)) {
        findings.push({ id: "mixed-content", category: "content", severity: "medium", title: "Potential mixed-content reference", detail: "The homepage contains an HTTP resource reference.", remediation: "Serve every subresource over HTTPS or use relative HTTPS-safe URLs." });
      }
      if (/<form\b(?![^>]*\baction=["']https:\/\/)/i.test(html)) {
        findings.push({ id: "form-guidance", category: "content", severity: "info", title: "Review form submission security", detail: "A form may use a relative or non-HTTPS action. SentinelUX did not submit it.", remediation: "Ensure forms send data to HTTPS endpoints and provide clear privacy guidance." });
      }
      if (/<!--\s*(?:todo|fixme|debug)/i.test(html)) {
        findings.push({ id: "comment-metadata", category: "metadata", severity: "info", title: "Development comment exposed in homepage", detail: "A public HTML comment appears to contain development metadata.", remediation: "Review public markup and remove information not intended for visitors." });
      }
    }

    // 5. Software version fingerprinting & CVE advisories
    const softwareFindings = checkSoftwareFingerprints(response.headers, html);
    findings.push(...softwareFindings);

    // 6. Bounded internal link crawling
    if (html) {
      const internalPaths = extractInternalLinks(html, domain);
      if (internalPaths.length > 0) {
        const crawlResult = await auditInternalPages(domain, internalPaths);
        findings.push(...crawlResult.findings);
        crawledPages = crawlResult.crawledPaths;
      }
    }
  }

  // Calculate score penalty
  const penalty = findings.reduce((sum, finding) => {
    if (finding.severity === "high") return sum + 25;
    if (finding.severity === "medium") return sum + 12;
    if (finding.severity === "low") return sum + 5;
    return sum + 1;
  }, 0);

  const scannedScope = [
    "TLS certificate & handshake",
    "DNS records (SPF, DMARC, CAA)",
    "Sensitive file & path exposure (/.env, /.git, /admin)",
    "Software & banner version fingerprinting",
    "HTTP response headers & cookie security flags",
    crawledPages.length > 0 ? `Crawled internal pages (${crawledPages.join(", ")})` : "Homepage audit (no internal links found)"
  ];

  const report: ScanReport = {
    id: randomUUID(),
    domain,
    createdAt: new Date().toISOString(),
    expiresAt: expiresAt(RETENTION_DAYS),
    score: Math.max(0, 100 - penalty),
    status: "complete",
    findings,
    redirects,
    tls,
    scannedScope
  };

  store.reports.set(report.id, report);
  audit("scan_completed", domain, { reportId: report.id, findings: findings.length });
  return report;
}

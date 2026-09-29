"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./check.css";

type Method = "dns_txt" | "file" | "business_registration";
type Start = {
  verificationId: string;
  domain: string;
  method: Method;
  status: string;
  instruction: Record<string, string>;
  retention: { reportDays: number };
};
type Finding = {
  id: string;
  category?: "https" | "headers" | "cookies" | "content" | "metadata" | "redirects" | "dns" | "exposure" | "software";
  severity: string;
  title: string;
  detail: string;
  remediation: string;
};
type Report = {
  score: number;
  findings: Finding[];
  tls: { reachable: boolean; protocol?: string };
  scannedScope: string[];
};

export default function SafeCheckPage() {
  const [authStatus, setAuthStatus] = useState<"loading" | "signedOut" | "signedIn">("loading");
  const [domain, setDomain] = useState("");
  const [method, setMethod] = useState<Method>("dns_txt");
  const [consent, setConsent] = useState(false);
  const [start, setStart] = useState<Start | null>(null);
  const [report, setReport] = useState<Report | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((response) => setAuthStatus(response.ok ? "signedIn" : "signedOut"))
      .catch(() => setAuthStatus("signedOut"));
  }, []);

  async function begin() {
    setLoading(true);
    setMessage("");
    const r = await fetch("/api/verification/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ domain, method, consent }),
    });
    const data = await r.json();
    setLoading(false);
    if (!r.ok) return setMessage(data.error);
    setStart(data);
    setMessage("Ownership proof created. Complete the instruction below, then confirm it.");
  }

  async function complete() {
    if (!start) return;
    setLoading(true);
    const r = await fetch(`/api/verification/${start.verificationId}/complete`, { method: "POST" });
    const data = await r.json();
    setLoading(false);
    setMessage(data.message ?? (data.status === "verified" ? "Domain verified. You can now run the safe check." : data.error));
    if (data.status === "verified") setStart({ ...start, status: "verified" });
  }

  async function scan() {
    if (!start) return;
    setLoading(true);
    const r = await fetch("/api/scans", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ domain: start.domain, verificationId: start.verificationId, confirmPublicOnly: true }),
    });
    const data = await r.json();
    setLoading(false);
    if (!r.ok) return setMessage(data.error);
    setReport(data);
    setMessage("Your security posture assessment is ready.");
  }

  if (authStatus === "loading") {
    return (
      <main className="flow-page">
        <header className="flow-header">
          <Link href="/" className="wordmark">
            <span className="mark">S</span>sentinel<span>UX</span>
          </Link>
          <Link href="/" className="back-link">← Back to home</Link>
        </header>
        <section className="flow-hero"><p>Checking your session…</p></section>
      </main>
    );
  }

  if (authStatus === "signedOut") {
    return (
      <main className="flow-page">
        <header className="flow-header">
          <Link href="/" className="wordmark">
            <span className="mark">S</span>sentinel<span>UX</span>
          </Link>
          <Link href="/" className="back-link">← Back to home</Link>
        </header>
        <section className="flow-hero">
          <p className="eyebrow"><span /> SIGN IN REQUIRED</p>
          <h1>Sign in to run a<br /><em>safe check.</em></h1>
          <p>Domain verification and safe checks are tied to your account, so your reports and audit trail stay yours. Sign in or create an account to continue.</p>
          <div className="hero-actions" style={{ display: "flex", gap: "16px", marginTop: "24px" }}>
            <Link className="primary-cta" href="/signin">Sign in →</Link>
            <Link className="outline-button" href="/signup">Create an account →</Link>
          </div>
        </section>
      </main>
    );
  }

  const filteredFindings = report?.findings.filter((f) => {
    if (activeCategory === "all") return true;
    if (activeCategory === "dns") return f.category === "dns";
    if (activeCategory === "exposure") return f.category === "exposure";
    if (activeCategory === "software") return f.category === "software";
    if (activeCategory === "headers") return f.category === "headers" || f.category === "cookies";
    if (activeCategory === "tls") return f.category === "https" || f.category === "content" || f.category === "redirects";
    return true;
  }) ?? [];

  const categoryCounts = {
    all: report?.findings.length ?? 0,
    dns: report?.findings.filter((f) => f.category === "dns").length ?? 0,
    exposure: report?.findings.filter((f) => f.category === "exposure").length ?? 0,
    software: report?.findings.filter((f) => f.category === "software").length ?? 0,
    headers: report?.findings.filter((f) => f.category === "headers" || f.category === "cookies").length ?? 0,
    tls: report?.findings.filter((f) => f.category === "https" || f.category === "content" || f.category === "redirects").length ?? 0,
  };

  return (
    <main className="flow-page">
      <header className="flow-header">
        <Link href="/" className="wordmark">
          <span className="mark">S</span>sentinel<span>UX</span>
        </Link>
        <Link href="/" className="back-link">← Back to home</Link>
      </header>

      <section className="flow-hero">
        <p className="eyebrow"><span /> OWNERSHIP-GATED SECURITY ASSESSMENT</p>
        <h1>Understand your public<br /><em>security posture.</em></h1>
        <p>
          SentinelUX verifies domain ownership to inspect external defenses safely: DNS authentication, multi-page link crawling, sensitive configuration exposure, software version advisories, and TLS/header hardening.
        </p>
      </section>

      <section className="flow-content">
        <div className="step-card">
          <span className="step">01</span>
          <h2>Record your permission</h2>
          <label>
            Website domain
            <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="example.com" />
          </label>
          <fieldset>
            <legend>Choose ownership proof</legend>
            {([
              ["dns_txt", "DNS TXT record"],
              ["file", "Verification file"],
              ["business_registration", "Business registration review"],
            ] as [Method, string][]).map(([value, label]) => (
              <label className="method" key={value}>
                <input type="radio" checked={method === value} onChange={() => setMethod(value)} />
                {label}
              </label>
            ))}
          </fieldset>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I confirm I own this domain or am authorised to request this assessment. I understand its scope and the retention policy.
          </label>
          <button className="primary-cta" disabled={loading || !consent} onClick={begin}>
            Create verification proof →
          </button>
        </div>

        <aside className="scope-card">
          <h3>What we check</h3>
          <ul>
            <li>HTTPS/TLS ciphers & protocol version</li>
            <li>DNS security records (SPF, DMARC, CAA)</li>
            <li>Multi-page internal link crawling</li>
            <li>Sensitive file exposure (.env, .git/HEAD)</li>
            <li>Software stack fingerprinting & CVE advisories</li>
            <li>HTTP response security headers & cookie flags</li>
          </ul>

          <h3>What we never do</h3>
          <ul className="never">
            <li>Active exploit execution or weaponized payloads</li>
            <li>Password brute-forcing or credential attacks</li>
            <li>Automated password logins against production</li>
            <li>Invasive or state-modifying requests</li>
          </ul>

          <p>
            Reports are private and retained for {start?.retention.reportDays ?? 30} days.{" "}
            <a href="/api/retention">Read the retention policy</a>.
          </p>
        </aside>
      </section>

      {start && (
        <section className="verification-card">
          <span className="step">02</span>
          <h2>Prove ownership</h2>
          <p className="status">
            Status: <b>{start.status.replace("_", " ")}</b>
          </p>
          {start.method === "dns_txt" && (
            <div className="instruction">
              <p>Add this TXT record in your DNS manager:</p>
              <code>Host: {start.instruction.record}</code>
              <code>Value: {start.instruction.value}</code>
            </div>
          )}
          {start.method === "file" && (
            <div className="instruction">
              <p>Create this public file with the exact text below:</p>
              <code>{start.instruction.path}</code>
              <code>{start.instruction.content}</code>
            </div>
          )}
          {start.method === "business_registration" && start.status !== "verified" && (
            <>
              <BusinessUpload
                id={start.verificationId}
                onMessage={setMessage}
                onStatusChange={(newStatus) => setStart((prev) => (prev ? { ...prev, status: newStatus } : null))}
              />
              <div
                style={{
                  background: "#f0f4ff",
                  border: "1px solid #c7d7fe",
                  borderRadius: "8px",
                  padding: "16px 20px",
                  margin: "18px 0",
                  fontSize: "12px",
                  color: "#1e3a8a",
                }}
              >
                <p style={{ margin: "0 0 6px", fontWeight: "700" }}>Awaiting reviewer decision</p>
                <p style={{ margin: "0 0 12px", lineHeight: "1.5" }}>
                  Your business evidence is queued for review. Reviewers can approve or reject this request in the reviewer portal.
                </p>
                <div style={{ display: "flex", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                  <button className="outline-button" disabled={loading} onClick={complete}>
                    {loading ? "Checking…" : "Check review status ↻"}
                  </button>
                  <Link
                    href="/reviewer"
                    target="_blank"
                    style={{ fontSize: "12px", fontWeight: "700", color: "#2563eb", textDecoration: "underline" }}
                  >
                    Open Reviewer Portal (/reviewer) ↗
                  </Link>
                </div>
              </div>
            </>
          )}
          {start.method === "business_registration" && start.status === "verified" && (
            <div
              style={{
                background: "#ecfdf5",
                border: "1px solid #a7f3d0",
                borderRadius: "8px",
                padding: "14px 18px",
                margin: "16px 0",
                color: "#065f46",
                fontSize: "13px",
              }}
            >
              ✓ <strong>Business registration approved!</strong> Your domain ownership has been verified.
            </div>
          )}
          {start.method !== "business_registration" && (
            <button className="outline-button" disabled={loading} onClick={complete}>
              Confirm ownership
            </button>
          )}
          {start.status === "verified" && (
            <button className="primary-cta scan-button" disabled={loading} onClick={scan}>
              Run security posture check →
            </button>
          )}
        </section>
      )}

      {message && <p className="flow-message" role="status">{message}</p>}

      {report && (
        <section className="report-card">
          <p className="eyebrow"><span /> PRIVATE REPORT</p>
          <div className="report-score">
            <span>Safety readiness</span>
            <strong>
              {report.score}
              <small>/100</small>
            </strong>
            <p>
              {report.tls.reachable
                ? `TLS confirmed${report.tls.protocol ? ` (${report.tls.protocol})` : ""}`
                : "TLS could not be confirmed"}
            </p>
          </div>

          <div className="findings-header">
            <h2>Guidance for {start?.domain}</h2>
          </div>

          <div className="filter-tabs">
            <button
              className={`filter-tab ${activeCategory === "all" ? "active" : ""}`}
              onClick={() => setActiveCategory("all")}
            >
              All Signals <span className="filter-count">{categoryCounts.all}</span>
            </button>
            <button
              className={`filter-tab ${activeCategory === "dns" ? "active" : ""}`}
              onClick={() => setActiveCategory("dns")}
            >
              DNS Security <span className="filter-count">{categoryCounts.dns}</span>
            </button>
            <button
              className={`filter-tab ${activeCategory === "exposure" ? "active" : ""}`}
              onClick={() => setActiveCategory("exposure")}
            >
              Exposed Files & Paths <span className="filter-count">{categoryCounts.exposure}</span>
            </button>
            <button
              className={`filter-tab ${activeCategory === "software" ? "active" : ""}`}
              onClick={() => setActiveCategory("software")}
            >
              Software & CVEs <span className="filter-count">{categoryCounts.software}</span>
            </button>
            <button
              className={`filter-tab ${activeCategory === "headers" ? "active" : ""}`}
              onClick={() => setActiveCategory("headers")}
            >
              Headers & Cookies <span className="filter-count">{categoryCounts.headers}</span>
            </button>
            <button
              className={`filter-tab ${activeCategory === "tls" ? "active" : ""}`}
              onClick={() => setActiveCategory("tls")}
            >
              TLS & Content <span className="filter-count">{categoryCounts.tls}</span>
            </button>
          </div>

          {filteredFindings.length === 0 ? (
            <p>No improvement signals found under this category filter.</p>
          ) : (
            <div className="findings">
              {filteredFindings.map((f) => (
                <article key={f.id} className={f.severity}>
                  <div className="meta-row">
                    <span className={`severity ${f.severity}`}>{f.severity}</span>
                    {f.category && <span className="category-pill">{f.category}</span>}
                  </div>
                  <h3>{f.title}</h3>
                  <p>{f.detail}</p>
                  <b>Next step: </b>{f.remediation}
                </article>
              ))}
            </div>
          )}

          <div className="guidance-box">
            <h4>Security Testing Guidance & Safety Boundary</h4>
            <p>
              <strong>Why no active exploit execution?</strong> SentinelUX performs passive fingerprinting and cross-references published CVE advisories. Firing active exploit payloads or attack scripts against servers can trigger outages, corrupt databases, or destabilize critical services.
            </p>
            <p>
              <strong>Why no automated credential logins?</strong> Automated credential submission against production accounts risks credential leaks, MFA lockouts, and unintended automated actions. For testing behind an authenticated wall:
            </p>
            <ul>
              <li>Perform authenticated testing in dedicated staging environments with unprivileged test accounts.</li>
              <li>Use local DAST tools like OWASP ZAP or Playwright test suites where you control the session scope.</li>
              <li>Inspect your API gateway and OAuth/OIDC token scopes using automated CI/CD security pipelines.</li>
            </ul>
          </div>

          <p className="scope-note">Audited Scopes:</p>
          <div className="scope-tags">
            {report.scannedScope.map((scopeItem, idx) => (
              <span key={idx} className="scope-tag">✓ {scopeItem}</span>
            ))}
          </div>

          <button className="outline-button print-report-btn" style={{ marginTop: "24px" }} onClick={() => window.print()}>
            Print this report →
          </button>
        </section>
      )}

      <style>{`
        @media print {
          .flow-header, .flow-hero, .flow-content, .verification-card, .flow-message, .print-report-btn, .filter-tabs { display: none !important; }
          .report-card { box-shadow: none !important; padding: 0 !important; }
          body { background: #fff !important; }
        }
      `}</style>
    </main>
  );
}

function BusinessUpload({
  id,
  onMessage,
  onStatusChange,
}: {
  id: string;
  onMessage: (value: string) => void;
  onStatusChange?: (status: string) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function upload() {
    if (!file) return;
    setBusy(true);
    const form = new FormData();
    form.append("evidence", file);
    try {
      const response = await fetch(`/api/verification/${id}/business-evidence`, { method: "POST", body: form });
      const data = await response.json();
      setBusy(false);
      onMessage(data.message ?? data.error);
      if (data.status) {
        onStatusChange?.(data.status);
      }
    } catch {
      setBusy(false);
      onMessage("Failed to upload evidence file. Please try again.");
    }
  }
  return (
    <div className="instruction">
      <p>Upload a PDF, PNG, or JPEG business registration document (max 10 MB). A reviewer must approve it before the domain can be assessed.</p>
      <input type="file" accept="application/pdf,image/png,image/jpeg" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <button className="outline-button" disabled={!file || busy} onClick={upload}>
        {busy ? "Uploading…" : "Submit for review"}
      </button>
    </div>
  );
}

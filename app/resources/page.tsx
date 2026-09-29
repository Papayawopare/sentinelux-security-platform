"use client";

import { useMemo, useState } from "react";
import "./resources.css";
import {
  ExclamationTriangleIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronRightIcon,
  ClockIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  ShieldExclamationIcon,
  InformationCircleIcon,
  KeyIcon,
  ServerIcon,
  ComputerDesktopIcon,
  ArrowsRightLeftIcon,
  CheckBadgeIcon,
  GlobeAltIcon,
  XCircleIcon,
  QuestionMarkCircleIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

// Guide Sections for reference & fallback
const guideSections = [
  {
    title: "What is HTTPS?",
    body:
      "HTTPS is a secure connection between your browser and a website. It uses Transport Layer Security (TLS) to encrypt information while it travels, which helps protect passwords, messages, and account activity from being read or altered in the middle.",
  },
  {
    title: "What does the padlock actually mean?",
    body:
      "The padlock usually means the browser has established a secure TLS connection with the website. It does not guarantee that the website is legitimate, trustworthy, or safe from scams. A phishing site can still show a valid-looking padlock and HTTPS.",
  },
  {
    title: "HTTPS vs HTTP",
    body:
      "HTTP sends data without the same protection. HTTPS adds encryption, verification, and integrity checks. For any modern website dealing with sensitive information, HTTPS is the expected baseline.",
  },
  {
    title: "What is TLS?",
    body:
      "TLS is the protocol that creates the protected connection. It helps keep information private, confirms the website domain is the one you intended to visit, and helps prevent silent tampering while data is in transit.",
  },
  {
    title: "How to inspect HTTPS yourself",
    body:
      "Check the address bar, inspect the domain name carefully, and use the browser’s site-information controls when you need more detail. Look at the certificate details, especially the website name, validity period, and issuer.",
  },
  {
    title: "HTTPS is not the same as safe",
    body:
      "A secure connection protects the path between you and the destination. It does not prove the destination is trustworthy. HTTPS plus a legitimate domain plus good judgement creates a much stronger safety picture.",
  },
];

// Cisco TLS Handshake Steps Data
const handshakeSteps = [
  {
    step: 1,
    title: "Client Hello",
    direction: "Browser → Server",
    directionType: "client-server",
    summary:
      "The browser reaches out to the server proposing cryptographic parameters, TLS 1.3 capability, and ephemeral key share.",
    technicalPayload:
      "TLSv1.3 Record Layer: Handshake Protocol: Client Hello\n" +
      "  Cipher Suites (2): TLS_AES_256_GCM_SHA384, TLS_CHACHA20_POLY1305_SHA256\n" +
      "  Extension: server_name (SNI) = sentinelux.org\n" +
      "  Extension: key_share = ECDHE Curve25519 public key [32 bytes]",
  },
  {
    step: 2,
    title: "Server Hello & Digital Certificate",
    direction: "Server → Browser",
    directionType: "server-client",
    summary:
      "The server selects the strongest cipher, supplies its own key share, and delivers its signed X.509 certificate chain.",
    technicalPayload:
      "TLSv1.3 Record Layer: Handshake Protocol: Server Hello\n" +
      "  Selected Cipher Suite: TLS_AES_256_GCM_SHA384\n" +
      "  Extension: key_share = ServerKeyShare [32 bytes]\n" +
      "  Certificate Chain: CN=sentinelux.org (Signed by ISRG Root X1)\n" +
      "  EncryptedExtensions + Finished MAC Verified",
  },
  {
    step: 3,
    title: "Cryptographic Key Derivation",
    direction: "Both Nodes (Internal)",
    directionType: "secure-both",
    summary:
      "Both client and server independently compute the identical Master Symmetric Key using Elliptic Curve Diffie-Hellman. Zero secrets are ever sent across the wire!",
    technicalPayload:
      "ECDHE Key Derivation Function (HKDF):\n" +
      "  Input: Client_Private_Key + Server_Public_Key\n" +
      "  Result: 256-bit AES Master Secret Key (Identical on both sides)\n" +
      "  Eavesdropper view: Has public keys, but cannot derive secret without solving discrete logarithms.",
  },
  {
    step: 4,
    title: "Symmetric Encrypted Tunnel Active",
    direction: "Bidirectional Encrypted Stream",
    directionType: "secure-both",
    summary:
      "All application traffic (passwords, cookies, HTML, APIs) is now wrapped in AES-256-GCM authenticated ciphertext. Tampering is mathematically impossible without detection.",
    technicalPayload:
      "TLSv1.3 Record Layer: Application Data Protocol: HTTP/2 or HTTP/3\n" +
      "  Payload: Encrypted Application Data [AES-GCM Authenticated Ciphertext]\n" +
      "  AEAD Authentication Tag: 128-bit Poly1305/GCM Tag (Ensures absolute integrity)",
  },
];

// Cisco Protocol Comparison Matrix Data
const protocolMatrix = [
  {
    feature: "Wire Format",
    http: "Cleartext ASCII",
    https: "Authenticated Ciphertext (AES-256 / ChaCha20)",
    risk: "Critical",
    riskClass: "risk-critical",
    icon: DocumentCheckIcon,
  },
  {
    feature: "Wireshark / Packet Sniffing",
    http: "Vulnerable: Passwords, session cookies & forms visible in plaintext",
    https: "Protected: Indecipherable cryptographic ciphertext",
    risk: "Critical",
    riskClass: "risk-critical",
    icon: ShieldExclamationIcon,
  },
  {
    feature: "Identity Verification",
    http: "None: Anyone can impersonate the server on local LAN/DNS",
    https: "Strong: Cryptographic X.509 Certificate signed by trusted CA",
    risk: "High",
    riskClass: "risk-high",
    icon: CheckBadgeIcon,
  },
  {
    feature: "Data Integrity & Tampering",
    http: "Vulnerable: ISPs or attackers can inject ads, tracking, or malware",
    https: "Tamper-Proof: AEAD cryptographic checksum drops altered packets",
    risk: "High",
    riskClass: "risk-high",
    icon: ShieldCheckIcon,
  },
  {
    feature: "Default Network Port",
    http: "TCP Port 80 (Unencrypted)",
    https: "TCP Port 443 (TLS Encapsulated)",
    risk: "Info",
    riskClass: "risk-secure",
    icon: ServerIcon,
  },
  {
    feature: "Modern Web Standards",
    http: "Blocked: Flagged 'Not Secure'; denied HTTP/2, service workers, geolocation",
    https: "Industry Baseline: Enables HTTP/2, HTTP/3, and safe browser APIs",
    risk: "Secure",
    riskClass: "risk-secure",
    icon: GlobeAltIcon,
  },
];

// Fallback Document Check Icon helper
function DocumentCheckIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      viewBox="0 0 24 24"
      aria-hidden="true"
      {...props}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

// Certificate Scenarios Data
const certScenarios = {
  valid: {
    status: "Valid & Trusted",
    statusClass: "cert-status-tag",
    domain: "sentinelux.org",
    sans: "sentinelux.org, *.sentinelux.org, api.sentinelux.org",
    issuer: "Let's Encrypt Authority X3 (Root: ISRG Root X1)",
    cipher: "TLS_AES_256_GCM_SHA384 (256-bit AEAD)",
    protocol: "TLS 1.3 (RFC 8446)",
    validity: "Valid until Apr 24, 2026 (Auto-renewal active)",
    keyExchange: "ECDHE with X25519 (Elliptic Curve)",
    hsts: "max-age=63072000; includeSubDomains; preload",
    chain: [
      "ISRG Root X1 (Built-in Browser Trust Store)",
      "└── R3 Intermediate CA (Let's Encrypt)",
      "    └── sentinelux.org (Server Certificate)",
    ],
  },
  expired: {
    status: "Certificate Expired",
    statusClass: "cert-status-tag error",
    domain: "sentinelux.org",
    sans: "sentinelux.org, *.sentinelux.org",
    issuer: "Let's Encrypt Authority X3",
    cipher: "TLS_AES_256_GCM_SHA384",
    protocol: "TLS 1.3",
    validity: "Expired 4 days ago (March 18, 2026)",
    keyExchange: "ECDHE X25519",
    hsts: "Failed (Certificate Validation Error)",
    chain: [
      "ISRG Root X1",
      "└── R3 Intermediate CA",
      "    └── [EXPIRED] sentinelux.org ⚠️ (NET::ERR_CERT_DATE_INVALID)",
    ],
  },
  mismatch: {
    status: "Host Mismatch (Spoof)",
    statusClass: "cert-status-tag error",
    domain: "portal-login-secure.biz (Does not match sentinelux.org)",
    sans: "portal-login-secure.biz, *.portal-login-secure.biz",
    issuer: "Free SSL CA Automated",
    cipher: "TLS_AES_128_GCM_SHA256",
    protocol: "TLS 1.3",
    validity: "Valid timestamp, invalid domain",
    keyExchange: "ECDHE P-256",
    hsts: "Rejected by browser due to name mismatch",
    chain: [
      "Untrusted Root CA",
      "└── Lookalike Intermediate CA",
      "    └── portal-login-secure.biz ⚠️ (NET::ERR_CERT_COMMON_NAME_INVALID)",
    ],
  },
};

const checklistItems = [
  {
    id: "sender",
    title: "Who sent it?",
    detail: "Do you recognise the sender and is the address consistent with the real organisation?",
  },
  {
    id: "address",
    title: "Check the email address",
    detail: "Look beyond the display name. Attackers often impersonate trusted brands with lookalike addresses.",
  },
  {
    id: "link",
    title: "Inspect the real link",
    detail: "Hover or preview the destination and confirm the actual domain before you click.",
  },
  {
    id: "urgency",
    title: "Is there urgency?",
    detail: "Unusual pressure is a classic manipulation technique. Slow down and verify independently.",
  },
  {
    id: "sensitive",
    title: "Are they asking for credentials or money?",
    detail: "Legitimate organisations rarely ask for passwords, one-time codes, or payment details through unexpected links.",
  },
  {
    id: "verify",
    title: "Verify independently",
    detail: "Contact the organisation through a channel you already trust, not the one in the suspicious message.",
  },
];

const responseSteps = [
  {
    title: "I clicked a suspicious link",
    text: "Close the page, avoid entering credentials, and do not download anything from the site. Keep your account details out of the page until you have confirmed it is trusted.",
    tone: "cyan",
  },
  {
    title: "I entered my password",
    text: "Change the password using the official website or app, switch on MFA, and review recent sessions or active device logins.",
    tone: "amber",
  },
  {
    title: "I entered bank or card details",
    text: "Contact the bank or card provider through an official channel, review recent transactions, and ask about blocking or replacing the card if needed.",
    tone: "red",
  },
  {
    title: "I downloaded a suspicious file",
    text: "Do not open it again. Preserve evidence, isolate the device if necessary, and scan or consult your security team before resuming normal use.",
    tone: "purple",
  },
  {
    title: "My account feels compromised",
    text: "Secure your email first, reset passwords, revoke unknown sessions, and review recovery methods and security settings.",
    tone: "green",
  },
  {
    title: "I think I have been scammed",
    text: "Preserve screenshots, emails, URLs, and transaction details while the evidence is still fresh and before any account changes are deleted.",
    tone: "blue",
  },
];

const incidentTimeline = [
  { time: "14:02", note: "Received unexpected message" },
  { time: "14:05", note: "Clicked a shortened link from a familiar-looking sender" },
  { time: "14:07", note: "Entered a password into a fake sign-in page" },
  { time: "14:10", note: "Received a login alert and reset access immediately" },
  { time: "14:18", note: "Reviewed active devices and removed unknown sessions" },
];

const toneMap: Record<string, string> = {
  cyan: "resource-tone-cyan",
  amber: "resource-tone-amber",
  red: "resource-tone-red",
  purple: "resource-tone-purple",
  green: "resource-tone-green",
  blue: "resource-tone-blue",
};

export default function ResourcesPage() {
  // Cisco Interactive Guide States
  const [ciscoTab, setCiscoTab] = useState<"handshake" | "matrix" | "inspector" | "threat">("handshake");
  const [selectedStep, setSelectedStep] = useState<number>(1);
  const [snifferMode, setSnifferMode] = useState<"http" | "https">("http");
  const [certMode, setCertMode] = useState<"valid" | "expired" | "mismatch">("valid");
  const [guideChecks, setGuideChecks] = useState<Record<string, boolean>>({
    protocol: true,
    domain: true,
    cert: false,
    mixed: false,
  });

  // Phishing Checklist State
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const progress = useMemo(() => {
    const total = checklistItems.length;
    const done = Object.values(checked).filter(Boolean).length;
    return Math.round((done / total) * 100);
  }, [checked]);

  const toggle = (id: string) => {
    setChecked((current) => ({ ...current, [id]: !current[id] }));
  };

  const toggleGuideCheck = (id: string) => {
    setGuideChecks((current) => ({ ...current, [id]: !current[id] }));
  };

  const currentCert = certScenarios[certMode];

  return (
    <main className="resources-page">
      <div className="resource-shell">
        {/* Top Header */}
        <header className="resource-header">
          <div className="brand-lockup">
            <div className="brand-mark">S</div>
            <div>
              <div className="eyebrow tiny">SENTINELUX</div>
              <div className="brand-wordmark">
                sentinel<span>UX</span>
              </div>
            </div>
          </div>

          <nav className="resource-nav" aria-label="Secondary navigation">
            <a href="/">Overview</a>
            <a href="/resources" className="active">
              Resources
            </a>
            <a href="/learn">Learning</a>
            <a href="/check">Safety check</a>
          </nav>

          <a className="cta-inline" href="/check">
            Check a website
            <ArrowRightIcon />
          </a>
        </header>

        {/* Hero Section */}
        <section className="resource-hero">
          <div className="hero-copy">
            <p className="eyebrow bright">
              <span /> LEARN · PREVENT · RESPOND
            </p>
            <h1>
              <span className="hero-gradient-text">Security guidance</span> that feels{" "}
              <span className="hero-glow-text">clear, calm, and useful.</span>
            </h1>
            <p className="hero-text">
              Built to help people understand how secure connections work, how to spot phishing,
              and what to do when something feels wrong.
            </p>
            <div className="hero-actions">
              <a className="primary-cta" href="#https-guide">
                Read HTTPS guide
                <ArrowRightIcon />
              </a>
              <a className="text-cta" href="#phishing-checklist">
                Phishing checklist
                <ChevronRightIcon />
              </a>
            </div>
          </div>

          <div className="hero-panel" aria-label="Security summary panel">
            <div className="panel-topline">
              <span className="status-dot" /> Domain safety signals
            </div>

            <div className="panel-metric">
              <div className="metric-icon">
                <LockClosedIcon />
              </div>
              <div>
                <small>SECURE CONNECTION</small>
                <strong>HTTPS enabled</strong>
              </div>
            </div>

            <div className="signal-stack">
              <div>
                <span>Trust signal</span>
                <strong>86/100</strong>
              </div>
              <div className="mini-bar">
                <i />
                <i />
                <i />
                <i />
                <i className="muted" />
              </div>
            </div>

            <ul className="panel-list">
              <li>
                <CheckCircleIcon /> Valid security indicators
              </li>
              <li>
                <CheckCircleIcon /> Verified domain context
              </li>
              <li>
                <CheckCircleIcon /> Clear next steps
              </li>
            </ul>
          </div>
        </section>

        {/* Top Quick Metrics */}
        <section className="top-metrics">
          <div className="metric-card panel-surface">
            <div className="card-label">Learn</div>
            <strong>HTTPS & TLS 1.3</strong>
            <span>Wire encryption & handshakes</span>
          </div>
          <div className="metric-card panel-surface">
            <div className="card-label">Prevent</div>
            <strong>Phishing</strong>
            <span>Quick signal checks & domain spoofing</span>
          </div>
          <div className="metric-card panel-surface">
            <div className="card-label">Respond</div>
            <strong>Incidents</strong>
            <span>Calm next steps & evidence timelines</span>
          </div>
          <div className="metric-card panel-surface">
            <div className="card-label">Readiness</div>
            <strong>96%</strong>
            <span>Safe behaviour baseline</span>
          </div>
        </section>

        {/* ==================================================================
            CISCO-GRADE TECHNICAL ARCHITECTURE SECTION: PLAIN-LANGUAGE HTTPS
            ================================================================== */}
        <section className="cisco-guide-wrapper panel-surface" id="https-guide">
          {/* Cisco Document Header */}
          <div className="cisco-doc-header">
            <div className="cisco-breadcrumbs">
              <span>RESOURCES</span>
              <span className="separator">/</span>
              <span>ARCHITECTURE & GUIDES</span>
              <span className="separator">/</span>
              <span>TRANSPORT SECURITY</span>
            </div>

            <div className="cisco-title-row">
              <div>
                <h2>The Plain-Language Guide to HTTPS & TLS 1.3</h2>
                <p>
                  A complete, non-intimidating architectural guide explaining how Transport Layer
                  Security encrypts web traffic, why the browser padlock is often misunderstood,
                  and how to verify real security in everyday life.
                </p>
              </div>

              <div className="cisco-badge-group">
                <span className="cisco-pill cisco-pill-blue">
                  <KeyIcon style={{ width: 14, height: 14 }} />
                  TLS 1.3 / RFC 8446
                </span>
                <span className="cisco-pill cisco-pill-green">
                  <CheckBadgeIcon style={{ width: 14, height: 14 }} />
                  CISCO-ALIGNED SPEC
                </span>
                <span className="cisco-pill cisco-pill-dark">6 MIN READ</span>
              </div>
            </div>
          </div>

          {/* Cisco Spec Metadata Strip */}
          <div className="cisco-spec-strip">
            <div className="cisco-spec-item">
              <span>Standard:</span>
              <strong>TLS 1.3 (RFC 8446) / OWASP A02:2021</strong>
            </div>
            <div className="cisco-spec-divider" />
            <div className="cisco-spec-item">
              <span>Default Port:</span>
              <strong>TCP 443 (vs Cleartext TCP 80)</strong>
            </div>
            <div className="cisco-spec-divider" />
            <div className="cisco-spec-item">
              <span>Recommended Ciphers:</span>
              <strong>AES-256-GCM / ChaCha20-Poly1305</strong>
            </div>
            <div className="cisco-spec-divider" />
            <div className="cisco-spec-item">
              <span>Audience:</span>
              <strong>Developers, Teams & Everyday Users</strong>
            </div>
          </div>

          {/* Cisco Two-Column Layout */}
          <div className="cisco-grid">
            {/* Left/Main Technical Content Area */}
            <div className="cisco-main-content">
              {/* Cisco Interactive Tab Navigation */}
              <div className="cisco-tabs-bar" role="tablist">
                <button
                  className={`cisco-tab-button ${ciscoTab === "handshake" ? "active" : ""}`}
                  onClick={() => setCiscoTab("handshake")}
                  role="tab"
                  aria-selected={ciscoTab === "handshake"}
                >
                  <ArrowsRightLeftIcon />
                  1. TLS 1.3 Handshake
                </button>
                <button
                  className={`cisco-tab-button ${ciscoTab === "matrix" ? "active" : ""}`}
                  onClick={() => setCiscoTab("matrix")}
                  role="tab"
                  aria-selected={ciscoTab === "matrix"}
                >
                  <ShieldCheckIcon />
                  2. HTTP vs HTTPS Matrix
                </button>
                <button
                  className={`cisco-tab-button ${ciscoTab === "inspector" ? "active" : ""}`}
                  onClick={() => setCiscoTab("inspector")}
                  role="tab"
                  aria-selected={ciscoTab === "inspector"}
                >
                  <ComputerDesktopIcon />
                  3. Certificate Inspector
                </button>
                <button
                  className={`cisco-tab-button ${ciscoTab === "threat" ? "active" : ""}`}
                  onClick={() => setCiscoTab("threat")}
                  role="tab"
                  aria-selected={ciscoTab === "threat"}
                >
                  <ExclamationTriangleIcon />
                  4. The Padlock Fallacy
                </button>
              </div>

              {/* TAB 1: Visual TLS Handshake Flow */}
              {ciscoTab === "handshake" && (
                <div className="handshake-container">
                  <div className="handshake-intro">
                    <h3>Interactive Protocol Handshake (TLS 1.3 1-RTT)</h3>
                    <p>
                      In modern TLS 1.3, the connection is negotiated in a single round-trip (1-RTT).
                      Click any step below to inspect the cryptographic parameters exchanged between
                      your browser and the server.
                    </p>
                  </div>

                  <div className="handshake-flow">
                    {handshakeSteps.map((stepItem) => {
                      const isSelected = selectedStep === stepItem.step;
                      return (
                        <div
                          key={stepItem.step}
                          className={`handshake-step ${isSelected ? "is-selected" : ""}`}
                          onClick={() => setSelectedStep(stepItem.step)}
                        >
                          <div className="step-number-bubble">{stepItem.step}</div>
                          <div className="step-details">
                            <div className="step-header">
                              <strong>{stepItem.title}</strong>
                              <span className={`direction-tag ${stepItem.directionType}`}>
                                {stepItem.direction}
                              </span>
                            </div>
                            <p className="step-body">{stepItem.summary}</p>
                            {isSelected && (
                              <div className="step-payload">
                                <pre style={{ margin: 0 }}>{stepItem.technicalPayload}</pre>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="cisco-advisory cisco-advisory-tip">
                    <InformationCircleIcon className="cisco-advisory-icon" />
                    <div className="cisco-advisory-body">
                      <span className="cisco-advisory-tag">CISCO TECHNICAL NOTE</span>
                      <strong>Zero-Knowledge Key Derivation</strong>
                      <p>
                        Notice that neither the browser nor the server ever sends the private key or the
                        master session key over the wire. Using Elliptic Curve Diffie-Hellman (ECDHE),
                        both sides compute the identical secret independently. Even an adversary recording
                        all network traffic on the wire cannot calculate the session key.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Cisco Technical Protocol Matrix */}
              {ciscoTab === "matrix" && (
                <div className="matrix-container">
                  <div className="matrix-header">
                    <h3>HTTP vs. HTTPS Security Matrix</h3>
                    <p>
                      A side-by-side protocol comparison evaluating exposure to Man-in-the-Middle (MitM)
                      attacks, packet sniffing, and modern web browser security constraints.
                    </p>
                  </div>

                  <div className="cisco-matrix-table-wrapper">
                    <table className="cisco-matrix-table">
                      <thead>
                        <tr>
                          <th>Vector / Attribute</th>
                          <th>HTTP (Cleartext TCP 80)</th>
                          <th>HTTPS (TLS 1.3 TCP 443)</th>
                          <th>Risk Severity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {protocolMatrix.map((row) => {
                          const Icon = row.icon;
                          return (
                            <tr key={row.feature}>
                              <td className="feature-cell">
                                <Icon />
                                {row.feature}
                              </td>
                              <td className="http-cell">{row.http}</td>
                              <td className="https-cell">{row.https}</td>
                              <td>
                                <span className={`risk-pill ${row.riskClass}`}>{row.risk}</span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* Packet Sniffer Simulator */}
                  <div className="packet-sniffer-box">
                    <div className="sniffer-tabs">
                      <span style={{ color: "#79d6ff", fontSize: 11, fontWeight: 700, padding: "4px 0" }}>
                        Wireshark Simulation:
                      </span>
                      <button
                        className={`sniffer-tab-btn ${snifferMode === "http" ? "active" : ""}`}
                        onClick={() => setSnifferMode("http")}
                      >
                        HTTP Packet (Cleartext)
                      </button>
                      <button
                        className={`sniffer-tab-btn ${snifferMode === "https" ? "active" : ""}`}
                        onClick={() => setSnifferMode("https")}
                      >
                        HTTPS Packet (TLS Encrypted)
                      </button>
                    </div>

                    <div className="sniffer-content">
                      {snifferMode === "http" ? (
                        <>
                          <div>Frame 42: 342 bytes on wire (2736 bits)</div>
                          <div>Internet Protocol Version 4, Src: 192.168.1.105, Dst: 93.184.216.34</div>
                          <div>Transmission Control Protocol, Src Port: 52410, Dst Port: 80</div>
                          <div style={{ marginTop: 8 }}>Hypertext Transfer Protocol (UNENCRYPTED):</div>
                          <div className="highlight-danger">
                            POST /api/v1/auth/login HTTP/1.1\r\n
                            Host: unencrypted-example.com\r\n
                            User-Agent: Mozilla/5.0 ...\r\n
                            Content-Type: application/x-www-form-urlencoded\r\n
                            \r\n
                            username=cisco_admin&password=SecretPassword2026!&token=sess_8f93a9
                          </div>
                          <div style={{ color: "#ef4444", marginTop: 6 }}>
                            ⚠️ ALERT: Credentials and session tokens visible in plaintext to any party on the local network.
                          </div>
                        </>
                      ) : (
                        <>
                          <div>Frame 88: 412 bytes on wire (3296 bits)</div>
                          <div>Internet Protocol Version 4, Src: 192.168.1.105, Dst: 104.18.22.45</div>
                          <div>Transmission Control Protocol, Src Port: 53120, Dst Port: 443</div>
                          <div style={{ marginTop: 8 }}>Transport Layer Security (TLSv1.3 Authenticated Ciphertext):</div>
                          <div className="highlight-secure">
                            17 03 03 01 80 4a d9 f8 2c 91 03 e4 7b 90 e8 12 | ..J.....&#123;...<br />
                            c2 41 fa b0 89 22 17 de 39 88 af 11 cc 80 19 de | .A..."..9.......<br />
                            7f 29 a1 b8 00 f2 e9 1c ee 54 81 7a 92 ba 8e 40 | .)......T.z...@<br />
                            [Encrypted Application Data: 384 bytes] [AEAD Auth Tag: 16 bytes]
                          </div>
                          <div style={{ color: "#4ade80", marginTop: 6 }}>
                            ✓ SECURE: Cryptographic ciphertext and authentication tag prevent inspection or tampering.
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Interactive Certificate Inspector */}
              {ciscoTab === "inspector" && (
                <div className="cert-inspector-wrapper">
                  <div className="handshake-intro">
                    <h3>Browser X.509 Certificate Inspector</h3>
                    <p>
                      Inspect how digital certificates validate domain ownership, bind public keys,
                      and establish the cryptographic chain of trust to root certificate authorities.
                    </p>

                    <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
                      <button
                        className={`cisco-pill ${certMode === "valid" ? "cisco-pill-green" : "cisco-pill-dark"}`}
                        onClick={() => setCertMode("valid")}
                      >
                        ✓ Valid Sentinelux Cert
                      </button>
                      <button
                        className={`cisco-pill ${certMode === "expired" ? "cisco-pill-blue" : "cisco-pill-dark"}`}
                        onClick={() => setCertMode("expired")}
                      >
                        ⚠️ Expired Cert Scenario
                      </button>
                      <button
                        className={`cisco-pill ${certMode === "mismatch" ? "cisco-pill-blue" : "cisco-pill-dark"}`}
                        onClick={() => setCertMode("mismatch")}
                      >
                        ⛔ Name Mismatch Spoof
                      </button>
                    </div>
                  </div>

                  <div className="cert-window">
                    <div className="cert-window-header">
                      <div className="cert-window-title">
                        <LockClosedIcon />
                        <span>Certificate Viewer: {currentCert.domain}</span>
                      </div>
                      <span className={currentCert.statusClass}>{currentCert.status}</span>
                    </div>

                    <div className="cert-window-body">
                      <div className="cert-field-group">
                        <small>Common Name (CN)</small>
                        <div className="field-value">{currentCert.domain}</div>
                      </div>

                      <div className="cert-field-group">
                        <small>Certificate Authority (Issuer)</small>
                        <div className="field-value">{currentCert.issuer}</div>
                      </div>

                      <div className="cert-field-group">
                        <small>Subject Alternative Names (SAN)</small>
                        <div className="field-value">{currentCert.sans}</div>
                      </div>

                      <div className="cert-field-group">
                        <small>Cipher Suite & Key Size</small>
                        <div className="field-value">{currentCert.cipher}</div>
                      </div>

                      <div className="cert-field-group">
                        <small>Validity Status</small>
                        <div className="field-value">{currentCert.validity}</div>
                      </div>

                      <div className="cert-field-group">
                        <small>HSTS Policy</small>
                        <div className="field-value">{currentCert.hsts}</div>
                      </div>

                      <div className="cert-chain-box">
                        <p>Certification Path Hierarchy</p>
                        <div className="cert-hierarchy">
                          {currentCert.chain.map((node, i) => (
                            <div
                              key={node}
                              className={`cert-hierarchy-node ${i === currentCert.chain.length - 1 ? "active-cert" : ""}`}
                              style={{ "--depth": i } as React.CSSProperties}
                            >
                              {node}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="cisco-advisory cisco-advisory-tip">
                    <InformationCircleIcon className="cisco-advisory-icon" />
                    <div className="cisco-advisory-body">
                      <span className="cisco-advisory-tag">BEST PRACTICE: HSTS PRELOADING</span>
                      <strong>Eliminating SSL Stripping</strong>
                      <p>
                        Without HTTP Strict Transport Security (HSTS), an attacker can intercept the initial
                        unencrypted HTTP request and prevent the browser from upgrading to HTTPS (SSL Stripping).
                        Always enforce HSTS headers with long max-age and submit your domain to the HSTS preload list.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Padlock Fallacy & Threat Model */}
              {ciscoTab === "threat" && (
                <div className="threat-model-container">
                  <div className="handshake-intro">
                    <h3>The Padlock Mirage: Encryption vs. Trustworthiness</h3>
                    <p>
                      One of the most dangerous misconceptions in modern cybersecurity is confusing
                      <strong> transport encryption</strong> with <strong>destination legitimacy</strong>.
                      Understand the critical boundary between what TLS solves and what it leaves vulnerable.
                    </p>
                  </div>

                  <div className="truth-grid">
                    <div className="truth-card guarantees">
                      <h4>
                        <CheckCircleIcon /> What the Padlock Guarantees
                      </h4>
                      <ul>
                        <li>
                          <CheckCircleIcon />
                          <span>
                            <strong>Encrypted Wire:</strong> Data cannot be read by coffee shop Wi-Fi snoops or intermediate ISPs.
                          </span>
                        </li>
                        <li>
                          <CheckCircleIcon />
                          <span>
                            <strong>Anti-Tampering:</strong> The content received by your browser was not silently modified in transit.
                          </span>
                        </li>
                        <li>
                          <CheckCircleIcon />
                          <span>
                            <strong>Cryptographic Key Match:</strong> The server holds the private key corresponding to the named certificate.
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div className="truth-card fallacies">
                      <h4>
                        <XCircleIcon /> What the Padlock DOES NOT Guarantee
                      </h4>
                      <ul>
                        <li>
                          <XCircleIcon />
                          <span>
                            <strong>No Legitimacy Guarantee:</strong> Over 80% of active phishing sites run valid HTTPS certificates.
                          </span>
                        </li>
                        <li>
                          <XCircleIcon />
                          <span>
                            <strong>No Fraud Protection:</strong> A scammer can easily obtain a legitimate free SSL certificate for a fake domain.
                          </span>
                        </li>
                        <li>
                          <XCircleIcon />
                          <span>
                            <strong>No Malware Immunity:</strong> Malicious downloads and ransomware can be delivered over secure HTTPS pipes.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="cisco-advisory cisco-advisory-warning">
                    <ExclamationTriangleIcon className="cisco-advisory-icon" />
                    <div className="cisco-advisory-body">
                      <span className="cisco-advisory-tag">CISCO SECURITY ADVISORY</span>
                      <strong>Lookalike / Punycode Phishing Traps</strong>
                      <p>
                        Attackers register lookalike domains like <code>paypa1.com</code> or <code>my-bank-secure-login.net</code>
                        and generate real, valid HTTPS certificates in under 60 seconds. When victims see the green padlock,
                        they assume the site is safe. Always verify the exact character spelling of the domain!
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Cisco Interactive Verification Checklist */}
              <div className="guide-interactive-check">
                <h4>Interactive Inspection Checklist: How to Verify HTTPS</h4>
                <div className="guide-check-items">
                  <label className={`guide-check-item ${guideChecks.protocol ? "checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={guideChecks.protocol}
                      onChange={() => toggleGuideCheck("protocol")}
                    />
                    <span>1. Verify the URL explicitly begins with <strong>https://</strong>, not http://</span>
                  </label>

                  <label className={`guide-check-item ${guideChecks.domain ? "checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={guideChecks.domain}
                      onChange={() => toggleGuideCheck("domain")}
                    />
                    <span>2. Scrutinize the domain name letter-by-letter to rule out character substitutions</span>
                  </label>

                  <label className={`guide-check-item ${guideChecks.cert ? "checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={guideChecks.cert}
                      onChange={() => toggleGuideCheck("cert")}
                    />
                    <span>3. Click browser site controls to inspect Certificate Issuer, Validity, and SAN list</span>
                  </label>

                  <label className={`guide-check-item ${guideChecks.mixed ? "checked" : ""}`}>
                    <input
                      type="checkbox"
                      checked={guideChecks.mixed}
                      onChange={() => toggleGuideCheck("mixed")}
                    />
                    <span>4. Verify there are no Mixed Content warnings (HTTP images or scripts on HTTPS page)</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Sticky Cisco Sidebar Navigation */}
            <aside className="cisco-sidebar">
              <div className="cisco-toc-widget">
                <h4>Guide Navigation</h4>
                <div className="cisco-toc-list">
                  <a
                    href="#https-guide"
                    className={`cisco-toc-link ${ciscoTab === "handshake" ? "active" : ""}`}
                    onClick={() => setCiscoTab("handshake")}
                  >
                    <span>1. TLS 1.3 Handshake</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                  <a
                    href="#https-guide"
                    className={`cisco-toc-link ${ciscoTab === "matrix" ? "active" : ""}`}
                    onClick={() => setCiscoTab("matrix")}
                  >
                    <span>2. HTTP vs HTTPS Matrix</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                  <a
                    href="#https-guide"
                    className={`cisco-toc-link ${ciscoTab === "inspector" ? "active" : ""}`}
                    onClick={() => setCiscoTab("inspector")}
                  >
                    <span>3. Certificate Inspector</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                  <a
                    href="#https-guide"
                    className={`cisco-toc-link ${ciscoTab === "threat" ? "active" : ""}`}
                    onClick={() => setCiscoTab("threat")}
                  >
                    <span>4. The Padlock Fallacy</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                  <a href="#phishing-checklist" className="cisco-toc-link">
                    <span>5. Phishing Checklist</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                  <a href="#incident-playbook" className="cisco-toc-link">
                    <span>6. Incident Playbook</span>
                    <ChevronRightIcon style={{ width: 13, height: 13 }} />
                  </a>
                </div>
              </div>

              <div className="cisco-side-card">
                <div className="eyebrow tiny" style={{ marginBottom: 4 }}>
                  <span></span> CISCO ARCHITECTURE RULE
                </div>
                <h4>Encryption ≠ Intent</h4>
                <p>
                  TLS protects data in transit between two endpoints. It has no mechanism to determine if
                  the recipient at the other end is a legitimate bank or an offshore scam operation.
                </p>
              </div>

              <div className="cisco-side-card cisco-scanner-card">
                <div className="eyebrow tiny light" style={{ marginBottom: 4 }}>
                  <span></span> SENTINELUX SAFETY CHECK
                </div>
                <h4>Verify Your Own Website</h4>
                <p>
                  Scan your domain’s HTTPS configuration, TLS version, HSTS preloading, and public headers in 30 seconds.
                </p>
                <a className="primary-cta" href="/check" style={{ width: "100%", textAlign: "center" }}>
                  Run Free Check
                  <ArrowRightIcon />
                </a>
              </div>
            </aside>
          </div>
        </section>

        {/* ==================================================================
            PHISHING CHECKLIST SECTION
            ================================================================== */}
        <section className="checklist-layout" id="phishing-checklist">
          <div className="panel-surface checklist-panel">
            <div className="section-head">
              <div>
                <p className="eyebrow">
                  <span /> CHECKLIST
                </p>
                <h2>Before You Click: A Phishing Checklist</h2>
              </div>
              <span className="pill pill-violet">Prevent</span>
            </div>

            <div className="checklist-items">
              {checklistItems.map((item) => {
                const isChecked = Boolean(checked[item.id]);

                return (
                  <label
                    className={`checklist-item ${isChecked ? "is-checked" : ""}`}
                    key={item.id}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggle(item.id)}
                    />

                    <div>
                      <strong>{item.title}</strong>
                      <p>{item.detail}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="panel-surface score-panel">
            <div className="score-topline">
              <p className="eyebrow">
                <span /> AWARENESS SCORE
              </p>

              <strong>{progress}%</strong>
            </div>

            <div className="score-bar">
              <span style={{ width: `${progress}%` }} />
            </div>

            <div className="score-box">
              <strong>Best practice</strong>
              <p>
                Do not rely on the sender display name, urgency level, or padlock alone.
                Verify the destination domain and confirm unusual requests using a channel
                you already trust.
              </p>
            </div>

            <div className="alert-panel">
              <div className="callout-icon amber">
                <ShieldCheckIcon />
              </div>

              <div>
                <strong>Suspicion triggers</strong>
                <ul>
                  <li>Unexpected urgency</li>
                  <li>Requests for passwords or codes</li>
                  <li>Brand lookalikes or mismatched domains</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            INCIDENT PLAYBOOK SECTION
            ================================================================== */}
        <section className="playbook panel-surface" id="incident-playbook">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <span /> PLAYBOOK
              </p>
              <h2>What to do when something feels off</h2>
            </div>
            <span className="pill pill-red">Respond</span>
          </div>

          <div className="response-grid">
            {responseSteps.map((step) => (
              <div className={`response-card ${toneMap[step.tone]}`} key={step.title}>
                <strong>{step.title}</strong>
                <p>{step.text}</p>
              </div>
            ))}
          </div>

          <div className="playbook-lower">
            <div className="timeline panel-surface-inner">
              <div className="timeline-header">
                <ClockIcon />
                <strong>Evidence timeline</strong>
              </div>
              <div className="timeline-list">
                {incidentTimeline.map((item) => (
                  <div className="timeline-item" key={item.time}>
                    <div className="timeline-dot" />
                    <div>
                      <small>{item.time}</small>
                      <p>{item.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="action-box panel-surface-inner">
              <strong>Immediate action plan</strong>
              <ul>
                <li>Stop interacting with the suspicious message or page</li>
                <li>Preserve screenshots, links, emails, and files</li>
                <li>Change affected passwords through a trusted channel</li>
                <li>Enable MFA and review active sessions</li>
                <li>Contact your bank, support team, or security lead if needed</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Final Callout Banner */}
        <section className="final-banner panel-surface">
          <div>
            <p className="eyebrow light">
              <span /> ARCHITECTURAL DEFENSE
            </p>
            <h3>Learn. Prevent. Respond.</h3>
          </div>
          <a className="primary-cta" href="/check">
            Check Your Website Now
            <ArrowRightIcon />
          </a>
        </section>
      </div>
    </main>
  );
}
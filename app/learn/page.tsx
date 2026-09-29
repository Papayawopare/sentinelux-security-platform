"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import "./learn.css";
import {
  EnvelopeIcon,
  KeyIcon,
  LockClosedIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ChevronRightIcon,
  ClockIcon,
  XMarkIcon,
  AcademicCapIcon,
  BookmarkSquareIcon,
  GlobeAltIcon,
  ServerIcon,
  CheckBadgeIcon,
} from "@heroicons/react/24/outline";

type Lesson = {
  id: string;
  category: "everyday" | "business" | "technical";
  categoryLabel: string;
  title: string;
  duration: string;
  level: string;
  summary: string;
  icon: any;
  color: "pink" | "blue" | "cyan" | "purple" | "orange" | "red";
  keyTakeaway: string;
  redFlags: string[];
  practicalActions: string[];
  scenario: {
    title: string;
    context: string;
    question: string;
    options: string[];
    correctOption: number;
    explanation: string;
  };
};

const lessonsData: Lesson[] = [
  {
    id: "phishing",
    category: "everyday",
    categoryLabel: "Everyday & Business",
    title: "Phishing and Internet Fraud",
    duration: "5 min read",
    level: "Essential Baseline",
    summary:
      "Recognize psychological urgency, spoofed domains, lookalike characters, and invoice traps before clicking or entering passwords.",
    icon: EnvelopeIcon,
    color: "pink",
    keyTakeaway:
      "Never verify a suspicious communication using links or phone numbers inside the message itself. Inspect the exact top-level domain, not the sender display name.",
    redFlags: [
      "Artificial urgency demanding immediate password changes or payment within hours to avoid penalties",
      "Mismatched sender domain (e.g. support@paypa1-security.com or info@bank-notification.co)",
      "Unexpected attachments with executable extensions (.html, .iso, .zip, .exe)",
      "Vague greetings ('Dear Customer') accompanied by aggressive threats of service disruption",
    ],
    practicalActions: [
      "Inspect the full email address and domain name rather than trusting the display name",
      "Navigate to the service directly by typing the known URL into your browser address bar",
      "Confirm unexpected invoice or payment change requests via an independent out-of-band channel",
      "Report suspected phishing to your security team and national authority (csa.gov.gh)",
    ],
    scenario: {
      title: "Scenario: The Urgent CEO Vendor Wire Transfer",
      context:
        "You receive an urgent email seemingly from your Managing Director asking you to quickly wire $4,500 to a new supplier for a critical contract, with a note to keep it strictly confidential.",
      question: "What is the safest immediate action?",
      options: [
        "Process the payment right away because the MD stressed it was urgent and confidential.",
        "Reply directly to the email asking if it is authentic.",
        "Pause the payment and verify the request in person or via a known-good direct phone call.",
      ],
      correctOption: 2,
      explanation:
        "Business Email Compromise (BEC) regularly uses fake sender names and urgency. Always confirm unexpected financial requests through an independent, pre-established channel.",
    },
  },
  {
    id: "credentials",
    category: "everyday",
    categoryLabel: "Everyday Life",
    title: "Credential Safety & Passkeys",
    duration: "6 min read",
    level: "Foundational",
    summary:
      "Eliminate recycled passwords, adopt password managers, and transition to phishing-resistant passkeys and hardware security keys.",
    icon: KeyIcon,
    color: "blue",
    keyTakeaway:
      "Passkeys use cryptographic key pairs bound to specific domains, making credential theft and phishing technically impossible even if a fake site is visited.",
    redFlags: [
      "Reusing the same master password across personal email, banking, and shopping sites",
      "Relying exclusively on SMS 2FA which can be intercepted via SIM-swapping attacks",
      "Storing passwords in unencrypted text files, spreadsheets, or physical sticky notes",
      "Sharing accounts using plaintext chat or email rather than access delegation tools",
    ],
    practicalActions: [
      "Adopt a reputable encrypted password manager and generate unique 16+ character passphrases",
      "Transition primary accounts (Google, Microsoft, Apple, GitHub) to FIDO2 / WebAuthn Passkeys",
      "Upgrade 2FA from SMS to authenticator apps (TOTP) or hardware security keys (YubiKey)",
      "Periodically review active sessions and revoke unfamiliar or stale device tokens",
    ],
    scenario: {
      title: "Scenario: The Urgent Fraud Prevention Call",
      context:
        "Someone calls claiming to be from your bank's anti-fraud department. They state a suspicious charge is pending and ask you to read back the 6-digit code just texted to your phone to block it.",
      question: "How should you respond?",
      options: [
        "Read the 6-digit code quickly so the transaction can be stopped immediately.",
        "Never share one-time codes verbally; hang up and call the verified number on the back of your debit card.",
        "Give them half the digits to verify they are legitimate first.",
      ],
      correctOption: 1,
      explanation:
        "Legitimate banks never ask for one-time verification codes over the phone. The caller is actively attempting to trigger a password reset or authorize a transaction on your account.",
    },
  },
  {
    id: "https",
    category: "technical",
    categoryLabel: "Web & Technical",
    title: "HTTPS and Secure Forms",
    duration: "7 min read",
    level: "Technical Baseline",
    summary:
      "Understand encryption in transit, what the browser padlock guarantees, and how to verify form submission targets.",
    icon: LockClosedIcon,
    color: "cyan",
    keyTakeaway:
      "HTTPS guarantees your data is encrypted between your device and the destination server. It does not prove the website owner is trustworthy. Encryption plus domain verification equals true safety.",
    redFlags: [
      "Submitting login credentials or payment card details over unencrypted HTTP (Port 80)",
      "Browser certificate warning banners (Expired, Hostname Mismatch, Unknown CA)",
      "Assuming a padlock icon proves a website cannot be a phishing or scam site",
      "Mixed content warnings where forms or scripts load from insecure sources",
    ],
    practicalActions: [
      "Confirm the browser address bar displays https:// with the authentic root domain",
      "Inspect the certificate subject (CN / SAN) when connecting to high-value enterprise portals",
      "Refrain from entering sensitive information if the browser flags a TLS certificate issue",
      "Ensure web forms submit data strictly to secure HTTPS endpoints",
    ],
    scenario: {
      title: "Scenario: The Airport Wi-Fi Portal",
      context:
        "At an airport transit hub, a browser pop-up requests your email credentials to activate 'Free Wi-Fi', but the address bar displays http:// rather than https://.",
      question: "Why should you never enter credentials here?",
      options: [
        "Because free Wi-Fi is slower than mobile data.",
        "Unencrypted HTTP transmits credentials in cleartext, allowing anyone on the network to sniff passwords with packet capture tools.",
        "It is safe as long as you log out within 10 minutes.",
      ],
      correctOption: 1,
      explanation:
        "Without TLS encryption, every packet sent over open Wi-Fi can be intercepted and read in plain text by anyone on the same network using basic network sniffing tools.",
    },
  },
  {
    id: "headers",
    category: "technical",
    categoryLabel: "Web Architecture",
    title: "Defensive Security Headers",
    duration: "6 min read",
    level: "Architecture",
    summary:
      "Discover how HSTS, Content Security Policy (CSP), and X-Frame-Options enforce automatic client-side protections against injection and clickjacking.",
    icon: ShieldCheckIcon,
    color: "purple",
    keyTakeaway:
      "Security headers are lightweight HTTP response instructions that turn modern browsers into active defensive firewalls for your web visitors.",
    redFlags: [
      "Missing HSTS headers allowing network attackers to downgrade connections to plaintext HTTP",
      "Absence of X-Frame-Options or frame-ancestors enabling clickjacking iframe overlays",
      "Permissive or missing Content-Security-Policy (CSP) allowing untrusted inline script execution",
      "MIME-sniffing vulnerabilities from missing X-Content-Type-Options: nosniff",
    ],
    practicalActions: [
      "Deploy Strict-Transport-Security with max-age=31536000; includeSubDomains; preload",
      "Configure Content-Security-Policy to restrict unauthorized third-party scripts and frames",
      "Set X-Frame-Options: DENY or SAMEORIGIN to prevent malicious clickjacking frames",
      "Audit public headers using non-invasive tools like the SentinelUX Safe Check",
    ],
    scenario: {
      title: "Scenario: The Transparent Iframe Overlay",
      context:
        "A malicious site loads your company's user portal inside an invisible iframe directly over a 'Play Game' button, tricking users into accidentally approving account transfers.",
      question: "Which header completely stops this clickjacking attack?",
      options: [
        "Cache-Control: private, max-age=3600",
        "X-Frame-Options: DENY (or CSP frame-ancestors 'none')",
        "Access-Control-Allow-Origin: *",
      ],
      correctOption: 1,
      explanation:
        "X-Frame-Options: DENY commands the browser never to render the page inside a frame or iframe on any third-party domain, completely defusing clickjacking attacks.",
    },
  },
  {
    id: "updates",
    category: "business",
    categoryLabel: "Operational Hygiene",
    title: "Software Updates & Patch Hygiene",
    duration: "5 min read",
    level: "Operational",
    summary:
      "Why zero-day exploits matter, patch cadences, and managing updates safely across all personal devices, servers, and CMS platforms.",
    icon: ArrowPathIcon,
    color: "orange",
    keyTakeaway:
      "The vast majority of automated breaches exploit known vulnerabilities for which patches have been publicly available for weeks or months.",
    redFlags: [
      "Postponing critical operating system or browser updates for weeks or months",
      "Running unsupported end-of-life (EOL) operating systems or obsolete web frameworks",
      "Neglecting third-party CMS plugins, WordPress themes, and unmaintained packages",
      "Disabling automated security updates to avoid short system reboots",
    ],
    practicalActions: [
      "Enable automatic background updates for operating systems, mobile phones, and browsers",
      "Maintain a comprehensive asset register of hardware, software, and critical dependencies",
      "Establish a prioritized 14-day SLA for applying critical / high severity security patches",
      "Retire or air-gap legacy equipment that no longer receives vendor security updates",
    ],
    scenario: {
      title: "Scenario: The Emergency Zero-Day Advisory",
      context:
        "A critical zero-day vulnerability (CVSS 9.8) in a widely used web browser is reported as being actively exploited in the wild, with an emergency browser update issued today.",
      question: "What is the recommended organizational response?",
      options: [
        "Schedule the patch for the next standard quarterly maintenance cycle.",
        "Instruct users to immediately restart their browsers to apply the emergency security patch.",
        "Tell staff to browse in Incognito mode until next month.",
      ],
      correctOption: 1,
      explanation:
        "Actively exploited zero-days demand immediate mitigation. Applying browser updates immediately closes the attack surface before automated exploit kits can target your users.",
    },
  },
  {
    id: "response",
    category: "business",
    categoryLabel: "Crisis Playbook",
    title: "Incident Response & Digital First Aid",
    duration: "8 min read",
    level: "Crisis Playbook",
    summary:
      "The crucial first 15 minutes after a suspected compromise: network isolation, token revocation, evidence preservation, and official reporting.",
    icon: ExclamationTriangleIcon,
    color: "red",
    keyTakeaway:
      "Calm, disciplined containment prevents minor incidents from escalating into catastrophic breaches. Disconnect from networks, revoke credentials, preserve logs, and report.",
    redFlags: [
      "Panicking and abruptly rebooting or wiping a machine before capturing volatile logs",
      "Using a compromised device or email account to attempt password resets",
      "Concealing the incident from your organization's IT lead or executive team",
      "Paying extortion or ransom demands without consulting law enforcement authorities",
    ],
    practicalActions: [
      "Immediately isolate affected devices by disconnecting Wi-Fi and unplugging network cables",
      "Use an uncompromised secondary device to change master passwords and revoke active sessions",
      "Preserve evidence including email headers, timestamps, system screenshots, and logs",
      "Report cyber incidents to the Cyber Security Authority Ghana (csa.gov.gh) if warranted",
    ],
    scenario: {
      title: "Scenario: Sudden Ransomware Pop-up",
      context:
        "A finance officer opens an attachment and notice files on their computer rapidly renaming with an unfamiliar extension, followed by a ransom note demanding cryptocurrency.",
      question: "What is the very first physical action to take?",
      options: [
        "Pay the fee immediately so operations are not interrupted.",
        "Immediately unplug the network ethernet cable and turn off Wi-Fi to stop the malware from spreading to shared network drives, then notify IT.",
        "Delete the downloaded file and restart the computer repeatedly.",
      ],
      correctOption: 1,
      explanation:
        "Immediate physical network isolation stops lateral worm propagation across shared organizational servers and cloud sync directories, containing the blast radius.",
    },
  },
];

export default function LearnPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeModalLesson, setActiveModalLesson] = useState<Lesson | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>([]);
  const [scenarioAnswers, setScenarioAnswers] = useState<{ [key: string]: number | null }>({});

  // Load saved completed lessons from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sentinelux_completed_lessons");
      if (saved) {
        setCompletedLessonIds(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLessonCompletion = (lessonId: string) => {
    const updated = completedLessonIds.includes(lessonId)
      ? completedLessonIds.filter((id) => id !== lessonId)
      : [...completedLessonIds, lessonId];

    setCompletedLessonIds(updated);
    try {
      localStorage.setItem("sentinelux_completed_lessons", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const filteredLessons = useMemo(() => {
    if (selectedCategory === "all") return lessonsData;
    return lessonsData.filter(
      (lesson) => lesson.category === selectedCategory || lesson.categoryLabel.toLowerCase().includes(selectedCategory)
    );
  }, [selectedCategory]);

  const completionPercent = Math.round((completedLessonIds.length / lessonsData.length) * 100);

  return (
    <main className="learn-page">
      <div className="learn-shell">
        {/* Navigation Header */}
        <header className="learn-header">
          <Link href="/" className="brand-lockup">
            <div className="brand-mark">S</div>
            <div className="brand-wordmark">
              sentinel<span>UX</span>
            </div>
          </Link>

          <nav className="learn-nav">
            <Link href="/">Overview</Link>
            <Link href="/resources">Resources</Link>
            <Link href="/learn" className="active">Learning</Link>
            <Link href="/check">Safety check</Link>
          </nav>

          <Link className="cta-header-btn" href="/check">
            Check a website
            <ArrowRightIcon />
          </Link>
        </header>

        {/* Hero Section */}
        <section className="learn-hero">
          <div className="learn-hero-copy">
            <p className="learn-eyebrow">
              <span /> PRACTICAL CYBER DEFENSE
            </p>
            <h1>
              <span className="learn-gradient-text">Security skills</span> for{" "}
              <span className="learn-glow-text">real life.</span>
            </h1>
            <p className="learn-hero-lead">
              Short, interactive, practical lessons designed for everyday internet users,
              businesses, and teams. Build lasting digital safety habits without jargon or fear.
            </p>

            <div className="learn-hero-badges">
              <span className="learn-badge-pill">
                <AcademicCapIcon /> 6 Core Modules
              </span>
              <span className="learn-badge-pill">
                <ClockIcon /> ~5 min each
              </span>
              <span className="learn-badge-pill">
                <SparklesIcon /> Interactive Scenarios
              </span>
            </div>
          </div>

          <div className="learn-progress-card" aria-label="Learning progress dashboard">
            <div className="progress-header">
              <div className="progress-tag">
                <span className="status-dot-learn" /> Your Progress
              </div>
              <span className="progress-score">
                {completedLessonIds.length} / {lessonsData.length} Done
              </span>
            </div>

            <div className="progress-bar-container">
              <div className="progress-bar-track">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.max(completedLessonIds.length > 0 ? completionPercent : 5, 5)}%` }}
                />
              </div>
            </div>

            <div className="progress-stats-row">
              <span>{completionPercent}% completed</span>
              <span>
                {completedLessonIds.length === lessonsData.length
                  ? "All modules verified!"
                  : `${lessonsData.length - completedLessonIds.length} remaining`}
              </span>
            </div>

            <div className="progress-hint">
              <SparklesIcon />
              <span>Click any lesson to explore scenario breakdowns and verify your skills.</span>
            </div>
          </div>
        </section>

        {/* Filter & Switcher Bar */}
        <div className="filter-bar-section">
          <div className="filter-pills" role="tablist">
            <button
              className={`filter-btn ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All Modules ({lessonsData.length})
            </button>
            <button
              className={`filter-btn ${selectedCategory === "everyday" ? "active" : ""}`}
              onClick={() => setSelectedCategory("everyday")}
            >
              Everyday Life
            </button>
            <button
              className={`filter-btn ${selectedCategory === "business" ? "active" : ""}`}
              onClick={() => setSelectedCategory("business")}
            >
              Business & Teams
            </button>
            <button
              className={`filter-btn ${selectedCategory === "technical" ? "active" : ""}`}
              onClick={() => setSelectedCategory("technical")}
            >
              Web Architecture
            </button>
          </div>

          <div className="lesson-counter-badge">
            Showing {filteredLessons.length} practical lessons
          </div>
        </div>

        {/* Modules Grid */}
        <div className="modules-grid">
          {filteredLessons.map((lesson, idx) => {
            const Icon = lesson.icon;
            const isCompleted = completedLessonIds.includes(lesson.id);

            return (
              <article className="lesson-card" key={lesson.id} id={lesson.id}>
                <div className="card-top-row">
                  <div className={`card-icon-wrapper ${lesson.color}`}>
                    <Icon />
                  </div>

                  <span className={`card-status-badge ${isCompleted ? "completed" : "not-started"}`}>
                    {isCompleted ? (
                      <>
                        <CheckCircleIcon /> Completed
                      </>
                    ) : (
                      "Ready"
                    )}
                  </span>
                </div>

                <div className="card-index">MODULE 0{lessonsData.findIndex((l) => l.id === lesson.id) + 1}</div>
                <h2>{lesson.title}</h2>
                <p className="card-summary">{lesson.summary}</p>

                <div className="card-meta-row">
                  <div className="card-meta-item">
                    <ClockIcon />
                    <span>{lesson.duration}</span>
                  </div>
                  <div className="card-meta-item">
                    <BookmarkSquareIcon />
                    <span>{lesson.level}</span>
                  </div>
                </div>

                <button
                  className="card-action-btn"
                  onClick={() => setActiveModalLesson(lesson)}
                >
                  <span>{isCompleted ? "Review lesson" : "Start lesson"}</span>
                  <ArrowRightIcon />
                </button>
              </article>
            );
          })}
        </div>

        {/* Team / Organization Training Banner */}
        <section className="team-training-banner">
          <div className="team-banner-copy">
            <p className="learn-eyebrow">
              <span /> FOR ORGANISATIONS & TEAMS
            </p>
            <h3>Bring calm security confidence to every inbox</h3>
            <p>
              Equip your staff with realistic scenario-based training. Build an active defense
              culture that spots deceptive links, verifies wire transfers, and knows how to report
              incidents fast.
            </p>
          </div>

          <Link className="team-banner-cta" href="/check">
            Check Your Organisation&apos;s Domain
            <ArrowRightIcon />
          </Link>
        </section>
      </div>

      {/* Interactive Lesson Modal */}
      {activeModalLesson && (
        <div className="lesson-modal-backdrop" onClick={() => setActiveModalLesson(null)}>
          <div
            className="lesson-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-header">
              <div>
                <div className="modal-header-meta">
                  <span>{activeModalLesson.categoryLabel}</span>
                  <span>·</span>
                  <span>{activeModalLesson.duration}</span>
                  <span>·</span>
                  <span>{activeModalLesson.level}</span>
                </div>
                <h2>{activeModalLesson.title}</h2>
              </div>

              <button
                className="modal-close-btn"
                onClick={() => setActiveModalLesson(null)}
                aria-label="Close lesson modal"
              >
                <XMarkIcon />
              </button>
            </div>

            <div className="modal-body">
              {/* Key Takeaway */}
              <div className="modal-section">
                <h3>
                  <SparklesIcon /> Key Security Principle
                </h3>
                <div className="key-takeaway-box">{activeModalLesson.keyTakeaway}</div>
              </div>

              {/* Red Flags */}
              <div className="modal-section">
                <h3>
                  <ExclamationTriangleIcon /> Suspicion Triggers & Red Flags
                </h3>
                <ul className="red-flags-list">
                  {activeModalLesson.redFlags.map((flag) => (
                    <li key={flag}>
                      <ExclamationTriangleIcon />
                      <span>{flag}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Practical Actions */}
              <div className="modal-section">
                <h3>
                  <CheckBadgeIcon /> Immediate Best Practices
                </h3>
                <ul className="actions-list">
                  {activeModalLesson.practicalActions.map((action) => (
                    <li key={action}>
                      <CheckCircleIcon />
                      <span>{action}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Scenario */}
              <div className="modal-section">
                <h3>
                  <AcademicCapIcon /> Scenario Challenge
                </h3>
                <div className="scenario-box">
                  <div className="scenario-title">{activeModalLesson.scenario.title}</div>
                  <p className="scenario-context">{activeModalLesson.scenario.context}</p>
                  <div className="scenario-question">{activeModalLesson.scenario.question}</div>

                  <div className="scenario-options">
                    {activeModalLesson.scenario.options.map((opt, idx) => {
                      const selectedIdx = scenarioAnswers[activeModalLesson.id];
                      const isSelected = selectedIdx === idx;
                      const isCorrect = idx === activeModalLesson.scenario.correctOption;
                      const hasAnswered = selectedIdx !== undefined && selectedIdx !== null;

                      let btnClass = "scenario-opt-btn";
                      if (hasAnswered) {
                        if (isCorrect) btnClass += " correct";
                        else if (isSelected) btnClass += " wrong";
                      }

                      return (
                        <button
                          key={opt}
                          className={btnClass}
                          onClick={() => {
                            setScenarioAnswers((prev) => ({
                              ...prev,
                              [activeModalLesson.id]: idx,
                            }));
                          }}
                        >
                          <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                        </button>
                      );
                    })}
                  </div>

                  {scenarioAnswers[activeModalLesson.id] !== undefined &&
                    scenarioAnswers[activeModalLesson.id] !== null && (
                      <div
                        className={`scenario-feedback ${
                          scenarioAnswers[activeModalLesson.id] ===
                          activeModalLesson.scenario.correctOption
                            ? "correct"
                            : "wrong"
                        }`}
                      >
                        <strong>
                          {scenarioAnswers[activeModalLesson.id] ===
                          activeModalLesson.scenario.correctOption
                            ? "Correct decision! "
                            : "Not quite safe. "}
                        </strong>
                        {activeModalLesson.scenario.explanation}
                      </div>
                    )}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className={`completion-toggle-btn ${
                  completedLessonIds.includes(activeModalLesson.id)
                    ? "completed"
                    : "mark-done"
                }`}
                onClick={() => toggleLessonCompletion(activeModalLesson.id)}
              >
                {completedLessonIds.includes(activeModalLesson.id) ? (
                  <>
                    <CheckCircleIcon /> Completed (Click to Undo)
                  </>
                ) : (
                  <>
                    <CheckCircleIcon /> Mark Lesson Complete
                  </>
                )}
              </button>

              <button
                className="card-action-btn"
                style={{ width: "auto", margin: 0 }}
                onClick={() => setActiveModalLesson(null)}
              >
                Close & Return
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

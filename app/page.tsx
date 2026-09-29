"use client";

import { useState } from "react";
import { MegaNav } from "../components/mega-nav";
import { AccountMenu } from "../components/AccountMenu";
import "./demo-report.css";
import {
  ArrowRightIcon, CheckBadgeIcon, CheckCircleIcon, ChevronDownIcon,
  ClipboardDocumentCheckIcon, EnvelopeIcon, GlobeAltIcon, LockClosedIcon,
  MagnifyingGlassIcon, ShieldCheckIcon, SparklesIcon, UserGroupIcon
} from "@heroicons/react/24/outline";

const learnCards = [
  { icon: EnvelopeIcon, tag: "4 min lesson", title: "Spot phishing before it lands", copy: "Learn the quick signals that separate a real message from a convincing fake.", color: "pink" },
  { icon: LockClosedIcon, tag: "6 min lesson", title: "Make credentials work harder", copy: "Build password and sign-in habits that protect the accounts that matter.", color: "blue" },
  { icon: GlobeAltIcon, tag: "5 min lesson", title: "Read the signals of a safe site", copy: "Understand HTTPS, browser warnings, forms, and the privacy clues in front of you.", color: "orange" },
];

const safetyChecks = ["HTTPS and TLS configuration", "Redirect behaviour and security headers", "Cookie flags and mixed-content guidance", "Public metadata and remediation guidance"];

function NavItem({ label }: { label: string }) {
  return <button className="nav-item">{label}<ChevronDownIcon aria-hidden="true" /></button>;
}

export default function Home() {
  const [tab, setTab] = useState("teams");
  const [showDemoReport, setShowDemoReport] = useState(false);

  return (
    <main>
      <div className="announcement"><SparklesIcon /> New: phishing basics is now available for every learner <a href="/learn">Explore the learning hub <ArrowRightIcon /></a></div>
      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="SentinelUX home"><span className="mark">S</span>sentinel<span>UX</span></a>
        <MegaNav />
        <div className="header-actions"><AccountMenu /><a className="small-cta" href="/check">Check my website <ArrowRightIcon /></a></div>
      </header>

      <section className="hero" id="top">
        <div className="hero-grid" />
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
        <div className="hero-copy">
          <p className="eyebrow light"><span /> SAFETY-FIRST CYBER EDUCATION</p>
          <h1>Build a safer<br/><em>digital everyday.</em></h1>
          <p className="hero-text">Practical security learning and safe website checks for people, teams, and the communities they serve.</p>
          <div className="hero-actions"><a className="primary-cta" href="/check">Check my website <ArrowRightIcon /></a><a className="text-cta" href="/learn">Start learning <ArrowRightIcon /></a></div>
          <p className="consent-line"><CheckCircleIcon /> Owner verification required. No passwords, exploits, or intrusive testing.</p>
        </div>
        <div className="hero-panel" aria-label="SentinelUX safety dashboard preview">
          <div className="panel-top"><span className="status-dot" /> Domain readiness <span className="verified">Verified</span></div>
          <div className="panel-domain"><div className="domain-icon"><GlobeAltIcon /></div><div><small>YOUR VERIFIED DOMAIN</small><strong>yourwebsite.com</strong></div><CheckBadgeIcon /></div>
          <div className="readiness"><div><span>Safety readiness</span><strong>86<span>/100</span></strong></div><div className="meter"><i /><i /><i /><i /><i className="muted" /></div></div>
          <div className="panel-list"><p><CheckCircleIcon /> Secure connection enabled</p><p><CheckCircleIcon /> Privacy headers detected</p><p className="info"><ArrowRightIcon /> 2 improvement guides ready</p></div>
          <button onClick={() => setShowDemoReport(true)}>View safe report <ArrowRightIcon /></button>
        </div>
      </section>

      <section className="trust-strip"><p>BUILT FOR PEOPLE WHO WANT TO STAY ONE STEP AHEAD</p><div><span>PERSONAL</span><span>SMALL BUSINESS</span><span>TEAMS</span><span>COMMUNITIES</span><span>EDUCATORS</span></div></section>

      <section className="intro section"><p className="eyebrow"><span /> SECURITY SHOULD FEEL CLEAR</p><div className="split-heading"><h2>Know what matters.<br/><em>Do what helps.</em></h2><p>SentinelUX turns complex security topics into calm, actionable learningâ€”then gives verified website owners a safe way to understand their public security posture.</p></div></section>

      <section className="feature-grid section" id="learn">
        {learnCards.map(({ icon: Icon, tag, title, copy, color }) => <article className={`learn-card ${color}`} key={title}><div className="card-icon"><Icon /></div><p className="card-tag">{tag}</p><h3>{title}</h3><p>{copy}</p><a href="/learn">Explore lesson <ArrowRightIcon /></a></article>)}
      </section>

      <section className="scan-section" id="check"><div className="scan-art"><div className="scan-circle"><ShieldCheckIcon /><span>SAFE<br/>CHECK</span></div><div className="floating-chip chip-one"><LockClosedIcon /> Verified owner</div><div className="floating-chip chip-two"><CheckCircleIcon /> Consent recorded</div></div><div className="scan-copy"><p className="eyebrow"><span /> VERIFIED OWNERS ONLY</p><h2>Get clarity without<br/><em>crossing a line.</em></h2><p>Our safe check reviews public-facing safeguardsâ€”never attacks your site. First, we verify that you own or are authorised to assess the domain.</p><ul>{safetyChecks.map(item => <li key={item}><CheckCircleIcon />{item}</li>)}</ul><a className="primary-cta dark" href="/check">Start a safe check <ArrowRightIcon /></a><p className="fine-print"><ClipboardDocumentCheckIcon /> Consent is recorded and your report is private.</p></div></section>

      <section className="tabs-section section"><div className="tabs-intro"><p className="eyebrow"><span /> LEARN BY DOING</p><h2>Small steps.<br/><em>Stronger habits.</em></h2><p>Pick an area and start building a security practice that stays useful beyond the lesson.</p></div><div className="tabs-panel"><div className="tab-list">{[["teams","For teams"],["personal","For everyday life"],["website","For your website"]].map(([key,label]) => <button key={key} className={tab === key ? "active" : ""} onClick={() => setTab(key)}>{label}<ArrowRightIcon /></button>)}</div><div className="tab-content">{tab === "teams" && <><UserGroupIcon /><p className="tab-kicker">BUILD A HUMAN FIREWALL</p><h3>Bring confidence to every inbox.</h3><p>Give your team practical tools for recognising phishing, protecting credentials, and knowing when to report an incident.</p><a href="/learn">Explore team learning <ArrowRightIcon /></a></>}{tab === "personal" && <><LockClosedIcon /><p className="tab-kicker">YOUR DAILY DEFENCE</p><h3>Keep your digital life in your hands.</h3><p>Learn habits for safer accounts, devices, payments, and online conversations.</p><a href="/learn">Explore personal learning <ArrowRightIcon /></a></>}{tab === "website" && <><GlobeAltIcon /><p className="tab-kicker">SAFE SITE BASICS</p><h3>See the public signals your visitors see.</h3><p>Understand HTTPS, headers, cookies, and forms with a verified, non-invasive report.</p><a href="/learn">Explore website guidance <ArrowRightIcon /></a></>}</div></div></section>

      <section className="stats"><div><strong>100%</strong><p>permission-led<br/>checks</p></div><div><strong>0</strong><p>exploit attempts<br/>or password attacks</p></div><div><strong>1</strong><p>clear next step<br/>at a time</p></div></section>

      <section className="quiz-section section"><div><div className="quiz-badge"><EnvelopeIcon /></div><p className="eyebrow"><span /> TAKE THE 60-SECOND CHALLENGE</p><h2>Could you spot<br/><em>the phish?</em></h2><p>Try a short scenario and learn the signs scammers hope you will miss.</p><a className="primary-cta dark" href="/quiz">Try the phishing quiz <ArrowRightIcon /></a></div><div className="email-card"><div className="email-top"><span className="fake-avatar">A</span><div><strong>Accounts Team</strong><small>accounts@service-notice.co</small></div><span>Â·Â·Â·</span></div><p>Hi there, your account needs attention.</p><p>We noticed unusual activity. Confirm your details today to avoid interruption.</p><button>Review account</button><div className="email-hint"><MagnifyingGlassIcon /> Look closely at the sender address.</div></div></section>

      <section className="resources section"><div className="resources-head"><div><p className="eyebrow"><span /> KEEP EXPLORING</p><h2>Security made<br/><em>usable.</em></h2></div><a className="text-cta" href="/resources">See all resources <ArrowRightIcon /></a></div><div className="resource-grid"><article><div className="resource-image blue-art"><LockClosedIcon /></div><p>GUIDE Â· 7 MIN READ</p><h3>The plain-language guide to HTTPS</h3><a href="/resources">Read guide <ArrowRightIcon /></a></article><article><div className="resource-image pink-art"><EnvelopeIcon /></div><p>CHECKLIST Â· DOWNLOAD</p><h3>Before you click: a phishing checklist</h3><a href="/resources">Get checklist <ArrowRightIcon /></a></article><article><div className="resource-image orange-art"><ShieldCheckIcon /></div><p>PLAYBOOK Â· 10 MIN READ</p><h3>What to do when something feels off</h3><a href="/resources">Read playbook <ArrowRightIcon /></a></article></div></section>

      <section className="safety-promise"><p className="eyebrow light"><span /> A CLEARER WAY TO BUILD DEFENCE</p><h2>Security is a shared<br/><em>responsibility.</em></h2><p>SentinelUX exists to help people act with confidenceâ€”not fear. We teach, guide, and check with permission at every step.</p><a className="primary-cta" href="/profile">Meet the project <ArrowRightIcon /></a></section>

      <footer id="profile"><div className="footer-main"><div><a className="wordmark footer-mark" href="#top"><span className="mark">S</span>sentinel<span>UX</span></a><p>Practical security education for a safer digital world.</p><div className="socials"><a href="#">in</a><a href="#">ð•</a><a href="#">â—Ž</a></div></div><div><h4>Platform</h4><a href="/check">Safe website check</a><a href="/learn">Learning hub</a><a href="/quiz">Phishing quiz</a><a href="/security">Safety principles</a></div><div><h4>Learn</h4><a href="/learn">Credential safety</a><a href="/learn">HTTPS & forms</a><a href="/learn">Incident response</a><a href="/learn">For businesses</a></div><div><h4>Support</h4><a href="#">Contact</a><a href="https://www.csa.gov.gh" target="_blank">Report a concern</a><a href="https://www.csa.gov.gh" target="_blank">Cyber Security Authority Ghana</a><a href="/api/retention">Privacy & retention</a></div></div><div className="footer-bottom"><span>Â© 2026 SentinelUX. Built for safer digital spaces.</span><span>English (Ghana) Â· Privacy Â· Terms</span></div></footer>
      {showDemoReport && (
        <div className="demo-overlay" role="dialog" aria-modal="true" onClick={() => setShowDemoReport(false)}>
          <div className="demo-modal" onClick={event => event.stopPropagation()}>
            <button className="demo-close" onClick={() => setShowDemoReport(false)} aria-label="Close">×</button>
            <span className="demo-badge">DEMO REPORT · SAMPLE DATA</span>
            <h2>Safety readiness report</h2>
            <p className="demo-domain">yourwebsite.com · generated just now</p>

            <div className="demo-score-row">
              <strong>
                86<small>/100</small>
              </strong>
              <span>
                This is a sample report showing what your private results will look like once you verify and
                check a real domain.
              </span>
            </div>

            <div className="demo-findings">
              <article className="demo-finding">
                <span className="sev good">Good</span>
                <h4>Secure connection enabled</h4>
                <p>TLS 1.3 confirmed on the homepage — visitors connect over an encrypted channel.</p>
              </article>
              <article className="demo-finding">
                <span className="sev good">Good</span>
                <h4>Privacy headers detected</h4>
                <p>Referrer-Policy and X-Content-Type-Options were both present on the response.</p>
              </article>
              <article className="demo-finding">
                <span className="sev medium">Medium</span>
                <h4>Missing Content-Security-Policy header</h4>
                <p>Add a CSP tailored to the resources your site actually needs to reduce injection risk.</p>
              </article>
              <article className="demo-finding">
                <span className="sev low">Low</span>
                <h4>Cookie missing SameSite attribute</h4>
                <p>Choose an appropriate SameSite policy (Lax or Strict) for cookies your site sets.</p>
              </article>
            </div>

            <div className="demo-actions">
              <button className="demo-print-btn" onClick={() => window.print()}>
                Print this demo report
              </button>
              <a className="demo-cta-btn" href="/check">
                Run a real check on your own site →
              </a>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

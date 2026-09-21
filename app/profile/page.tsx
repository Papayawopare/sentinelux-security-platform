import Link from "next/link";
import "../simple-pages.css";
import "./profile.css";

export default function ProfilePage() {
  return (
    <main className="simple-page">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> PROJECT PROFILE
      </p>
      <h1>
        The person behind
        <br />
        <em>SentinelUX.</em>
      </h1>

      <div className="profile-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="profile-photo" src="/yaw-opare.jpg" alt="Papa Yaw Opare" />
        <div>
          <h2 className="profile-name">Papa Yaw Opare</h2>
          <p className="profile-title">
            Digital Forensics Specialist · Cybersecurity Analyst · IT Technical Support Technician
          </p>
          <p className="profile-location">ACCRA, GHANA</p>

          <div className="profile-chips">
            <span className="profile-chip">papayawopare@gmail.com</span>
            <span className="profile-chip">+233 55 317 3506</span>
            <span className="profile-chip">+233 27 444 6172</span>
          </div>

          <div className="profile-social">
            <a
              className="linkedin"
              href="https://www.linkedin.com/in/papa-yaw-opare-323a63220"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a
              className="facebook"
              href="https://web.facebook.com/papayaw.opare"
              target="_blank"
              rel="noopener noreferrer"
            >
              Facebook
            </a>
            <a className="whatsapp" href="https://wa.me/233553173506" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <a className="email" href="mailto:papayawopare@gmail.com">
              Email
            </a>
          </div>
        </div>
      </div>

      <section className="profile-section">
        <h2>About</h2>
        <p className="profile-summary">
          Results-driven Digital Forensics Specialist and certified IT Technical Support Technician with
          proven expertise in cybersecurity fundamentals, incident response, and digital evidence analysis.
          ICDFA-certified professional (GMICDFA) with demonstrated proficiency in web application security
          assessments, mobile device forensics, and vulnerability analysis. Skilled in troubleshooting
          complex IT infrastructure while maintaining regulatory compliance and strict evidence-handling
          protocols. Entrepreneurial leader managing a multi-service IT consultancy delivering penetration
          testing, security assessments, and forensic services.
        </p>
      </section>

      <section className="profile-section">
        <h2>Core competencies</h2>
        <div className="skill-groups">
          <div className="skill-group">
            <h3>Cybersecurity &amp; Digital Forensics</h3>
            <div className="skill-tags">
              <span>Incident response</span>
              <span>Vulnerability assessment</span>
              <span>Forensic investigation</span>
              <span>Digital evidence handling</span>
              <span>Chain of custody</span>
              <span>Threat analysis</span>
            </div>
          </div>
          <div className="skill-group">
            <h3>Security tools &amp; frameworks</h3>
            <div className="skill-tags">
              <span>Burp Suite</span>
              <span>Gobuster</span>
              <span>Kali Linux</span>
              <span>Wireshark</span>
              <span>Volatility</span>
              <span>Autopsy</span>
              <span>Scalpel</span>
              <span>Binwalk</span>
              <span>Steghide</span>
            </div>
          </div>
          <div className="skill-group">
            <h3>Programming &amp; scripting</h3>
            <div className="skill-tags">
              <span>Python 3.x</span>
              <span>Bash</span>
              <span>SQL</span>
              <span>HTML/CSS</span>
              <span>JavaScript</span>
            </div>
          </div>
          <div className="skill-group">
            <h3>IT technical support</h3>
            <div className="skill-tags">
              <span>Hardware troubleshooting</span>
              <span>Network administration</span>
              <span>System backups</span>
              <span>Database management</span>
            </div>
          </div>
          <div className="skill-group">
            <h3>Regulatory compliance</h3>
            <div className="skill-tags">
              <span>GDPR awareness</span>
              <span>Data protection</span>
              <span>Audit readiness</span>
              <span>Documentation standards</span>
            </div>
          </div>
          <div className="skill-group">
            <h3>Business operations</h3>
            <div className="skill-tags">
              <span>Small business management</span>
              <span>Vendor relations</span>
              <span>Bookkeeping</span>
              <span>Workflow optimisation</span>
            </div>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <h2>Experience</h2>
        <div className="timeline">
          <div className="timeline-item">
            <p className="timeline-role">Owner / Manager — Opare&apos;s Multifaceted Ventures</p>
            <p className="timeline-meta">Accra, Ghana · January 2023 – Present</p>
            <ul>
              <li>
                Operates a multi-service venture spanning IT sales, web application security consultancy,
                digital forensics support, penetration testing, and laundry services
              </li>
              <li>Grew the customer base by 35% through targeted marketing and consistent service quality</li>
              <li>Manages daily operations: procurement, bookkeeping, customer relations, vendor coordination</li>
            </ul>
          </div>
          <div className="timeline-item">
            <p className="timeline-role">IT Technical Support Intern — Centre for Plant Medicine Research (CPMR)</p>
            <p className="timeline-meta">Mampong Akuapem, Ghana · March 2024 – May 2025</p>
            <ul>
              <li>
                Resolved 30+ technical incidents monthly across hardware, software, and networking; cut
                downtime by 25%
              </li>
              <li>Documented 100+ system configurations and security protocols, improving audit readiness</li>
              <li>Managed SQL database backups and recovery; contributed to enterprise security protocols</li>
            </ul>
          </div>
          <div className="timeline-item">
            <p className="timeline-role">Quality Control Analyst — Centre for Plant Medicine Research (CPMR)</p>
            <p className="timeline-meta">Mampong Akuapem, Ghana · November 2023 – February 2024</p>
            <ul>
              <li>Inspected 500+ product batches for regulatory and safety compliance; reduced QC errors by 15%</li>
              <li>Led root cause investigations resolving 10+ monthly quality discrepancies</li>
              <li>Calibrated sensitive laboratory instrumentation, maintaining 100% audit compliance</li>
            </ul>
          </div>
          <div className="timeline-item">
            <p className="timeline-role">Research Lab Assistant — Centre for Plant Medicine Research (CPMR)</p>
            <p className="timeline-meta">Mampong Akuapem, Ghana · October 2022 – October 2023</p>
            <ul>
              <li>Analysed 300+ pharmacological and toxicological samples to international lab standards</li>
              <li>Reduced sample processing time by 20% through workflow improvements</li>
              <li>Implemented digital documentation systems, improving data accuracy and compliance</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <h2>Education</h2>
        <div className="education-item">
          <strong>BSc Forensic Science — University of Cape Coast, Ghana</strong>
          <p>Graduated November 2022</p>
        </div>
      </section>

      <section className="profile-section">
        <h2>Certifications &amp; credentials</h2>
        <div className="cert-list">
          <div className="cert-item">
            <strong>Certified in Web Application Security and Digital Forensics — Awarded with Distinction</strong>
            <span>International Cybersecurity &amp; Digital Forensics Academy · Certificate ID: ICDFA-2026-7a3a6765-AF8F-b5 · Issued April 29, 2026</span>
          </div>
          <div className="cert-item cert-item-badge">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="cert-badge-image" src="/icdfa-badge.png" alt="ICDFA Certified badge — Papa Yaw Opare, GMICDFA, Graduate Member, verified 2026" />
            <div>
              <strong>Graduate Member (GMICDFA)</strong>
              <span>International Cybersecurity &amp; Digital Forensics Academy · Member ID: ICDFA-2026-01454 · Valid March 27, 2026 – March 27, 2027</span>
            </div>
          </div>
          <div className="cert-item">
            <strong>Remote Sensing and Digital Image Processing Certificate</strong>
            <span>Geological Survey of India Training Institute, Hyderabad, India · 2024</span>
          </div>
          <div className="cert-item">
            <strong>Web Application Security Fundamentals</strong>
            <span>International Cybersecurity &amp; Digital Forensics Academy</span>
          </div>
          <div className="cert-item">
            <strong>Introduction to Web Application Security</strong>
            <span>International Cybersecurity &amp; Digital Forensics Academy</span>
          </div>
          <div className="cert-item">
            <strong>Mastering Capture The Flag (CTF) Challenges</strong>
            <span>International Cybersecurity &amp; Digital Forensics Academy</span>
          </div>
        </div>
        <p className="profile-references-note" style={{ marginTop: "18px" }}>
          Professional references available on request.
        </p>
      </section>

      <section className="profile-section">
        <h2>Project mission</h2>
        <div className="profile-mission">
          <p>
            SentinelUX exists to make practical digital safety accessible to both technical and
            non-technical people — the same principle behind every lesson, safe check, and report this
            platform produces. It reflects the same standards I bring to client engagements through
            Opare&apos;s Multifaceted Ventures: consent-first, evidence-based, and built to help people act
            with confidence rather than fear.
          </p>
        </div>
      </section>
    </main>
  );
}

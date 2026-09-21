# SentinelUX
# SentinelUX — Human-Centered Security Intelligence Platform

**SentinelUX** is a human-centered cybersecurity and digital forensics platform designed to demonstrate how security intelligence, security awareness, website risk assessment, authentication, and digital investigation concepts can be brought together in a practical security application.

The platform is designed with a strong emphasis on **security, usability, responsible security testing, and human decision-making**. Rather than presenting cybersecurity information only through technical terminology, SentinelUX aims to translate security findings into information that both technical and non-technical users can understand and act upon.

> **Project status:** Active development / portfolio project

---

## Table of Contents

- [Project Overview](#project-overview)
- [Purpose](#purpose)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Major Components](#major-components)
- [Security and Safety Design](#security-and-safety-design)
- [Authentication](#authentication)
- [Digital Forensics Functionality](#digital-forensics-functionality)
- [PhishAware](#phishaware)
- [Website Risk Assessment](#website-risk-assessment)
- [Database and Prisma](#database-and-prisma)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running Locally](#running-locally)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Known Limitations](#known-limitations)
- [Future Development](#future-development)
- [Security Considerations](#security-considerations)
- [Portfolio Context](#portfolio-context)
- [Author](#author)

---

# Project Overview

SentinelUX is a cybersecurity-focused web platform that combines several areas of security practice into one application:

- Security intelligence
- Cybersecurity awareness
- Phishing awareness and simulation
- Website risk assessment
- Digital forensics
- Incident investigation
- Secure authentication
- Security reporting
- Human-centered security design

The project was developed as a practical demonstration of how cybersecurity concepts can be implemented within a modern web application.

The design philosophy is inspired by security intelligence platforms while placing additional emphasis on **human-computer interaction (HCI)** and understandable security communication.

Instead of presenting users with technical findings alone, SentinelUX attempts to answer questions such as:

- What happened?
- Why does it matter?
- How serious is it?
- What could be affected?
- What should the user do next?
- What evidence is available?
- How can the user avoid the same problem in the future?

---

# Purpose

The primary purpose of SentinelUX is to serve as a practical cybersecurity and digital forensics portfolio project.

It demonstrates the application of knowledge across areas including:

- Cybersecurity
- Digital forensics
- Incident investigation
- Web application security
- Security awareness
- Authentication
- Database security
- Risk assessment
- Security intelligence
- Human-centered security design

The project also explores an important principle in cybersecurity:

> **Security information is only useful when people can understand and act on it.**

SentinelUX therefore attempts to bridge the gap between technical security analysis and practical decision-making.

---

# Key Features

## 1. Security Intelligence Dashboard

The dashboard provides a centralized view of security-related information.

It is designed to give users a quick understanding of the overall security posture of an environment.

Example dashboard metrics include:

- Overall security posture
- Critical findings
- High-severity findings
- Medium-severity findings
- Low-severity findings
- Security awareness test results
- Number of employees/users assessed
- Phishing susceptibility
- Applications or systems being monitored

The dashboard is designed to make security information easier to interpret before users move into detailed technical analysis.

---

## 2. Human-Centered Security Intelligence

A major design objective of SentinelUX is to present security findings in layers.

Instead of immediately presenting technical terminology, the platform can communicate findings in a structure such as:

**Finding → Business Impact → Risk → Technical Details → Recommended Action**

This approach is intended to make security reports useful to both:

- Technical security professionals
- Non-technical decision makers

For example, a vulnerability can first be explained in plain language before exposing the technical details associated with the finding.

---

## 3. PhishAware

**PhishAware** is the security-awareness component of SentinelUX.

It is designed as an educational phishing-awareness and simulated decision-making environment.

Users can be presented with simulated scenarios and asked to determine whether a communication should be:

- Trusted
- Investigated
- Reported
- Avoided

The objective is not to teach users to memorize individual phishing examples.

Instead, PhishAware focuses on recognizing common warning signs.

Examples include:

- Suspicious URLs
- Unexpected attachments
- Urgent requests
- Unusual sender addresses
- Requests for credentials
- Impersonation
- Social engineering
- Suspicious domains
- Requests for financial information

The platform can then use the user's decision to provide educational feedback.

### Security-awareness objectives

PhishAware aims to help users develop:

- Phishing recognition skills
- URL awareness
- Sender verification habits
- Social-engineering awareness
- Safer decision-making
- Incident reporting habits

All phishing exercises are intended to be **simulated and educational**, rather than used for credential harvesting or malicious activity.

---

# Website Risk Assessment

SentinelUX includes a concept for evaluating the security characteristics of a website or URL.

The purpose of the feature is to demonstrate how a security platform can transform website observations into understandable risk information.

Potential assessment categories include:

- HTTPS usage
- Certificate information
- Domain characteristics
- Security headers
- Redirect behavior
- Suspicious URL patterns
- Basic configuration observations
- Potential security indicators

Results can be represented using severity levels such as:

- Critical
- High
- Medium
- Low
- Informational

The objective is to communicate **risk indicators**, not to declare that a website is definitively malicious based solely on automated observations.

### Authorized-use principle

Website assessment functionality is intended for:

- Websites owned by the user
- Authorized security assessments
- Educational laboratories
- Controlled testing environments

Users should not use security-testing functionality against systems without authorization.

---

# Digital Forensics Functionality

Digital forensics is one of the core areas represented by SentinelUX.

The project explores how digital evidence can be organized and interpreted during an investigation.

Potential forensic workflows include:

1. Evidence identification
2. Evidence acquisition
3. Evidence preservation
4. Evidence examination
5. Artifact analysis
6. Timeline development
7. Finding identification
8. Reporting

The platform is designed around the principle that digital evidence should be handled systematically and documented appropriately.

### Potential forensic evidence categories

Depending on implementation and future development, these may include:

- File-system artifacts
- Browser artifacts
- Authentication events
- Network-related evidence
- System logs
- Application logs
- User activity
- Metadata
- Indicators of compromise
- Incident timelines

The project focuses on demonstrating **forensic reasoning and evidence organization**, rather than replacing specialized forensic tools.

---

# Incident Investigation

SentinelUX also explores the relationship between cybersecurity monitoring and digital investigation.

A security alert may represent only the beginning of an investigation.

A potential investigation workflow can therefore move from:

**Alert → Evidence → Analysis → Timeline → Finding → Report**

This allows a security analyst to investigate not only what triggered an alert, but also:

- What occurred?
- When did it occur?
- Which system was involved?
- Which user or account was involved?
- What evidence supports the finding?
- What actions followed?
- What should happen next?

---

# Authentication

SentinelUX includes user authentication functionality.

Authentication-related components include:

- User registration
- User sign-in
- Session management
- Email verification
- Verification email resending
- Sign-out
- Account management

Authentication-related API routes are organized within the application's authentication API structure.

Examples include:

```text
/api/auth/signup
/api/auth/signin
/api/auth/signout
/api/auth/session
/api/auth/verify
/api/auth/resend-verification
```

The authentication system is designed to separate account-management functionality from the rest of the application.

### Password handling

Passwords should never be stored as plain text.

The application uses password-hashing mechanisms so that stored authentication data does not directly expose user passwords.

Authentication-related secrets and database credentials are provided through environment variables rather than committed directly to source control.

---

# Database / Prisma

SentinelUX uses **Prisma ORM** for database interaction.

The project contains a Prisma schema defining the application's database models.

The database layer provides structured persistence for application data such as user accounts and other platform-related information.

### Prisma components

The project includes:

```text
prisma/
├── schema.prisma
└── migrations/
```

The Prisma schema acts as the primary definition of the application's database structure.

Database migrations provide a controlled mechanism for applying schema changes.

### Database architecture

The general data flow is:

```text
Frontend
   │
   ▼
Next.js Application
   │
   ▼
API / Server Logic
   │
   ▼
Prisma ORM
   │
   ▼
PostgreSQL Database
```

The project can use a PostgreSQL-compatible hosted database such as Neon during development or deployment.

---

# Technology Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS

## Backend / Application Layer

- Next.js server-side functionality
- Next.js API routes
- TypeScript
- Server-side authentication logic

## Database

- PostgreSQL
- Prisma ORM
- Prisma migrations
- Neon-compatible PostgreSQL deployment

## Security / Investigation Concepts

- Digital forensics
- Incident investigation
- Phishing awareness
- Website security assessment
- Security intelligence
- Risk classification
- Security reporting

## Development Tools

- Git
- GitHub
- npm
- VS Code or compatible development environment

---

# Architecture

SentinelUX follows a modern web application architecture centered around Next.js.

A simplified representation is:

```text
                    ┌─────────────────────┐
                    │       User          │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │    Next.js / React  │
                    │     User Interface  │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Application/API   │
                    │      Layer          │
                    └───────┬─────┬───────┘
                            │     │
              ┌─────────────┘     └──────────────┐
              ▼                                  ▼
    ┌──────────────────┐               ┌──────────────────┐
    │ Authentication   │               │ Security /       │
    │ Services         │               │ Investigation    │
    └────────┬─────────┘               └────────┬─────────┘
             │                                  │
             └──────────────┬───────────────────┘
                            ▼
                    ┌─────────────────────┐
                    │    Prisma ORM       │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │     PostgreSQL      │
                    │      Database       │
                    └─────────────────────┘
```

---

# Major Components

## Application Interface

The frontend provides the user-facing security intelligence interface.

It is responsible for:

- Navigation
- Dashboards
- Security information
- Forms
- User interactions
- Security-awareness exercises
- Risk displays

---

## Authentication Layer

The authentication layer manages:

- Account creation
- Login
- Session handling
- Email verification
- Logout
- Account-related operations

---

## Security Intelligence Layer

This layer is responsible for representing:

- Security findings
- Risk levels
- Security posture
- Security-awareness results
- Investigation information

---

## Digital Forensics Layer

The forensic component provides a framework for:

- Evidence organization
- Artifact analysis
- Investigation workflows
- Timeline construction
- Incident reporting

---

## Database Layer

Prisma provides the application's structured database interface.

It acts as the bridge between application logic and PostgreSQL.

---

# Security and Safety Design

Security is a core design principle of SentinelUX.

The platform follows several security-oriented principles.

## 1. No secrets in source control

Sensitive values such as:

- Database connection strings
- Email credentials
- API keys
- Authentication secrets

should be stored in environment variables.

Sensitive environment files such as:

```text
.env
.env.local
.env.*.local
```

are excluded from Git through `.gitignore`.

---

## 2. Least-privilege principle

Application components should receive only the access required to perform their intended function.

This principle is particularly important for:

- Database access
- API access
- Authentication
- Security testing functionality

---

## 3. Authorized testing

Security assessment features are intended for authorized testing environments.

SentinelUX should not be used to scan, exploit, attack, or interfere with systems without permission.

---

## 4. Safe phishing simulations

PhishAware is designed around simulated educational scenarios.

The objective is to improve security awareness rather than collect real credentials.

---

## 5. Human-readable risk communication

Security findings should be communicated in a way that reduces unnecessary confusion and helps users understand the appropriate response.

---

## 6. Evidence integrity

Digital forensic workflows should emphasize:

- Preservation
- Documentation
- Repeatability
- Evidence provenance
- Accurate reporting

---

# Environment Variables

SentinelUX uses environment variables for configuration and sensitive services.

Create a local environment file:

```text
.env.local
```

Example structure:

```env
DATABASE_URL="your_database_connection_string"

# Authentication / application secrets
AUTH_SECRET="your_auth_secret"

# Email / SMTP configuration
SMTP_HOST="your_smtp_host"
SMTP_PORT="your_smtp_port"
SMTP_USER="your_smtp_username"
SMTP_PASSWORD="your_smtp_password"
SMTP_FROM="your_sender_address"
```

The exact variables required may depend on the enabled services and current application implementation.

### Important

**Never commit real credentials to GitHub.**

Do not place production:

- API keys
- Database passwords
- SMTP passwords
- Authentication secrets
- Private tokens

inside the repository.

Use `.env.example` to document required variables without exposing their values.

Example:

```env
DATABASE_URL=
AUTH_SECRET=
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
```

---

# Installation

## Prerequisites

Before running SentinelUX locally, install:

- Node.js
- npm
- Git
- PostgreSQL-compatible database
- A code editor such as VS Code

A PostgreSQL database can be hosted locally or through a compatible cloud provider.

---

## 1. Clone the repository

```bash
git clone https://github.com/Papayawopare/sentinelux-security-platform.git
```

Then enter the project directory:

```bash
cd sentinelux-security-platform
```

---

## 2. Install dependencies

```bash
npm install
```

---

## 3. Configure environment variables

Create:

```text
.env.local
```

Add the required configuration values.

Do not copy production credentials into a public repository.

---

## 4. Configure the database

Set the PostgreSQL connection string in:

```env
DATABASE_URL="your_database_url"
```

---

## 5. Run Prisma migrations

After configuring the database:

```bash
npx prisma migrate dev
```

If Prisma Client needs to be generated manually:

```bash
npx prisma generate
```

---

# How to Run Locally

Start the development server:

```bash
npm run dev
```

Next.js should start the development server locally.

Open the address displayed in the terminal, normally:

```text
http://localhost:3000
```

If port 3000 is already in use, Next.js may automatically select another available port.

---

# Useful Development Commands

### Start development server

```bash
npm run dev
```

### Build the application

```bash
npm run build
```

### Start production server

```bash
npm run start
```

### Run linting

```bash
npm run lint
```

### Generate Prisma Client

```bash
npx prisma generate
```

### Apply development migrations

```bash
npx prisma migrate dev
```

---

# Project Structure

A simplified structure of the project is:

```text
sentinelux-security-platform/
│
├── app/
│   ├── account/
│   ├── api/
│   │   └── auth/
│   │       ├── resend-verification/
│   │       ├── session/
│   │       ├── signin/
│   │       ├── signout/
│   │       ├── signup/
│   │       └── verify/
│   │
│   ├── signin/
│   ├── signup/
│   └── verify/
│
├── lib/
│   ├── mail.ts
│   ├── prisma.ts
│   └── user-auth.ts
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── public/
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

The exact structure may evolve as development continues.

---

# Screenshots

Screenshots are included here to provide a visual overview of SentinelUX.

## Security Intelligence Dashboard

Add a screenshot of the main dashboard here.

```text
![SentinelUX Security Dashboard](./screenshots/dashboard.png)
```

---

## PhishAware

Add a screenshot showing the phishing-awareness interface.

```text
![SentinelUX PhishAware](./screenshots/phishaware.png)
```

---

## Website Risk Assessment

Add a screenshot showing the website assessment interface.

```text
![SentinelUX Website Risk Assessment](./screenshots/website-risk.png)
```

---

## Digital Forensics

Add a screenshot showing the digital forensics or investigation interface.

```text
![SentinelUX Digital Forensics](./screenshots/digital-forensics.png)
```

### Recommended screenshot directory

```text
screenshots/
├── dashboard.png
├── phishaware.png
├── website-risk.png
└── digital-forensics.png
```

Only add screenshots that actually exist in the repository.

---

# Known Limitations

SentinelUX is an evolving portfolio and demonstration project rather than a replacement for enterprise security platforms or professional forensic suites.

Current limitations may include:

## 1. Limited production-scale testing

The application has primarily been developed as a portfolio and development project.

Large-scale enterprise deployment would require additional testing and security hardening.

---

## 2. Automated assessment limitations

Website security observations cannot independently establish that a website is malicious or completely secure.

Automated results should therefore be treated as indicators requiring appropriate interpretation.

---

## 3. Forensic functionality

SentinelUX demonstrates forensic workflows and concepts but does not replace specialized forensic platforms such as dedicated forensic acquisition, analysis, and evidence-management tools.

---

## 4. Authentication hardening

Production deployment would require comprehensive testing of authentication, session management, rate limiting, account recovery, monitoring, and related security controls.

---

## 5. Security testing scope

Security assessment capabilities are intentionally limited to safe and authorized use cases.

---

## 6. Deployment configuration

Production deployment requires additional configuration for:

- Database security
- Environment secrets
- Email delivery
- Monitoring
- Logging
- Access control
- HTTPS
- Infrastructure security

---

# Future Development

Future versions of SentinelUX may include:

## Advanced Digital Forensics

- Evidence management
- Hash verification
- Chain-of-custody tracking
- Artifact correlation
- Timeline visualization
- IOC management
- Automated forensic reports
- Evidence metadata analysis

---

## Advanced Incident Response

Potential functionality includes:

- Incident case management
- Alert correlation
- Incident timelines
- Investigation notes
- Analyst workflows
- Evidence-to-alert relationships
- Incident severity classification

---

## Enhanced PhishAware

Future versions could introduce:

- More phishing scenarios
- Difficulty levels
- User awareness scoring
- Organizational awareness dashboards
- Training recommendations
- Scenario analytics
- Reporting mechanisms

---

## Machine Learning

Future development could explore machine-learning-assisted security analysis, including:

- Phishing classification
- Suspicious URL detection
- Anomaly detection
- Fraud-pattern identification
- Security event classification

Machine learning outputs would be treated as analytical assistance rather than unquestionable conclusions.

---

## Security Intelligence

Future versions may integrate:

- Threat intelligence feeds
- IOC enrichment
- Security-event correlation
- Threat scoring
- Alert prioritization
- Investigation dashboards

---

## Enterprise Features

Potential enterprise capabilities include:

- Role-based access control
- Multi-tenant organizations
- Team management
- Security analyst roles
- Audit logging
- Administrative dashboards
- Organization-level reporting

---

# Security Considerations

This project is intended for **education, research, portfolio demonstration, and authorized security assessment**.

Users should:

- Test only systems they own or have permission to assess.
- Never use real credentials in phishing simulations.
- Never commit secrets to source control.
- Protect database credentials.
- Use secure authentication secrets.
- Keep dependencies updated.
- Review third-party packages for vulnerabilities.
- Use HTTPS in production.
- Apply appropriate access controls.
- Preserve evidence appropriately during forensic investigations.

The presence of a security-testing feature does not constitute authorization to test third-party infrastructure.

---

# Portfolio Context

SentinelUX was developed as a practical demonstration of skills spanning:

### Cybersecurity

- Web application security
- Security awareness
- Vulnerability and risk concepts
- Authentication
- Security architecture

### Digital Forensics

- Evidence handling
- Digital artifact analysis
- Incident investigation
- Timeline-based investigation
- Forensic reporting

### Application Development

- Next.js
- React
- TypeScript
- API development
- PostgreSQL
- Prisma

### Human-Centered Security

- Security UX
- Plain-language security communication
- Risk visualization
- User decision-making
- Security awareness

The project reflects an interest in combining **cybersecurity, digital forensics, investigation, and human-centered security design** into practical technology.

---

# Author

## Papa Yaw Opare

**Cybersecurity & Digital Forensics**

Ghana

SentinelUX is part of my cybersecurity and digital forensics portfolio and represents my ongoing development in:

- Cybersecurity
- Digital forensics
- Incident investigation
- Web application security
- Security awareness
- Security intelligence
- Human-centered security

### Portfolio

Add your portfolio website here:

```text
[Portfolio Website]
```

### GitHub

The SentinelUX source repository:

```text
https://github.com/Papayawopare/sentinelux-security-platform
```

---

# Project Philosophy

SentinelUX is built around a simple idea:

> **Good security is not only about detecting threats. It is also about helping people understand them and respond appropriately.**

The project therefore brings together technical security capabilities with human-centered communication.

The long-term goal is to develop SentinelUX into a platform capable of connecting:

**Security Intelligence + Digital Forensics + Incident Investigation + Security Awareness + Human-Centered Design**

into one coherent security experience.

---

## License

Add the project's license here when one has been selected.

For example:

```text
This project is currently maintained as a personal portfolio and educational project.
```

---

## Disclaimer

SentinelUX is provided for educational, research, portfolio, and authorized security-testing purposes.

The author does not authorize or encourage unauthorized access, scanning, exploitation, credential harvesting, surveillance, or interference with systems that the user does not own or have explicit permission to assess.

Users are responsible for ensuring that their use of the platform complies with applicable laws, regulations, policies, and authorization requirements.


A Next.js and TypeScript homepage for a safety-first cybersecurity education platform.

## Run locally

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

## Safety model

`POST /api/safe-check` is a boundary for the future verified-domain flow, not a scanner. It validates a domain and explicit consent, rate-limits requests, and returns `verification_required`. It **does not** contact a supplied target or attempt password attacks, exploitation, path discovery, or authenticated tests.

The production flow should be: account authentication → explicit consent with versioned text → ownership verification (DNS TXT / verification file / reviewed business evidence) → allowlist entry → public-signal report → encrypted report retention with a published retention period → immutable audit trail. Breach reporting should only link users to the appropriate official reporting path, including the [Cyber Security Authority Ghana](https://www.csa.gov.gh), and should never submit personal data automatically.

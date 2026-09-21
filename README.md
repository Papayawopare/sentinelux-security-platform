# SentinelUX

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

import { NextResponse } from "next/server";
import { CONSENT_VERSION, RETENTION_DAYS } from "@/lib/safety";

export async function GET() { return NextResponse.json({ policyVersion: CONSENT_VERSION, reports: { retentionDays: RETENTION_DAYS, purpose: "Private access to your public-signal safety report" }, verification: { retentionDays: RETENTION_DAYS, purpose: "Ownership confirmation and safety audit" }, auditTrail: { retentionDays: 90, purpose: "Abuse prevention, accountability, and service security" }, exclusions: ["No passwords", "No exploit execution", "No authenticated testing", "No sensitive-path discovery", "No automatic breach reports"] }); }

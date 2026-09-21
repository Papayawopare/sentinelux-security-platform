import { NextResponse } from "next/server";
import { store } from "@/lib/safety";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const report = store.reports.get(id);
  if (!report) return NextResponse.json({ error: "Report not found or expired." }, { status: 404 });
  if (new Date(report.expiresAt) < new Date()) { store.reports.delete(id); return NextResponse.json({ error: "Report retention period has ended." }, { status: 410 }); }
  return NextResponse.json(report);
}

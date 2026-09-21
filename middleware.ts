import { NextRequest, NextResponse } from "next/server";
import { getReviewerFromRequest } from "@/lib/reviewer-auth";

/**
 * Only the reviewer-only API routes are gated here. /api/reviewer/login and
 * /api/reviewer/logout are intentionally excluded — you can't have a cookie
 * yet when you're trying to get one, and logout should work even with a
 * stale/invalid cookie.
 *
 * The /reviewer page itself is NOT gated here: it's a public shell that
 * shows a login form or the dashboard depending on what /api/reviewer/session
 * returns client-side. Gating the page in middleware would need a redirect
 * target, and there's nowhere sensible to send an unauthenticated visitor
 * other than the same page — so the page handles that itself.
 */
export const config = {
  matcher: ["/api/reviewer/queue", "/api/reviewer/session", "/api/verification/:id/review"],
};

export async function middleware(request: NextRequest) {
  const reviewer = await getReviewerFromRequest(request);
  if (!reviewer) {
    return NextResponse.json({ error: "Reviewer authentication required." }, { status: 401 });
  }
  return NextResponse.next();
}

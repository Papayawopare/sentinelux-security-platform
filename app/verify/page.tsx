"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { ClockIcon, XCircleIcon } from "@heroicons/react/24/outline";
import "./verify.css";

function CheckmarkIcon() {
  return (
    <div className="verify-icon-wrap">
      <svg viewBox="0 0 52 52" className="verify-icon-wrap">
        <circle className="verify-check-circle" cx="26" cy="26" r="24" />
        <path className="verify-check-mark" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
      </svg>
    </div>
  );
}

function VerifyResult() {
  const params = useSearchParams();
  const status = params.get("status");

  return (
    <main className="verify-page">
      <div className="verify-bg-grid" />
      <div className="verify-orb orb-one" />
      <div className="verify-orb orb-two" />
      <div className="verify-card">
        <Link href="/" className="verify-back">
          ← SentinelUX
        </Link>

        {status === "success" && (
          <>
            <CheckmarkIcon />
            <p className="verify-eyebrow">Email verified</p>
            <h1>You&apos;re all set.</h1>
            <p>Your email is verified and you&apos;re now signed in.</p>
            <Link className="primary-cta dark" href="/account">
              Go to your account →
            </Link>
          </>
        )}

        {status === "expired" && (
          <>
            <div className="verify-icon-neutral expired">
              <ClockIcon />
            </div>
            <p className="verify-eyebrow">Link expired</p>
            <h1>That link expired.</h1>
            <p>Verification links last 24 hours. Head back to sign in and request a new one.</p>
            <Link className="primary-cta dark" href="/signin">
              Back to sign in →
            </Link>
          </>
        )}

        {(status === "invalid" || !status) && (
          <>
            <div className="verify-icon-neutral invalid">
              <XCircleIcon />
            </div>
            <p className="verify-eyebrow">Link not recognised</p>
            <h1>We couldn&apos;t verify that.</h1>
            <p>This link may have already been used, or the address was copied incorrectly.</p>
            <Link className="primary-cta dark" href="/signin">
              Back to sign in →
            </Link>
          </>
        )}
      </div>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyResult />
    </Suspense>
  );
}

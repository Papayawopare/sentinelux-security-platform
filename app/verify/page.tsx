"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import "../simple-pages.css";
import "../auth.css";

function VerifyResult() {
  const params = useSearchParams();
  const status = params.get("status");

  return (
    <main className="simple-page auth-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <div className="auth-result">
        {status === "success" && (
          <>
            <p className="eyebrow" style={{ justifyContent: "center" }}>
              <span /> EMAIL VERIFIED
            </p>
            <h1>You&apos;re all set.</h1>
            <p className="lead" style={{ margin: "20px auto" }}>
              Your email is verified and you&apos;re now signed in.
            </p>
            <Link className="primary-cta dark" href="/account">
              Go to your account →
            </Link>
          </>
        )}
        {status === "expired" && (
          <>
            <p className="eyebrow" style={{ justifyContent: "center" }}>
              <span /> LINK EXPIRED
            </p>
            <h1>That link expired.</h1>
            <p className="lead" style={{ margin: "20px auto" }}>
              Verification links last 24 hours. Head back to sign in and request a new one.
            </p>
            <Link className="primary-cta dark" href="/signin">
              Back to sign in →
            </Link>
          </>
        )}
        {(status === "invalid" || !status) && (
          <>
            <p className="eyebrow" style={{ justifyContent: "center" }}>
              <span /> LINK NOT RECOGNISED
            </p>
            <h1>We couldn&apos;t verify that.</h1>
            <p className="lead" style={{ margin: "20px auto" }}>
              This link may have already been used, or the address was copied incorrectly.
            </p>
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

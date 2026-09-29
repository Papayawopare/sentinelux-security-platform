"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { PasswordInput } from "@/components/PasswordInput";
import "../auth.css";
import "./signin.css";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setNeedsVerification(false);
    setResendMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Something went wrong.");
        if (response.status === 403) setNeedsVerification(true);
        return;
      }
      router.push("/account");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    setResendMessage(null);
    const response = await fetch("/api/auth/resend-verification", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json().catch(() => null)) as { message?: string } | null;
    setResendMessage(data?.message ?? "If that email has a pending account, a new link is on its way.");
  }

  return (
    <main className="auth-split">
      <section className="auth-visual">
        <div className="auth-visual-grid" />
        <div className="auth-orb orb-one" />
        <div className="auth-orb orb-two" />
        <div className="auth-visual-content">
          <Link className="wordmark" href="/" aria-label="SentinelUX home">
            <span className="mark">S</span>sentinel<span>UX</span>
          </Link>
          <p className="eyebrow light">
            <span /> SAFETY-FIRST CYBER EDUCATION
          </p>
          <h1>
            Stay one step
            <br />
            <em>ahead, always.</em>
          </h1>
          <p className="auth-visual-copy">
            Sign back in to pick up where you left off — your lessons, your safe checks, and your verified
            domain report, all in one place.
          </p>
          <ul className="auth-visual-points">
            <li>
              <CheckCircleIcon /> Consent-first, non-invasive checks
            </li>
            <li>
              <CheckCircleIcon /> No passwords, exploits, or intrusive testing
            </li>
            <li>
              <CheckCircleIcon /> Practical lessons that actually stick
            </li>
          </ul>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-inner">
          <p className="eyebrow">
            <span /> WELCOME BACK
          </p>
          <h2>Sign in to your account.</h2>
          <p className="auth-form-subtext">Enter your details to continue.</p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={event => setEmail(event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password">Password</label>
              <PasswordInput id="password" value={password} onChange={setPassword} required autoComplete="current-password" />
              <p className="auth-forgot-link">
                <Link href="/forgot-password">Forgot password?</Link>
              </p>
            </div>
            {error && <p className="auth-error">{error}</p>}
            {needsVerification && !resendMessage && (
              <p style={{ fontSize: "12px" }}>
                <button type="button" className="auth-link-button" onClick={handleResend}>
                  Resend verification email
                </button>
              </p>
            )}
            {resendMessage && <p className="auth-success">{resendMessage}</p>}
            <button className="auth-submit" type="submit" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="auth-switch">
            Don&apos;t have an account? <Link href="/signup">Create one</Link>
          </p>
          <p className="auth-switch">
            <Link href="/">← Back to SentinelUX</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "../simple-pages.css";
import "../auth.css";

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
    <main className="simple-page auth-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> WELCOME BACK
      </p>
      <h1>
        Sign in to
        <br />
        <em>SentinelUX.</em>
      </h1>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={event => setEmail(event.target.value)} />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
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
    </main>
  );
}

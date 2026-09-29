"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import "../auth.css";
import "./forgot-password.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json().catch(() => null)) as { message?: string } | null;
      setMessage(data?.message ?? "If that email has an account, a password reset link is on its way.");
    } finally {
      setSubmitting(false);
    }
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
            <span /> ACCOUNT RECOVERY
          </p>
          <h1>
            Forgot your
            <br />
            <em>password?</em>
          </h1>
          <p className="auth-visual-copy">
            No problem — enter the email on your account and we&apos;ll send you a link to choose a new one.
          </p>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-inner">
          <p className="eyebrow">
            <span /> RESET PASSWORD
          </p>
          <h2>Forgot your password?</h2>
          <p className="auth-form-subtext">Enter your email and we&apos;ll send a reset link.</p>

          {message ? (
            <p className="auth-success" style={{ marginTop: "22px", display: "flex", gap: "8px", alignItems: "flex-start" }}>
              <CheckCircleIcon style={{ width: 18, flex: "0 0 auto", marginTop: 2 }} />
              {message}
            </p>
          ) : (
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
              <button className="auth-submit" type="submit" disabled={submitting}>
                {submitting ? "Sending…" : "Send reset link"}
              </button>
            </form>
          )}

          <p className="auth-switch">
            <Link href="/signin">← Back to sign in</Link>
          </p>
        </div>
      </section>
    </main>
  );
}

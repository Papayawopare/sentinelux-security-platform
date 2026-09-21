"use client";

import { useState } from "react";
import Link from "next/link";
import "../simple-pages.css";
import "../auth.css";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Something went wrong.");
        return;
      }
      setMessage(data?.message ?? "Check your email for a verification link.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="simple-page auth-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> CREATE ACCOUNT
      </p>
      <h1>
        Get started with
        <br />
        <em>SentinelUX.</em>
      </h1>

      {message ? (
        <p className="auth-success" style={{ marginTop: "26px" }}>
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
          <div>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={event => setPassword(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={event => setConfirm(event.target.value)}
            />
          </div>
          {error && <p className="auth-error">{error}</p>}
          <button className="auth-submit" type="submit" disabled={submitting}>
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      )}

      <p className="auth-switch">
        Already have an account? <Link href="/signin">Sign in</Link>
      </p>
    </main>
  );
}

"use client";

import { Suspense, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { PasswordInput } from "@/components/PasswordInput";
import "../auth.css";
import "./reset-password.css";

function ResetPasswordForm() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("This reset link is invalid.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await response.json().catch(() => null)) as { message?: string; error?: string } | null;
      if (!response.ok) {
        setError(data?.error ?? "Something went wrong.");
        return;
      }
      setSuccess(true);
      setTimeout(() => router.push("/signin"), 2500);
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
            Choose a new
            <br />
            <em>password.</em>
          </h1>
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-inner">
          <p className="eyebrow">
            <span /> RESET PASSWORD
          </p>
          <h2>Set a new password.</h2>
          <p className="auth-form-subtext">Choose something you haven&apos;t used before.</p>

          {!token && <p className="auth-error">This reset link is missing its token — check the link in your email.</p>}

          {success ? (
            <p className="auth-success" style={{ marginTop: "22px" }}>
              Your password has been reset. Taking you to sign in…
            </p>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="password">New password</label>
                <PasswordInput id="password" value={password} onChange={setPassword} required minLength={8} autoComplete="new-password" />
              </div>
              <div>
                <label htmlFor="confirm">Confirm new password</label>
                <PasswordInput id="confirm" value={confirm} onChange={setConfirm} required minLength={8} autoComplete="new-password" />
              </div>
              {error && <p className="auth-error">{error}</p>}
              <button className="auth-submit" type="submit" disabled={submitting || !token}>
                {submitting ? "Resetting…" : "Reset password"}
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

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}

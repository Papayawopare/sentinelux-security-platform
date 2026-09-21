"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "../simple-pages.css";
import "../auth.css";

export default function AccountPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "signedOut" | "signedIn">("loading");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then(response => (response.ok ? response.json() : null))
      .then((data: { email: string } | null) => {
        if (data) {
          setEmail(data.email);
          setStatus("signedIn");
        } else {
          setStatus("signedOut");
        }
      })
      .catch(() => setStatus("signedOut"));
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    router.push("/");
  }

  return (
    <main className="simple-page auth-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> YOUR ACCOUNT
      </p>
      <h1>
        Account
        <br />
        <em>overview.</em>
      </h1>

      {status === "loading" && <p className="lead">Checking your session…</p>}

      {status === "signedOut" && (
        <>
          <p className="lead" style={{ margin: "20px 0" }}>
            You&apos;re not signed in.
          </p>
          <Link className="primary-cta dark" href="/signin">
            Sign in →
          </Link>
        </>
      )}

      {status === "signedIn" && (
        <div className="auth-account-row">
          <span>Signed in as {email}</span>
          <button onClick={handleSignOut}>Sign out</button>
        </div>
      )}
    </main>
  );
}

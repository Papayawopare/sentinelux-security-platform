"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import "../simple-pages.css";
import "./reviewer.css";

type QueueItem = {
  id: string;
  domain: string;
  createdAt: string;
  expiresAt: string;
  evidenceFileType: string | null;
  evidenceSize: number | null;
  evidenceReceivedAt: string | null;
};

function formatBytes(size: number | null) {
  if (!size) return "unknown size";
  if (size < 1_000_000) return `${Math.round(size / 1000)} KB`;
  return `${(size / 1_000_000).toFixed(1)} MB`;
}

export default function ReviewerPage() {
  const [status, setStatus] = useState<"loading" | "loggedOut" | "loggedIn">("loading");
  const [email, setEmail] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [reviewerEmail, setReviewerEmail] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueueItem[] | null>(null);
  const [queueError, setQueueError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reasonDraft, setReasonDraft] = useState<Record<string, string>>({});

  const loadQueue = useCallback(async () => {
    setQueueError(null);
    const response = await fetch("/api/reviewer/queue");
    if (response.status === 401) {
      setStatus("loggedOut");
      return;
    }
    if (!response.ok) {
      setQueueError("Could not load the review queue. Try refreshing.");
      return;
    }
    const data = (await response.json()) as { reviewer: string; pending: QueueItem[] };
    setReviewerEmail(data.reviewer);
    setQueue(data.pending);
    setStatus("loggedIn");
  }, []);

  useEffect(() => {
    fetch("/api/reviewer/session")
      .then(response => (response.ok ? response.json() : null))
      .then((data: { email: string } | null) => {
        if (data) {
          setReviewerEmail(data.email);
          void loadQueue();
        } else {
          setStatus("loggedOut");
        }
      })
      .catch(() => setStatus("loggedOut"));
  }, [loadQueue]);

  async function handleLogin(event: React.FormEvent) {
    event.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const response = await fetch("/api/reviewer/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setLoginError(data?.error ?? "Login failed.");
        return;
      }
      setEmail("");
      await loadQueue();
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/reviewer/logout", { method: "POST" });
    setStatus("loggedOut");
    setReviewerEmail(null);
    setQueue(null);
  }

  async function handleDecision(id: string, decision: "approve" | "reject") {
    setBusyId(id);
    setQueueError(null);
    try {
      const response = await fetch(`/api/verification/${id}/review`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ decision, reason: reasonDraft[id]?.trim() || undefined }),
      });
      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        setQueueError(data?.error ?? "That decision could not be recorded.");
        return;
      }
      setQueue(current => (current ? current.filter(item => item.id !== id) : current));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="simple-page reviewer-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> REVIEWER PORTAL
      </p>
      <h1>
        Business verification
        <br />
        <em>review queue.</em>
      </h1>

      {status === "loading" && <p className="lead">Checking your session…</p>}

      {status === "loggedOut" && (
        <form className="reviewer-login" onSubmit={handleLogin}>
          <p className="lead" style={{ margin: "18px 0" }}>
            Sign in with an allowlisted reviewer email to see pending business-registration requests.
          </p>
          <input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={event => setEmail(event.target.value)}
          />
          <button type="submit" disabled={loggingIn}>
            {loggingIn ? "Checking…" : "Sign in"}
          </button>
          {loginError && <p className="reviewer-error">{loginError}</p>}
        </form>
      )}

      {status === "loggedIn" && (
        <>
          <div className="reviewer-topbar">
            <span>Signed in as {reviewerEmail}</span>
            <button onClick={handleLogout}>Sign out</button>
          </div>

          {queueError && <p className="reviewer-error">{queueError}</p>}

          {queue && queue.length === 0 && <p className="reviewer-empty">Nothing waiting on review right now.</p>}

          {queue && queue.length > 0 && (
            <div className="reviewer-queue">
              {queue.map(item => (
                <article className="reviewer-card" key={item.id}>
                  <h3>{item.domain}</h3>
                  <p>
                    Evidence: {item.evidenceFileType ?? "unknown type"} · {formatBytes(item.evidenceSize)}
                  </p>
                  <p>Received: {item.evidenceReceivedAt ? new Date(item.evidenceReceivedAt).toLocaleString() : "—"}</p>
                  <p>Expires: {new Date(item.expiresAt).toLocaleString()}</p>
                  <textarea
                    className="reviewer-reason"
                    placeholder="Optional note (shown on rejection only)"
                    rows={2}
                    value={reasonDraft[item.id] ?? ""}
                    onChange={event => setReasonDraft(current => ({ ...current, [item.id]: event.target.value }))}
                  />
                  <div className="reviewer-actions">
                    <button
                      className="reviewer-approve"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item.id, "approve")}
                    >
                      Approve
                    </button>
                    <button
                      className="reviewer-reject"
                      disabled={busyId === item.id}
                      onClick={() => handleDecision(item.id, "reject")}
                    >
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}

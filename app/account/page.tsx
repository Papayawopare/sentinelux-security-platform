"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "../simple-pages.css";
import "../auth.css";
import "./account.css";

type Profile = {
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  gender: string;
  countryOfResidence: string;
  nationality: string;
  dateOfBirth: string;
  occupation: string;
  organisation: string;
  createdAt: string;
};

export default function AccountPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "signedOut" | "signedIn">("loading");
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    fetch("/api/auth/session")
      .then(response => (response.ok ? response.json() : null))
      .then((data: Profile | null) => {
        if (data) {
          setProfile(data);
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

  const fullName = profile
    ? [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(" ")
    : "";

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

      {status === "signedIn" && profile && (
        <div className="account-card">
          <p className="account-name">{fullName}</p>
          <p className="account-email">{profile.email}</p>

          <div className="account-fields">
            <div className="account-field">
              <span>Gender</span>
              <strong>{profile.gender}</strong>
            </div>
            <div className="account-field">
              <span>Date of birth</span>
              <strong>{new Date(profile.dateOfBirth).toLocaleDateString()}</strong>
            </div>
            <div className="account-field">
              <span>Country of residence</span>
              <strong>{profile.countryOfResidence}</strong>
            </div>
            <div className="account-field">
              <span>Nationality</span>
              <strong>{profile.nationality}</strong>
            </div>
            <div className="account-field">
              <span>Occupation</span>
              <strong>{profile.occupation}</strong>
            </div>
            <div className="account-field">
              <span>Organisation</span>
              <strong>{profile.organisation}</strong>
            </div>
          </div>

          <p className="account-member-since">Member since {new Date(profile.createdAt).toLocaleDateString()}</p>

          <button onClick={handleSignOut}>Sign out</button>
        </div>
      )}
    </main>
  );
}

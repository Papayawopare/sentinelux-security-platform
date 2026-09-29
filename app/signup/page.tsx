"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircleIcon } from "@heroicons/react/24/outline";
import { COUNTRIES } from "@/lib/countries";
import { GENDER_OPTIONS } from "@/lib/options";
import { PasswordInput } from "@/components/PasswordInput";
import "../auth.css";
import "./signup.css";

export default function SignUpPage() {
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [countryOfResidence, setCountryOfResidence] = useState("");
  const [nationality, setNationality] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [occupation, setOccupation] = useState("");
  const [organisation, setOrganisation] = useState("");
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
        body: JSON.stringify({
          firstName,
          middleName,
          lastName,
          gender,
          email,
          countryOfResidence,
          nationality,
          dateOfBirth,
          occupation,
          organisation,
          password,
        }),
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
            Build a safer
            <br />
            <em>digital everyday.</em>
          </h1>
          <p className="auth-visual-copy">
            Create an account to track your lessons, request verified safe checks on your own domain, and
            keep your reports in one place.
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
            <span /> CREATE ACCOUNT
          </p>
          <h2>Get started with SentinelUX.</h2>
          <p className="auth-form-subtext">A few details to set up your account.</p>

          {message ? (
            <p className="auth-success" style={{ marginTop: "22px" }}>
              {message}
            </p>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <p className="auth-form-section-label">Name</p>
              <div className="auth-form-grid-3">
                <div>
                  <label htmlFor="firstName">First name</label>
                  <input id="firstName" required value={firstName} onChange={e => setFirstName(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="middleName">Middle name</label>
                  <input id="middleName" value={middleName} onChange={e => setMiddleName(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="lastName">Last name</label>
                  <input id="lastName" required value={lastName} onChange={e => setLastName(e.target.value)} />
                </div>
              </div>

              <div className="auth-form-grid">
                <div>
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="gender">Gender</label>
                  <select id="gender" required value={gender} onChange={e => setGender(e.target.value)}>
                    <option value="" disabled>
                      Select gender
                    </option>
                    {GENDER_OPTIONS.map(option => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <p className="auth-form-section-label">About you</p>

              <div className="auth-form-grid">
                <div>
                  <label htmlFor="countryOfResidence">Country of residence</label>
                  <select
                    id="countryOfResidence"
                    required
                    value={countryOfResidence}
                    onChange={e => setCountryOfResidence(e.target.value)}
                  >
                    <option value="" disabled>
                      Select country
                    </option>
                    {COUNTRIES.map(country => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="nationality">Nationality</label>
                  <select
                    id="nationality"
                    required
                    value={nationality}
                    onChange={e => setNationality(e.target.value)}
                  >
                    <option value="" disabled>
                      Select nationality
                    </option>
                    {COUNTRIES.map(country => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="auth-form-grid">
                <div>
                  <label htmlFor="dateOfBirth">Date of birth</label>
                  <input
                    id="dateOfBirth"
                    type="date"
                    required
                    value={dateOfBirth}
                    onChange={e => setDateOfBirth(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="occupation">Occupation</label>
                  <input id="occupation" required value={occupation} onChange={e => setOccupation(e.target.value)} />
                </div>
              </div>

              <div>
                <label htmlFor="organisation">Organisation / business name</label>
                <input
                  id="organisation"
                  required
                  value={organisation}
                  onChange={e => setOrganisation(e.target.value)}
                />
              </div>

              <p className="auth-form-section-label">Security</p>

              <div className="auth-form-grid">
                <div>
                  <label htmlFor="password">Password</label>
                  <PasswordInput id="password" value={password} onChange={setPassword} required minLength={8} autoComplete="new-password" />
                </div>
                <div>
                  <label htmlFor="confirm">Confirm password</label>
                  <PasswordInput id="confirm" value={confirm} onChange={setConfirm} required minLength={8} autoComplete="new-password" />
                </div>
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
        </div>
      </section>
    </main>
  );
}

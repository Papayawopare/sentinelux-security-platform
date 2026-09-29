"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import "./account-menu.css";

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
};

export function AccountMenu() {
  const router = useRouter();
  const [status, setStatus] = useState<"loading" | "signedOut" | "signedIn">("loading");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  async function handleSignOut() {
    await fetch("/api/auth/signout", { method: "POST" });
    setStatus("signedOut");
    setProfile(null);
    setOpen(false);
    router.refresh();
  }

  if (status === "loading") {
    return <span className="sign-in" style={{ opacity: 0.35 }}>Sign in</span>;
  }

  if (status !== "signedIn" || !profile) {
    return (
      <a className="sign-in" href="/signin">
        Sign in
      </a>
    );
  }

  const fullName = [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(" ");
  const initials = `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toUpperCase();

  return (
    <div className="account-menu" ref={ref}>
      <button className="account-chip" onClick={() => setOpen(current => !current)} aria-expanded={open}>
        <span className="account-avatar">{initials}</span>
        {profile.firstName}
      </button>

      {open && (
        <div className="account-panel" role="menu" aria-label="Account">
          <div className="account-panel-header">
            <span className="account-avatar large">{initials}</span>
            <div>
              <strong>{fullName}</strong>
              <small>{profile.email}</small>
            </div>
          </div>
          <div className="account-panel-fields">
            <div>
              <span>Gender</span>
              <strong>{profile.gender}</strong>
            </div>
            <div>
              <span>Date of birth</span>
              <strong>{new Date(profile.dateOfBirth).toLocaleDateString()}</strong>
            </div>
            <div>
              <span>Country</span>
              <strong>{profile.countryOfResidence}</strong>
            </div>
            <div>
              <span>Nationality</span>
              <strong>{profile.nationality}</strong>
            </div>
            <div>
              <span>Occupation</span>
              <strong>{profile.occupation}</strong>
            </div>
            <div>
              <span>Organisation</span>
              <strong>{profile.organisation}</strong>
            </div>
          </div>
          <button className="account-panel-signout" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

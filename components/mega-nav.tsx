"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import "./mega-nav.css";

type Menu = { label: string; href: string; description: string; groups: { title: string; links: [string, string][] }[] };

const menus: Menu[] = [
  { label: "Platform", href: "/platform", description: "Learn, verify, and improve your digital safety.", groups: [{ title: "Platform", links: [["Safe website check", "/check"], ["Ownership verification", "/check"], ["Safety principles", "/security"]] }, { title: "For organisations", links: [["Business verification", "/check"], ["Incident response", "/learn"], ["Report a concern", "https://www.csa.gov.gh"]] }] },
  { label: "Security", href: "/security", description: "Clear boundaries for ethical, public-facing safety checks.", groups: [{ title: "Safety standards", links: [["Consent and authorisation", "/security"], ["What we never test", "/security"], ["Retention policy", "/api/retention"]] }, { title: "Protect", links: [["Credential safety", "/learn"], ["Secure forms", "/learn"], ["Incident response", "/learn"]] }] },
   { label: "Learn", href: "/learn", description: "Build practical security habits one short lesson at a time.", groups: [{ title: "Core lessons", links: [["Phishing and fraud", "/learn#phishing"], ["Credential safety", "/learn#credentials"], ["HTTPS and forms", "/learn#https"]] }, { title: "More to explore", links: [["Security headers", "/learn#headers"], ["Software updates", "/learn#updates"], ["Incident response", "/learn#response"]] }] },
    { label: "Resources", href: "/resources", description: "Useful guides, checklists, and calm next steps.", groups: [{ title: "Read", links: [["Plain-language HTTPS guide", "/resources#https-guide"], ["Phishing checklist", "/resources#phishing-checklist"], ["Incident playbook", "/resources#incident-playbook"]] }, { title: "Get help", links: [["Cyber Security Authority Ghana", "https://www.csa.gov.gh"], ["Report a concern", "/resources"], ["Privacy and retention", "/api/retention"]] }] },
];

export function MegaNav() {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function cancelClose() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }

  function scheduleClose() {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpen(null), 200);
  }

  useEffect(() => {
    const outside = (event: MouseEvent) => { if (ref.current && !ref.current.contains(event.target as Node)) setOpen(null); };
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(null); };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
      cancelClose();
    };
  }, []);

  return (
    <nav ref={ref} className="mega-nav" aria-label="Main navigation">
      {menus.map(menu => (
        <div
          className="mega-menu"
          key={menu.label}
          onMouseEnter={() => { cancelClose(); setOpen(menu.label); }}
          onMouseLeave={scheduleClose}
        >
          <button
            className="nav-item"
            aria-haspopup="true"
            aria-expanded={open === menu.label}
            aria-controls={`menu-${menu.label.toLowerCase()}`}
            onClick={() => setOpen(current => (current === menu.label ? null : menu.label))}
            onKeyDown={event => {
              if (event.key === "Escape") {
                setOpen(null);
                event.currentTarget.focus();
              }
            }}
          >
            {menu.label}
            <ChevronDownIcon aria-hidden="true" />
          </button>
          {open === menu.label && (
            <>
              {/*
                This bridge covers the visual gap between the button and the
                panel below it. Without it, the mouse crosses a strip of the
                page that isn't part of this menu's DOM subtree on the way
                down, which fires mouseleave and closes the panel before you
                can reach it — that was the original bug.
              */}
              <div className="mega-bridge" aria-hidden="true" />
              <div className="mega-panel" id={`menu-${menu.label.toLowerCase()}`} role="region" aria-label={`${menu.label} menu`}>
                <div className="mega-links">
                  {menu.groups.map(group => (
                    <section key={group.title}>
                      <p>{group.title}</p>
                      {group.links.map(([label, href]) => (
                        <a key={label} href={href} onClick={() => setOpen(null)}>
                          {label}
                          <ArrowRightIcon aria-hidden="true" />
                        </a>
                      ))}
                    </section>
                  ))}
                </div>
                <aside>
                  <span>EXPLORE SENTINELUX</span>
                  <h3>{menu.description}</h3>
                  <a href={menu.href} onClick={() => setOpen(null)}>
                    View {menu.label}
                    <ArrowRightIcon aria-hidden="true" />
                  </a>
                </aside>
              </div>
            </>
          )}
        </div>
      ))}
    </nav>
  );
}

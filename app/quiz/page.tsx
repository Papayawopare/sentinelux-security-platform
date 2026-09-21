"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "../simple-pages.css";
import "./quiz.css";

type Scenario = {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  explanation: string;
};

type Attempt = { at: string; score: number; total: number };

const HISTORY_KEY = "sentinelux_quiz_history";
const MAX_HISTORY = 10;

const scenarios: Scenario[] = [
  {
    id: "bank-urgent",
    senderName: "Accounts Team",
    senderEmail: "accounts@service-notice.co",
    subject: "Unusual activity on your account",
    body: "Hi there,\n\nWe noticed unusual activity on your account. Confirm your details within 24 hours to avoid interruption.\n\nReview account →",
    isPhishing: true,
    explanation: "The sender domain (\"service-notice.co\") doesn't match any real bank, and there's manufactured urgency (\"within 24 hours\") pushing you to act before you think.",
  },
  {
    id: "payroll-real",
    senderName: "Ama Boateng — HR",
    senderEmail: "ama.boateng@yourcompany.com",
    subject: "Reminder: submit timesheets by Friday",
    body: "Hi team,\n\nFriendly reminder to submit your timesheets by end of day Friday so payroll can process on schedule. Reach out if you're missing access to the portal.\n\nThanks,\nAma",
    isPhishing: false,
    explanation: "The sender's email matches the company domain, there's no urgency or threat, and it doesn't ask you to click a link or hand over credentials. A normal internal reminder.",
  },
  {
    id: "delivery-fee",
    senderName: "Delivery Support",
    senderEmail: "support@parcel-tracklng.com",
    subject: "Your package is on hold — pay $2.99 to release",
    body: "Your parcel could not be delivered due to an unpaid customs fee. Pay $2.99 now to release your package for delivery, or it will be returned to sender within 48 hours.\n\nPay now →",
    isPhishing: true,
    explanation: "Look closely at the domain: \"parcel-tracklng.com\" swaps an \"i\" for an \"l\" — a classic lookalike trick. A small, oddly specific fee plus a countdown timer is a very common phishing pattern.",
  },
  {
    id: "password-reset",
    senderName: "SentinelUX",
    senderEmail: "no-reply@sentinelux.example",
    subject: "You requested a password reset",
    body: "We received a request to reset your password. If this was you, use the link below — it expires in 1 hour. If you didn't request this, you can safely ignore this email.\n\nReset password →",
    isPhishing: false,
    explanation: "The sender domain matches the real service, it clearly says you can ignore it if you didn't request it (no pressure), and short-lived reset links are normal, expected security practice.",
  },
  {
    id: "ceo-gift-cards",
    senderName: "Yaw Opare",
    senderEmail: "yaw.opare@0ntlook.com",
    subject: "Quick favour, are you at your desk?",
    body: "Hey, are you around? I'm stuck in a meeting and need you to pick up 5 gift cards for a client — I'll pay you back. Send me the codes once you have them, don't mention it to anyone else yet, I want it to be a surprise.\n\nThanks,\nYaw",
    isPhishing: true,
    explanation: "\"CEO fraud\": an impersonated executive, an unusual and oddly specific request (gift cards), pressure to keep it private — and the domain is \"0ntlook.com\" with a zero standing in for the \"o\".",
  },
  {
    id: "lottery-prize",
    senderName: "International Claims Office",
    senderEmail: "claims@intl-lotto-winners.info",
    subject: "CONGRATULATIONS — You have won $850,000",
    body: "Dear Winner,\n\nYour email address was selected in our international online draw. To claim your prize of $850,000, reply with your full name, address, and a processing fee of $150.\n\nClaim now →",
    isPhishing: true,
    explanation: "You can't win a lottery you never entered. A prize that requires you to pay a \"processing fee\" up front, plus a vague, unofficial-sounding domain, are textbook advance-fee fraud.",
  },
  {
    id: "it-password-request",
    senderName: "IT Helpdesk",
    senderEmail: "helpdesk@yourcompany-support.net",
    subject: "Mailbox storage full — verify to avoid suspension",
    body: "Your mailbox has exceeded its storage limit. Reply with your username and password to verify your account and avoid automatic suspension within 12 hours.",
    isPhishing: true,
    explanation: "No legitimate IT team ever needs your password by email — they can reset access without knowing it. A fake urgency deadline and a domain that only resembles the real company are both red flags.",
  },
  {
    id: "shared-doc-real",
    senderName: "Drive Notifications",
    senderEmail: "drive-shares-noreply@docs.example.com",
    subject: "Kwame shared \"Q3 Budget Draft\" with you",
    body: "Kwame Mensah shared a document with you: \"Q3 Budget Draft.\"\n\nOpen document →\n\nIf you don't recognise this activity, you can report it from your account settings.",
    isPhishing: false,
    explanation: "Names a specific real colleague and a specific file, comes from the platform's actual notification domain, and offers a way to report it if unexpected — normal collaboration-tool behaviour.",
  },
  {
    id: "invoice-redirect",
    senderName: "Finance — Accounts Payable",
    senderEmail: "ap@supplier-invoices-team.com",
    subject: "Updated bank details for outstanding invoice #4471",
    body: "Please note our bank account has changed. Kindly update your records and send payment for invoice #4471 to the new account details attached before close of business today.",
    isPhishing: true,
    explanation: "Business email compromise: a sudden \"bank details changed\" message paired with pressure to pay today is one of the most costly and common scams targeting finance teams. Always verify by phone using a known number, never the one in the email.",
  },
  {
    id: "software-update-real",
    senderName: "SentinelUX Security Team",
    senderEmail: "security@sentinelux.example",
    subject: "Scheduled maintenance this weekend",
    body: "We're performing scheduled maintenance this Saturday from 2–4 AM GMT. You may briefly be unable to sign in during this window. No action is needed on your part.",
    isPhishing: false,
    explanation: "Matches the real domain, asks for nothing (no links, no credentials, no urgency to act), and is exactly the kind of routine heads-up a real service sends before planned downtime.",
  },
];

function loadHistory(): Attempt[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAttempt(score: number, total: number) {
  try {
    const history = loadHistory();
    const updated: Attempt[] = [{ at: new Date().toISOString(), score, total }, ...history].slice(0, MAX_HISTORY);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return loadHistory();
  }
}

export default function QuizPage() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [history, setHistory] = useState<Attempt[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const current = scenarios[index];

  function choose(choice: boolean) {
    if (answer !== null) return;
    setAnswer(choice);
    if (choice === current.isPhishing) setScore(s => s + 1);
  }

  function next() {
    if (index + 1 >= scenarios.length) {
      setHistory(saveAttempt(score, scenarios.length));
      setFinished(true);
      return;
    }
    setIndex(i => i + 1);
    setAnswer(null);
  }

  function retake() {
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setFinished(false);
  }

  return (
    <main className="simple-page quiz-shell">
      <Link href="/" className="simple-back">
        ← SentinelUX
      </Link>
      <p className="eyebrow">
        <span /> THE 60-SECOND CHALLENGE
      </p>
      <h1>
        Could you spot
        <br />
        <em>the phish?</em>
      </h1>

      {!finished && (
        <>
          <p className="quiz-progress">
            QUESTION {index + 1} OF {scenarios.length}
          </p>

          <div className="quiz-email">
            <div className="quiz-email-top">
              <span className="quiz-avatar">{current.senderName.charAt(0)}</span>
              <div>
                <strong>{current.senderName}</strong>
                <small>{current.senderEmail}</small>
              </div>
            </div>
            <p className="quiz-subject">{current.subject}</p>
            <p className="quiz-body">{current.body}</p>
          </div>

          <div className="quiz-choices">
            <button
              disabled={answer !== null}
              onClick={() => choose(true)}
              className={
                answer === null
                  ? ""
                  : current.isPhishing
                  ? "reveal-correct"
                  : answer === true
                  ? "chosen-wrong"
                  : ""
              }
            >
              🚩 Phishing
            </button>
            <button
              disabled={answer !== null}
              onClick={() => choose(false)}
              className={
                answer === null
                  ? ""
                  : !current.isPhishing
                  ? "reveal-correct"
                  : answer === false
                  ? "chosen-wrong"
                  : ""
              }
            >
              ✅ Legitimate
            </button>
          </div>

          {answer !== null && (
            <div className={`quiz-feedback ${answer === current.isPhishing ? "correct" : "wrong"}`}>
              <strong>{answer === current.isPhishing ? "Correct." : "Not quite."}</strong>
              {current.explanation}
            </div>
          )}

          {answer !== null && (
            <button className="quiz-next" onClick={next}>
              {index + 1 >= scenarios.length ? "See results" : "Next question"}
            </button>
          )}
        </>
      )}

      {finished && (
        <div className="quiz-results">
          <p className="quiz-progress">YOUR SCORE</p>
          <p className="quiz-score">
            {score}/{scenarios.length}
          </p>
          <p className="lead" style={{ margin: "0 auto" }}>
            {score === scenarios.length
              ? "Perfect score — you caught every red flag."
              : score >= scenarios.length - 2
              ? "Sharp eye. A couple slipped past you — worth a second look at the explanations above."
              : "Phishing relies on you moving fast. Slow down and check the sender domain before you click anything."}
          </p>
          <button className="quiz-retake" onClick={retake}>
            Try again
          </button>

          {history.length > 0 && (
            <div className="quiz-history">
              <p className="quiz-progress" style={{ textAlign: "left" }}>
                YOUR RECENT ATTEMPTS
              </p>
              <ul>
                {history.map((attempt, i) => (
                  <li key={`${attempt.at}-${i}`}>
                    <span>{new Date(attempt.at).toLocaleString()}</span>
                    <strong>
                      {attempt.score}/{attempt.total}
                    </strong>
                  </li>
                ))}
              </ul>
              <p className="quiz-history-note">Saved only in this browser — not sent anywhere.</p>
            </div>
          )}
        </div>
      )}
    </main>
  );
}

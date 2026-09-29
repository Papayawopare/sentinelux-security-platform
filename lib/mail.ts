/**
 * Minimal email sending via Resend's REST API (no SDK dependency).
 *
 * Without RESEND_API_KEY set, this logs the email to the server console
 * instead of sending it — so the full sign-up → verify → sign-in flow works
 * locally before you've set up an email provider. Once you add a real
 * RESEND_API_KEY (and, for production, a verified sending domain), real
 * emails go out automatically — nothing else to change.
 */
export async function sendVerificationEmail(to: string, verifyUrl: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "SentinelUX <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(`[dev email — no RESEND_API_KEY set] Verification link for ${to}:\n${verifyUrl}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: "Verify your SentinelUX account",
      html: `
        <p>Confirm your email address to finish creating your SentinelUX account.</p>
        <p><a href="${verifyUrl}">Verify my email</a></p>
        <p>This link expires in 24 hours. If you didn't create this account, you can ignore this email.</p>
      `,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`Resend API error (${response.status}): ${body}`);
    throw new Error("EMAIL_SEND_FAILED");
  }
}

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "SentinelUX <onboarding@resend.dev>";

  if (!apiKey) {
    console.log(`[dev email — no RESEND_API_KEY set] Password reset link for ${to}:\n${resetUrl}`);
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: "Reset your SentinelUX password",
      html: `
        <p>We received a request to reset your SentinelUX password.</p>
        <p><a href="${resetUrl}">Choose a new password</a></p>
        <p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email — your password won't be changed.</p>
      `,
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    console.error(`Resend API error (${response.status}): ${body}`);
    throw new Error("EMAIL_SEND_FAILED");
  }
}

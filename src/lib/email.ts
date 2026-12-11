type EmailEnv = Pick<CloudflareEnv, "RESEND_API_KEY" | "EMAIL_FROM">;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

async function sendEmail(env: EmailEnv, message: { to: string; subject: string; text: string; html: string }) {
  const apiKey = env.RESEND_API_KEY;
  const from = env.EMAIL_FROM || (process.env.NODE_ENV === "development" ? "KoraDesk <onboarding@resend.dev>" : undefined);

  if (!apiKey || !from) {
    if (process.env.NODE_ENV === "development") {
      console.info(`[KoraDesk email preview] ${message.subject} to ${message.to}\n${message.text}`);
      return;
    }
    throw new Error("Email delivery is not configured. Set RESEND_API_KEY and EMAIL_FROM.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
  });

  if (!response.ok) {
    console.error("Transactional email delivery failed:", response.status, await response.text());
    throw new Error("Email delivery failed.");
  }
}

export function sendVerificationEmail(env: EmailEnv, to: string, name: string, url: string) {
  const safeName = escapeHtml(name || "there");
  const safeUrl = escapeHtml(url);
  return sendEmail(env, {
    to,
    subject: "Verify your KoraDesk email",
    text: `Hello ${name || "there"},\n\nVerify your email address to finish creating your KoraDesk account:\n${url}\n\nThis link expires in one hour. If you did not create this account, you can ignore this email.`,
    html: `<div style="font-family:Arial,sans-serif;color:#17231a;max-width:560px;margin:0 auto;padding:32px"><div style="font-weight:700;font-size:18px;margin-bottom:28px">KoraDesk</div><h1 style="font-size:24px;font-weight:600">Verify your email</h1><p style="font-size:15px;line-height:1.7">Hello ${safeName}, confirm this email address to finish creating your KoraDesk account.</p><p style="margin:28px 0"><a href="${safeUrl}" style="background:#173c27;color:#fff;text-decoration:none;padding:14px 20px;border-radius:10px;display:inline-block;font-weight:600">Verify email address</a></p><p style="font-size:13px;line-height:1.6;color:#66736a">This link expires in one hour. If you did not create this account, you can ignore this email.</p></div>`,
  });
}

export function sendWelcomeEmail(env: EmailEnv, to: string, name: string, organizationName: string) {
  const safeName = escapeHtml(name || "there");
  const safeOrganization = escapeHtml(organizationName || "your organization");
  const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL || "https://koradesk.app"}/dashboard`;
  const safeDashboardUrl = escapeHtml(dashboardUrl);
  return sendEmail(env, {
    to,
    subject: "Welcome to KoraDesk",
    text: `Hello ${name || "there"},\n\nWelcome to KoraDesk. ${organizationName || "Your organization"} is ready for its first sign-in.\n\nOpen your dashboard: ${dashboardUrl}`,
    html: `<div style="font-family:Arial,sans-serif;color:#17231a;max-width:560px;margin:0 auto;padding:32px"><div style="font-weight:700;font-size:18px;margin-bottom:28px">KoraDesk</div><h1 style="font-size:24px;font-weight:600">Welcome, ${safeName}</h1><p style="font-size:15px;line-height:1.7"><strong>${safeOrganization}</strong> is ready for its first sign-in. Your dashboard brings your sector tools, website, domains, and plan together.</p><p style="margin:28px 0"><a href="${safeDashboardUrl}" style="background:#173c27;color:#fff;text-decoration:none;padding:14px 20px;border-radius:10px;display:inline-block;font-weight:600">Open your dashboard</a></p></div>`,
  });
}

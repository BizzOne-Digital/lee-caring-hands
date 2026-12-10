import "server-only";
import nodemailer from "nodemailer";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && process.env.FROM_EMAIL && process.env.ADMIN_NOTIFICATION_EMAIL);
}

/**
 * Sends a minimal notification to the business owner. Never includes the submitter's message
 * or personal details beyond the type of request; the full record lives in the admin dashboard.
 * Returns false (and logs safely) on failure so form submissions still succeed.
 */
export async function notifyAdmin(kind: "appointment" | "contact"): Promise<boolean> {
  if (!isEmailConfigured()) return false;
  try {
    const port = Number(process.env.SMTP_PORT);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
    const label = kind === "appointment" ? "appointment request" : "contact message";
    await transporter.sendMail({
      from: process.env.FROM_EMAIL,
      to: process.env.ADMIN_NOTIFICATION_EMAIL,
      subject: `New ${label} received`,
      text: `A new ${label} was submitted on your website.\n\nSign in to the admin dashboard to view it:\n${site}/admin/${kind === "appointment" ? "appointments" : "messages"}\n`,
    });
    return true;
  } catch (err) {
    console.error("[email] notification failed:", err instanceof Error ? err.name : "unknown error");
    return false;
  }
}

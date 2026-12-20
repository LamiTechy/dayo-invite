import type { InvitationConfig } from "./config";
import { SUBJECT, sanitizeSenderName } from "./config";

export type SendOutcome = { ok: true } | { ok: false; error: string };

export async function sendInvitationEmail(
  to: string,
  config: InvitationConfig,
  html: string,
  text: string,
  senderName = config.senderName,
): Promise<SendOutcome> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: "Server misconfigured: BREVO_API_KEY is not set" };
  }
  if (!config.senderEmail) {
    return { ok: false, error: "Server misconfigured: SENDER_EMAIL not set" };
  }
  const fromName = sanitizeSenderName(senderName) || config.senderName;
  if (!fromName) {
    return { ok: false, error: "Server misconfigured: SENDER_NAME not set" };
  }
  if (!config.hostName) {
    return { ok: false, error: "Server misconfigured: HOST_NAME is not set" };
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        accept: "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: fromName, email: config.senderEmail },
        to: [{ email: to }],
        subject: SUBJECT,
        htmlContent: html,
        textContent: text,
        tag: "invitation",
      }),
      cache: "no-store",
    });

    if (response.ok) return { ok: true };

    const payload = (await response.json().catch(() => null)) as {
      message?: string;
      code?: string;
      invalid?: Array<{ email?: string; message?: string }>;
    } | null;

    const invalidMessage = payload?.invalid?.[0]?.message;
    const message =
      invalidMessage ||
      payload?.message ||
      (payload?.code ? `${payload.code}` : "") ||
      `Brevo responded with HTTP ${response.status}`;

    return { ok: false, error: message };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Network error while contacting Brevo",
    };
  }
}

export async function sendInBatches<T>(
  items: T[],
  batchSize: number,
  worker: (item: T) => Promise<void>,
  delayMs = 150,
): Promise<void> {
  for (let index = 0; index < items.length; index += batchSize) {
    const batch = items.slice(index, index + batchSize);
    await Promise.all(batch.map(worker));
    if (index + batchSize < items.length && delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

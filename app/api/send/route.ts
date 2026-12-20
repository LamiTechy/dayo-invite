import { NextResponse } from "next/server";
import { sendInBatches, sendInvitationEmail } from "@/lib/brevo";
import { isAuthenticated } from "@/lib/auth";
import { readServerConfig, sanitizeHostName, sanitizeSenderName } from "@/lib/config";
import { buildInvitationHtml, buildInvitationText } from "@/lib/email";
import { parseRecipients, type ParsedRecipient } from "@/lib/parse-recipients";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const BATCH_SIZE = 5;
const SENDABLE_MISSING = new Set(["BREVO_API_KEY", "SENDER_EMAIL", "SENDER_NAME", "HOST_NAME"]);

export type SendResult = {
  email: string;
  status: "sent" | "failed" | "skipped";
  reason?: string;
};

export async function POST(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const limit = rateLimit(clientKey(request, ":send"), 8, 10 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Try again in ${limit.retryAfterSeconds}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let input = "";
  let senderName = "";
  let hostName = "";
  try {
    const body = await request.json();
    input = typeof body?.input === "string" ? body.input : "";
    senderName =
      typeof body?.senderName === "string" ? sanitizeSenderName(body.senderName) : "";
    hostName =
      typeof body?.hostName === "string" ? sanitizeHostName(body.hostName) : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!input.trim()) {
    return NextResponse.json(
      { error: "Enter at least one email address." },
      { status: 400 },
    );
  }

  const { entries, valid } = parseRecipients(input);
  if (entries.length === 0) {
    return NextResponse.json({ error: "No email addresses found." }, { status: 400 });
  }

  const { invitation: base, missing } = readServerConfig();
  const fromName = senderName || base.senderName;
  const fromHost = hostName || base.hostName;
  const broken = missing.filter(
    (name) =>
      SENDABLE_MISSING.has(name) &&
      !(name === "SENDER_NAME" && fromName) &&
      !(name === "HOST_NAME" && fromHost),
  );
  const invitation = { ...base, hostName: fromHost };
  const html = buildInvitationHtml(invitation);
  const text = buildInvitationText(invitation);
  const results: SendResult[] = [];

  const toResult = (entry: ParsedRecipient): SendResult =>
    entry.status === "valid"
      ? { email: entry.email, status: "sent" }
      : { email: entry.email, status: "skipped", reason: entry.reason };

  if (broken.length > 0) {
    for (const entry of entries) {
      results.push(
        entry.status === "valid"
          ? {
              email: entry.email,
              status: "failed",
              reason: `Server misconfigured: ${broken.join(", ")} not set`,
            }
          : toResult(entry),
      );
    }
    return NextResponse.json({ ok: false, results, summary: summarize(results) });
  }

  const outcome = new Map<string, SendResult>();
  await sendInBatches(valid, BATCH_SIZE, async (email) => {
    const sent = await sendInvitationEmail(email, invitation, html, text, fromName);
    outcome.set(
      email,
      sent.ok
        ? { email, status: "sent" }
        : { email, status: "failed", reason: sent.error },
    );
  });

  for (const entry of entries) {
    if (entry.status === "valid") {
      results.push(
        outcome.get(entry.email) ?? {
          email: entry.email,
          status: "failed",
          reason: "Unknown error",
        },
      );
    } else {
      results.push(toResult(entry));
    }
  }

  return NextResponse.json({ ok: true, results, summary: summarize(results) });
}

function summarize(results: SendResult[]) {
  return {
    sent: results.filter((item) => item.status === "sent").length,
    failed: results.filter((item) => item.status === "failed").length,
    skipped: results.filter((item) => item.status === "skipped").length,
  };
}

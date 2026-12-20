const EMAIL_PATTERN =
  /^[A-Za-z0-9._%+-]+(?:\.[A-Za-z0-9._%+-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

export const MAX_RECIPIENTS = 200;

export type ParsedRecipient =
  | { email: string; status: "valid" }
  | { email: string; status: "skipped"; reason: string };

export function normalizeEmail(raw: string): string {
  return raw.trim().replace(/^["'<]+/, "").replace(/[">',;]+$/, "").toLowerCase();
}

export function isValidEmail(email: string): boolean {
  if (email.length < 5 || email.length > 254) return false;
  if (email.includes("..")) return false;
  return EMAIL_PATTERN.test(email);
}

export function splitRecipients(input: string): string[] {
  return input
    .split(/[\n,;]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
}

export function parseRecipients(input: string): {
  entries: ParsedRecipient[];
  valid: string[];
  skipped: ParsedRecipient[];
  total: number;
} {
  const raw = splitRecipients(input);
  const entries: ParsedRecipient[] = [];
  const valid: string[] = [];
  const skipped: ParsedRecipient[] = [];
  const seen = new Set<string>();
  let overflow = 0;

  for (const entry of raw) {
    const email = normalizeEmail(entry);
    if (!isValidEmail(email)) {
      const item = { email: entry, status: "skipped" as const, reason: "Invalid email address" };
      entries.push(item);
      skipped.push(item);
      continue;
    }
    if (seen.has(email)) {
      const item = { email, status: "skipped" as const, reason: "Duplicate" };
      entries.push(item);
      skipped.push(item);
      continue;
    }
    if (valid.length >= MAX_RECIPIENTS) {
      overflow += 1;
      continue;
    }
    seen.add(email);
    valid.push(email);
    entries.push({ email, status: "valid" });
  }

  if (overflow > 0) {
    const item = {
      email: "",
      status: "skipped" as const,
      reason: `${overflow} more skipped: limit is ${MAX_RECIPIENTS} recipients per send`,
    };
    entries.push(item);
    skipped.push(item);
  }

  return { entries, valid, skipped, total: raw.length };
}

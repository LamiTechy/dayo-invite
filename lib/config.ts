export const LINK_URL = "https://rsvpgateway.space";
export const SUBJECT = "You have been invited";
export const ENVELOPE_PATH = "/envelope.png";
export const BRAND_ICON_PATH = "/brand-icon.png";
export const APP_BADGE_PATH = "/app-store-badge.png";
export const PLAY_BADGE_PATH = "/google-play-badge.png";
export const WORDMARK_PATH = "/wordmark.png";

export type InvitationConfig = {
  brandName: string;
  hostName: string;
  contactEmail: string;
  senderName: string;
  senderEmail: string;
  imageUrl: string;
  iconUrl: string;
  appBadgeUrl: string;
  playBadgeUrl: string;
  wordmarkUrl: string;
  linkUrl: string;
};

export type ServerConfig = {
  invitation: InvitationConfig;
  missing: string[];
};

function trimEnv(value: string | undefined): string {
  return (value ?? "").trim();
}

function stripSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

export function absoluteUrl(base: string, path: string): string {
  return `${stripSlash(base)}${path}`;
}

const UNUSABLE_ORIGIN = /your-app\.vercel\.app|yourdomain\.com|example\.com|localhost|127\.0\.0\.1/i;

function resolveBaseUrl(): string {
  const explicit = stripSlash(trimEnv(process.env.APP_BASE_URL));
  const vercel = trimEnv(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
    trimEnv(process.env.VERCEL_URL);
  const deployed = vercel ? `https://${stripSlash(vercel)}` : "";

  if (explicit) {
    const usable = /^https:\/\//i.test(explicit) && !UNUSABLE_ORIGIN.test(explicit);
    if (usable) return explicit;
    if (deployed) return deployed;
    return explicit;
  }

  if (deployed) return deployed;
  return LINK_URL;
}

export function readServerConfig(): ServerConfig {
  const brandName = trimEnv(process.env.BRAND_NAME) || "MY BRAND NAME";
  const hostName = trimEnv(process.env.HOST_NAME);
  const senderName = trimEnv(process.env.SENDER_NAME);
  const senderEmail = trimEnv(process.env.SENDER_EMAIL);
  const contactEmail = trimEnv(process.env.CONTACT_EMAIL) || senderEmail;
  const baseUrl = resolveBaseUrl();

  const missing: string[] = [];
  if (!trimEnv(process.env.BREVO_API_KEY)) missing.push("BREVO_API_KEY");
  if (!senderName) missing.push("SENDER_NAME");
  if (!senderEmail) missing.push("SENDER_EMAIL");
  if (!hostName) missing.push("HOST_NAME");
  if (!trimEnv(process.env.ADMIN_PASSWORD)) missing.push("ADMIN_PASSWORD");

  return {
    invitation: {
      brandName,
      hostName,
      contactEmail,
      senderName,
      senderEmail,
      imageUrl: absoluteUrl(baseUrl, ENVELOPE_PATH),
      iconUrl: absoluteUrl(baseUrl, BRAND_ICON_PATH),
      appBadgeUrl: absoluteUrl(baseUrl, APP_BADGE_PATH),
      playBadgeUrl: absoluteUrl(baseUrl, PLAY_BADGE_PATH),
      wordmarkUrl: absoluteUrl(baseUrl, WORDMARK_PATH),
      linkUrl: LINK_URL,
    },
    missing,
  };
}

export function previewConfig(): InvitationConfig {
  const { invitation } = readServerConfig();
  return invitation;
}

export function sanitizeSenderName(value: string): string {
  return value
    .replace(/[\r\n\t\u0000-\u001f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function sanitizeHostName(value: string): string {
  return value
    .replace(/[\r\n\t\u0000-\u001f<>]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

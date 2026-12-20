import type { InvitationConfig } from "./config";
import { APP_BADGE_PATH, BRAND_ICON_PATH, ENVELOPE_PATH, PLAY_BADGE_PATH, WORDMARK_PATH } from "./config";

const ARIAL = "Arial, Helvetica, sans-serif";
const GEORGIA = "Georgia, 'Times New Roman', Times, serif";

export type HtmlOptions = {
  /** Serve images from the app origin instead of APP_BASE_URL (for the live preview). */
  relativeImages?: boolean;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInvitationHtml(
  config: InvitationConfig,
  options: HtmlOptions = {},
): string {
  const brand = escapeHtml(config.brandName);
  const host = escapeHtml(config.hostName || config.brandName);
  const link = escapeHtml(config.linkUrl);
  const image = escapeHtml(options.relativeImages ? ENVELOPE_PATH : config.imageUrl);
  const icon = escapeHtml(options.relativeImages ? BRAND_ICON_PATH : config.iconUrl);
  const appBadge = escapeHtml(
    options.relativeImages ? APP_BADGE_PATH : config.appBadgeUrl,
  );
  const playBadge = escapeHtml(
    options.relativeImages ? PLAY_BADGE_PATH : config.playBadgeUrl,
  );
  const wordmark = escapeHtml(
    options.relativeImages ? WORDMARK_PATH : config.wordmarkUrl,
  );
  const contact = escapeHtml(config.contactEmail);
  const unsubscribe = escapeHtml(`mailto:${config.contactEmail}?subject=Please%20remove%20me`);

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>You have been invited</title>
<style type="text/css">
  body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
  table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
  img { -ms-interpolation-mode: bicubic; border: 0; height: auto; line-height: 100%; outline: none; text-decoration: none; }
  table { border-collapse: collapse !important; }
  body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: #000000; }
  a[x-apple-data-detectors] { color: inherit !important; text-decoration: none !important; font-size: inherit !important; font-family: inherit !important; font-weight: inherit !important; line-height: inherit !important; }
  @media only screen and (max-width: 620px) {
    .shell { width: 100% !important; max-width: 100% !important; }
    .pad { padding-left: 18px !important; padding-right: 18px !important; }
    .pad-wide { padding-left: 22px !important; padding-right: 22px !important; }
    .envelope { width: 100% !important; height: auto !important; }
    .host-line { font-size: 17px !important; line-height: 25px !important; }
    .heading { font-size: 24px !important; letter-spacing: 3px !important; }
    .wordmark-img { width: 140px !important; }
    .cta { width: 100% !important; }
    .cta a { width: 100% !important; }
    .badge { width: 132px !important; height: auto !important; }
  }
</style>
</head>
<body style="margin:0; padding:0; background-color:#000000;">
<div style="display:none; font-size:1px; color:#000000; line-height:1px; max-height:0px; max-width:0px; opacity:0; overflow:hidden;">You have been invited &mdash; view the card</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%; background-color:#000000;">
<tr>
<td align="center" valign="top" style="padding:10px 8px 0 8px;">
<table role="presentation" class="shell" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:600px; background-color:#000000;">
<tr>
<td>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;">
  <tr>
  <td align="center" style="padding:9px 16px; background-color:#ffffff;">
    <img src="${wordmark}" width="160" alt="${brand}" class="wordmark-img" style="display:block; width:160px; max-width:70%; height:auto; border:0; outline:none; text-decoration:none;">
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
  <td align="center" class="pad host-line" style="padding:28px 40px 0 40px; font-family:${ARIAL}; font-size:18px; line-height:26px; font-weight:bold; color:#ffffff;">
    ${host} sent you an invitation
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
  <td align="center" class="pad" style="padding:24px 40px 0 40px;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" class="cta">
    <tr>
    <td align="center" bgcolor="#ffffff" style="background-color:#ffffff;">
      <!--[if mso]>
      <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${link}" style="height:48px;width:200px;v-text-anchor:middle;" arcsize="0%" strokeweight="1px" strokecolor="#ffffff" fillcolor="#ffffff">
        <w:anchorlock/>
        <center style="color:#000000; font-family:${ARIAL}; font-size:13px; font-weight:bold; letter-spacing:2.5px; text-transform:uppercase;">VIEW THE CARD</center>
      </v:roundrect>
      <![endif]-->
      <!--[if !mso]><!-->
      <a href="${link}" target="_blank" style="display:inline-block; width:200px; padding:0; background-color:#ffffff; color:#000000; font-family:${ARIAL}; font-size:13px; font-weight:bold; line-height:48px; letter-spacing:2.5px; text-align:center; text-decoration:none; text-transform:uppercase;">VIEW THE CARD</a>
      <!--<![endif]-->
    </td>
    </tr>
    </table>
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
  <td align="center" class="pad-wide" style="padding:40px 55px 0 55px;">
    <a href="${link}" target="_blank" style="text-decoration:none;">
      <img src="${image}" width="490" alt="You have been invited" class="envelope" style="display:block; width:100%; max-width:490px; height:auto; border:0; outline:none; text-decoration:none;">
    </a>
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
  <td align="center" class="pad heading" style="padding:46px 30px 0 30px; font-family:${GEORGIA}; font-size:31px; line-height:40px; font-weight:bold; letter-spacing:4px; text-transform:uppercase; color:#ffffff;">
    Be there
  </td>
  </tr>
  <tr>
  <td align="center" class="pad-wide" style="padding:20px 40px 0 40px; font-family:${ARIAL}; font-size:13px; line-height:20px; font-style:italic; color:#9b9b9b;">
    This email is personalized for you. Please do not forward.
  </td>
  </tr>
  <tr>
  <td align="center" class="pad-wide" style="padding:12px 34px 0 34px; font-family:${ARIAL}; font-size:13px; line-height:20px; color:#9b9b9b;">
    No longer want to receive emails from this sender?
    <a href="${unsubscribe}" target="_blank" style="color:#4ea46a; text-decoration:none;">Click Here</a>
  </td>
  </tr>
  </table>

  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
  <tr>
  <td align="center" style="padding:32px 8px 0 8px;">
    <a href="${link}" target="_blank" style="text-decoration:none;">
      <img src="${appBadge}" width="150" alt="Download on the App Store" class="badge" style="display:inline-block; width:150px; height:auto; border:0; outline:none; text-decoration:none; vertical-align:middle;">
    </a>
  </td>
  <td align="center" style="padding:32px 8px 0 8px;">
    <a href="${link}" target="_blank" style="text-decoration:none;">
      <img src="${playBadge}" width="150" alt="Get it on Google Play" class="badge" style="display:inline-block; width:150px; height:auto; border:0; outline:none; text-decoration:none; vertical-align:middle;">
    </a>
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
  <td align="center" class="pad-wide" style="padding:34px 44px 0 44px; font-family:${ARIAL}; font-size:12px; line-height:19px; color:#7d7d7d;">
    You received this email because you are on the invitation list for ${brand}.
    If you no longer wish to receive emails from ${brand}, please
    <a href="${unsubscribe}" target="_blank" style="color:#d6d6d6; font-weight:bold; text-decoration:underline;">manage your email preferences or unsubscribe here</a>.
    Need help or have questions? Email our team at
    <a href="mailto:${contact}" style="color:#d6d6d6; font-weight:bold; text-decoration:underline;">${contact}</a>.
  </td>
  </tr>
  </table>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:30px;">
  <tr>
  <td align="center" style="padding:20px 16px; border-top:1px solid #1c1c1c;">
    <img src="${icon}" width="20" height="20" alt="${brand}" style="display:block; width:20px; height:20px; border:0; outline:none;">
  </td>
  </tr>
  </table>

</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;
}

export function buildInvitationText(config: InvitationConfig): string {
  const host = config.hostName || config.brandName;
  const year = new Date().getFullYear();
  return [
    config.brandName,
    "",
    `${host} sent you an invitation`,
    "",
    `VIEW THE CARD: ${config.linkUrl}`,
    "",
    "BE THERE",
    "",
    "This email is personalized for you. Please do not forward.",
    "",
    `No longer want to receive emails from this sender? ${config.linkUrl} or reply to ${config.contactEmail} to be removed.`,
    "",
    `App Store: ${config.linkUrl}`,
    `Google Play: ${config.linkUrl}`,
    "",
    `You received this email because you are on the invitation list for ${config.brandName}.`,
    `Need help or have questions? Email our team at ${config.contactEmail}.`,
    "",
    `(c) ${year} ${config.brandName}`,
  ].join("\n");
}

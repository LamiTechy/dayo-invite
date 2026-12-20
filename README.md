# Invitation Sender

Minimal Next.js (App Router) app for sending invitation emails through the
[Brevo transactional API](https://developers.brevo.com/reference/send-a-transactional-email).
No database — state lives in the request and in an httpOnly session cookie.

## Flow

1. Open `/admin` and sign in with `ADMIN_PASSWORD`.
2. Enter one email, or paste many (comma or newline separated), and press **Send**.
3. Each address is validated and deduped server-side, then sent through Brevo in
   small batches.
4. Results show **Sent** / **Failed** (with the reason) / **Skipped** per address.

The admin page also shows a live preview of the email and a
**Send test email to myself** button.

## Setup

### 1. Install and configure

```bash
npm install
cp .env.example .env.local   # then edit the values
```

| Variable | Purpose |
| --- | --- |
| `BREVO_API_KEY` | Brevo v3 API key, sent as the `api-key` header |
| `SENDER_EMAIL` / `SENDER_NAME` | From address and display name (must be verified in Brevo) |
| `HOST_NAME` | Name in the line *"<HOST_NAME> sent you an invitation"* |
| `BRAND_NAME` | Wordmark at the top and in the footer |
| `CONTACT_EMAIL` | Footer contact address (defaults to `SENDER_EMAIL`) |
| `ADMIN_PASSWORD` | Password for `/admin` and the session cookie secret |
| `APP_BASE_URL` | Absolute **https** origin of this app, used for the envelope image URL in the email |

### 2. Brevo

1. **API key** — <https://app.brevo.com> → *Settings* → *SMTP & API* → *API Keys* →
   *Generate a new key*. Copy it into `BREVO_API_KEY`. Keys are per-account, so
   store it as a server-only secret (never a `NEXT_PUBLIC_` variable).
2. **Sender verification** — *Settings* → *Senders* → *Add a sender*, or verify a
   whole domain under *Domains*. Put the verified address in `SENDER_EMAIL`.
   Using your own domain (not `gmail.com`/`outlook.com`) is required for
   deliverability.
3. **SPF / DKIM / DMARC** — on the DNS provider for your sending domain add the
   records Brevo shows under *Domains*:
   - **SPF**: a `TXT` record with `v=spf1 include:spf.brevo.com ~all` (plus any
     other senders you use).
   - **DKIM**: a `TXT` record at `mail._domainkey` with the value Brevo gives you.
   - **DMARC**: a `TXT` record at `_dmarc` such as
     `v=DMARC1; p=none; rua=mailto:dmarc@yourdomain.com` (tighten to `p=quarantine`
     once reports look clean).
   Wait for Brevo to show the domain as *Verified* before sending.

### 3. Regenerate the artwork (optional)

```bash
npm run generate:assets
```

Renders `public/envelope.png` and `public/brand-icon.png` from SVG with
`@resvg/resvg-js`. Re-run after changing `scripts/generate-envelope.mjs`.

### 4. Run

```bash
npm run dev    # http://localhost:3000
npm run build  # production build
npm start
```

### 5. Deploy to Vercel

1. Push the repo and import it in Vercel (framework preset: **Next.js**).
2. Add all variables from `.env.example` in *Project Settings → Environment
   Variables* (Production + Preview + Development).
3. Set `APP_BASE_URL` to the final deployment origin, e.g.
   `https://your-app.vercel.app` — the email embeds
   `${APP_BASE_URL}/envelope.png`, so it must be an absolute https URL.
4. Deploy. Open `https://your-app.vercel.app/admin`.

## Security notes

- `/api/session`, `/api/preview`, `/api/send` and `/api/logout` require the
  signed, httpOnly `invite_admin` session cookie issued by `/api/login`.
- `/api/login` is rate limited to 5 attempts per 15 minutes per IP;
  `/api/send` to 8 requests per 10 minutes per IP.
- Rate limiting is in-memory, so on serverless hosts it is per instance — add
  Upstash/Vercel KV if you need a global limit.
- Recipients are validated and deduplicated server-side, capped at 200 per
  request; invalid and duplicate addresses are returned as *Skipped*.

## Email details

- Subject: `You have been invited`
- Link (same for every recipient): `https://rsvpgateway.space`
- Dark layout matching the reference design: white wordmark bar, bold
  *"<HOST_NAME> sent you an invitation"*, white **VIEW THE CARD** button,
  envelope image, serif **BE THERE** heading, opt-out line, store badges and a
  footer paragraph.
- Store badges link to `https://rsvpgateway.space` — swap the images or links in
  `lib/email.ts` if you publish real apps.
- Table-based HTML with inline CSS, a VML bulletproof button for Outlook,
  `@media` scaling for the envelope image, no JavaScript, Arial/Helvetica body
  and Georgia heading, plus a plain-text part.
- Artwork is generated, not hot-linked: `npm run generate:assets` renders
  `wordmark.png`, `envelope.png`, `app-store-badge.png`, `google-play-badge.png`
  and `brand-icon.png` into `public/`. The wordmark is derived from
  `BRAND_NAME` (script word + trailing word in caps), so re-run it after
  changing that variable.

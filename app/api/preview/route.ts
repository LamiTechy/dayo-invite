import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { previewConfig, sanitizeHostName, SUBJECT } from "@/lib/config";
import { buildInvitationHtml } from "@/lib/email";

export async function GET(request: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  const config = previewConfig();
  const override = sanitizeHostName(
    new URL(request.url).searchParams.get("hostName") ?? "",
  );
  if (override) config.hostName = override;

  return new NextResponse(buildInvitationHtml(config, { relativeImages: true }), {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "X-Email-Subject": SUBJECT,
    },
  });
}

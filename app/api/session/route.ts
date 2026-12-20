import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { readServerConfig } from "@/lib/config";

export async function GET() {
  const authed = await isAuthenticated();

  if (!authed) {
    return NextResponse.json({ authed: false });
  }

  const { invitation } = readServerConfig();
  return NextResponse.json({
    authed: true,
    brandName: invitation.brandName,
    hostName: invitation.hostName,
    contactEmail: invitation.contactEmail,
    linkUrl: invitation.linkUrl,
    senderName: invitation.senderName,
    senderEmail: invitation.senderEmail,
    missing: readServerConfig().missing,
  });
}

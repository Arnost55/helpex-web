import { NextResponse } from "next/server";
import { recordSiteEvent } from "@/lib/analytics-store";
import { enforceApiRateLimit } from "@/lib/api-rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_VCARD_URL = "https://contacts.helpex.dev/arnost.vcf";

function resolveTarget(): string {
  const configured = process.env.VCARD_TARGET_URL?.trim();
  if (!configured) {
    return DEFAULT_VCARD_URL;
  }
  try {
    const url = new URL(configured);
    if (url.protocol === "https:" || url.protocol === "http:") {
      return url.toString();
    }
  } catch {
    // Invalid override: fall back to the known contacts vCard.
  }
  return DEFAULT_VCARD_URL;
}

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, "vcard", 60);
  if (limited) {
    return limited;
  }

  try {
    recordSiteEvent("qr_scan", "/vcard");
  } catch (error) {
    console.error(
      "[analytics] Could not record QR scan:",
      error instanceof Error ? error.message : "unknown error",
    );
  }

  const response = NextResponse.redirect(resolveTarget(), 302);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

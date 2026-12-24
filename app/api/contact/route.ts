import { NextResponse } from "next/server";

const ALLOWED_INTERESTS = new Set([
  "Early access",
  "Product collaboration",
  "Developer conversation",
  "Something else",
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const DEFAULT_TO_EMAIL = "spolupraca.arnost@helpex.dev";
const DEFAULT_FROM_EMAIL = "HelpeX <onboarding@resend.dev>";

// In-memory rate limit bucket store for single-instance deployments.
// Multi-instance / serverless deployments should use Redis or edge rate limiting.
const rateLimitBuckets = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) {
    return realIp;
  }

  return "local";
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;

  const existing = rateLimitBuckets.get(clientIp) ?? [];
  const recent = existing.filter((timestamp) => timestamp > cutoff);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000));
    rateLimitBuckets.set(clientIp, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateLimitBuckets.set(clientIp, recent);

  if (rateLimitBuckets.size > 500) {
    for (const [key, timestamps] of rateLimitBuckets.entries()) {
      const pruned = timestamps.filter((timestamp) => timestamp > cutoff);
      if (pruned.length === 0) {
        rateLimitBuckets.delete(key);
      } else {
        rateLimitBuckets.set(key, pruned);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent from this address. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const payload = body as Record<string, unknown>;

  if (typeof payload.website === "string" && payload.website.trim().length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  if (name.length < 1 || name.length > 100) {
    return NextResponse.json({ error: "Please provide a name between 1 and 100 characters." }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  if (email.length < 1 || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Please provide a valid email address." }, { status: 400 });
  }

  const interest = typeof payload.interest === "string" ? payload.interest.trim() : "";
  if (!ALLOWED_INTERESTS.has(interest)) {
    return NextResponse.json({ error: "Please select a valid topic of interest." }, { status: 400 });
  }

  let note = "";
  if (payload.note !== undefined && payload.note !== null) {
    if (typeof payload.note !== "string") {
      return NextResponse.json({ error: "Message note must be plain text." }, { status: 400 });
    }
    note = payload.note.trim();
    if (note.length > 2000) {
      return NextResponse.json({ error: "Message note must be 2000 characters or fewer." }, { status: 400 });
    }
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Email delivery is not configured on this server yet. Add RESEND_API_KEY to .env.local or email spolupraca.arnost@helpex.dev directly.",
      },
      { status: 503 },
    );
  }

  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  const textBody = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Interest: ${interest}`,
    "",
    "Message:",
    note || "(No additional note provided.)",
  ].join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `HelpeX — ${interest}`,
        text: textBody,
      }),
    });

    if (!response.ok) {
      // Log the upstream reason server-side only (never the API key, never to the client).
      const upstreamDetail = await response.text().catch(() => "");
      console.error(
        `[contact] Resend rejected the request: HTTP ${response.status} ${upstreamDetail.slice(0, 500)}`,
      );
      return NextResponse.json(
        { error: "Message could not be delivered right now. Please try again later or email us directly." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(
      "[contact] Could not reach Resend:",
      error instanceof Error ? error.message : "unknown error",
    );
    return NextResponse.json(
      { error: "Email service is temporarily unreachable. Please try again later or email us directly." },
      { status: 502 },
    );
  }
}

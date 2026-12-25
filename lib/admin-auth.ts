import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "hx_admin";
export const ADMIN_COOKIE_MAX_AGE = 7 * 24 * 60 * 60;

function getAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

function getSessionSecret(): string | null {
  const explicit = process.env.ADMIN_SESSION_SECRET?.trim();
  return explicit ? explicit : null;
}

export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null && getSessionSecret() !== null;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function getPasswordFingerprint(): string | null {
  const password = getAdminPassword();
  if (!password) {
    return null;
  }
  return sha256(password).toString("hex").slice(0, 16);
}

export function verifyAdminPassword(input: string): boolean {
  const expected = getAdminPassword();
  if (!expected) {
    return false;
  }
  return timingSafeEqual(sha256(input), sha256(expected));
}

function signPayload(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload, "utf8").digest("base64url");
}

export function createAdminToken(): string | null {
  const secret = getSessionSecret();
  const fingerprint = getPasswordFingerprint();
  if (!secret || !fingerprint) {
    return null;
  }
  const payload = Buffer.from(
    JSON.stringify({
      sub: "admin",
      exp: Math.floor(Date.now() / 1000) + ADMIN_COOKIE_MAX_AGE,
      pv: fingerprint,
    }),
    "utf8",
  ).toString("base64url");
  return `${payload}.${signPayload(payload, secret)}`;
}

export function verifyAdminToken(token: string | undefined): boolean {
  if (!token) {
    return false;
  }
  const secret = getSessionSecret();
  if (!secret) {
    return false;
  }

  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return false;
  }

  const expectedSignature = signPayload(payload, secret);
  const given = Buffer.from(signature, "utf8");
  const expected = Buffer.from(expectedSignature, "utf8");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { sub?: unknown; exp?: unknown; pv?: unknown };
    const fingerprint = getPasswordFingerprint();
    return (
      parsed.sub === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > Math.floor(Date.now() / 1000) &&
      fingerprint !== null &&
      parsed.pv === fingerprint
    );
  } catch {
    return false;
  }
}

export function isSameOriginRequest(request: Request): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
    const requestHost = (
      forwardedHost ||
      request.headers.get("host") ||
      new URL(request.url).host
    ).toLowerCase();
    return originHost === requestHost;
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  return verifyAdminToken(cookieStore.get(ADMIN_COOKIE_NAME)?.value);
}

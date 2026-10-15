import crypto from "crypto";

const DEFAULT_FALLBACK_PASSWORD = "sudokuking2026";

/**
 * Perform a constant-time comparison between provided password and configured ADMIN_PASSWORD.
 * Both inputs are hashed with SHA-256 first to guarantee equal buffer lengths,
 * completely neutralizing timing attack vectors.
 */
export function verifyPassword(provided: string): boolean {
  if (!provided || typeof provided !== "string") return false;
  const adminPassword = (process.env.ADMIN_PASSWORD || DEFAULT_FALLBACK_PASSWORD).trim();

  const hashProvided = crypto.createHash("sha256").update(provided.trim()).digest();
  const hashAdmin = crypto.createHash("sha256").update(adminPassword).digest();

  return crypto.timingSafeEqual(hashProvided, hashAdmin);
}

function getSessionSecret(): string {
  const customSecret = process.env.ADMIN_SESSION_SECRET;
  if (customSecret && customSecret.length >= 16) {
    return customSecret;
  }
  // Derive a strong secret key from ADMIN_PASSWORD and internal salt
  const base = process.env.ADMIN_PASSWORD || DEFAULT_FALLBACK_PASSWORD;
  return crypto.createHash("sha256").update(`${base}_sudoku_king_salt_98472`).digest("hex");
}

export interface SessionPayload {
  role: "admin";
  iat: number;
  exp: number;
  nonce: string;
}

/**
 * Generate a cryptographically signed HMAC-SHA256 session token.
 * Valid for 24 hours.
 */
export function createSessionToken(): string {
  const payload: SessionPayload = {
    role: "admin",
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
    nonce: crypto.randomBytes(16).toString("hex"),
  };

  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const secret = getSessionSecret();
  const signature = crypto.createHmac("sha256", secret).update(payloadStr).digest("base64url");

  return `${payloadStr}.${signature}`;
}

/**
 * Verify HMAC signature and validate expiration time.
 */
export function verifySessionToken(token: string): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadStr, signature] = parts;
  const secret = getSessionSecret();
  const expectedSignature = crypto.createHmac("sha256", secret).update(payloadStr).digest("base64url");

  const sigA = Buffer.from(signature);
  const sigB = Buffer.from(expectedSignature);

  if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
    return false;
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadStr, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || Date.now() > payload.exp) {
      return false;
    }
    return payload.role === "admin";
  } catch {
    return false;
  }
}

/**
 * Cookie configuration parameters
 */
export const ADMIN_COOKIE_NAME = "sudoku_admin_session";
export const ADMIN_COOKIE_MAX_AGE = 24 * 60 * 60; // 24 hours in seconds

export function parseCookies(request: Request): Record<string, string> {
  const cookieHeader = request.headers.get("cookie") || "";
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const [key, ...val] = trimmed.split("=");
    cookies[key] = decodeURIComponent(val.join("="));
  }
  return cookies;
}

/**
 * Authenticates request via:
 * 1. Secure httpOnly session cookie
 * 2. Authorization Bearer header (Session token or Constant-Time verified admin password)
 */
export function authenticateAdminRequest(request: Request): boolean {
  // 1. Check HTTP-only cookie
  const cookies = parseCookies(request);
  const sessionCookie = cookies[ADMIN_COOKIE_NAME];
  if (sessionCookie && verifySessionToken(sessionCookie)) {
    return true;
  }

  // 2. Check Authorization Bearer header
  const authHeader = request.headers.get("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    const token = authHeader.slice(7).trim();
    if (verifySessionToken(token)) {
      return true;
    }
    if (verifyPassword(token)) {
      return true;
    }
  }

  return false;
}

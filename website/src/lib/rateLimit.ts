/**
 * In-memory sliding rate limiter for brute-force protection and DoS mitigation.
 */

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, RateLimitRecord>();
const apiOperations = new Map<string, RateLimitRecord>();

// Clean up expired records every 10 minutes to prevent memory leak
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of loginAttempts.entries()) {
      if (now > record.resetAt) loginAttempts.delete(key);
    }
    for (const [key, record] of apiOperations.entries()) {
      if (now > record.resetAt) apiOperations.delete(key);
    }
  }, 10 * 60 * 1000);
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const cfConnectingIp = request.headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();
  return "127.0.0.1";
}

const MAX_LOGIN_ATTEMPTS = 5;

function getLoginWindowMs(ip: string): number {
  const isLocal = ip === "127.0.0.1" || ip === "::1" || ip === "localhost";
  if (process.env.NODE_ENV !== "production" || isLocal) {
    return 10 * 1000; // 10 seconds during local development
  }
  return 15 * 60 * 1000; // 15 minutes in production
}

/**
 * Check if the given IP is currently locked out of logging in.
 */
export function checkLoginRateLimit(ip: string): {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record || now > record.resetAt) {
    return { allowed: true, remainingAttempts: MAX_LOGIN_ATTEMPTS };
  }

  if (record.count >= MAX_LOGIN_ATTEMPTS) {
    const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_LOGIN_ATTEMPTS - record.count,
  };
}

/**
 * Record a failed login attempt for the given IP.
 */
export function recordFailedLogin(ip: string): {
  remainingAttempts: number;
  isLockedOut: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = loginAttempts.get(ip);

  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + getLoginWindowMs(ip) });
    return {
      remainingAttempts: MAX_LOGIN_ATTEMPTS - 1,
      isLockedOut: false,
    };
  }

  record.count += 1;
  const isLockedOut = record.count >= MAX_LOGIN_ATTEMPTS;
  const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);

  return {
    remainingAttempts: Math.max(0, MAX_LOGIN_ATTEMPTS - record.count),
    isLockedOut,
    retryAfterSeconds: isLockedOut ? retryAfterSeconds : undefined,
  };
}

/**
 * Clear failed login attempts upon successful authentication.
 */
export function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

const MAX_API_OPERATIONS_PER_MINUTE = 40;
const API_WINDOW_MS = 60 * 1000; // 1 minute

/**
 * General API rate limit to prevent flooding / DoS attacks.
 */
export function checkApiRateLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = apiOperations.get(ip);

  if (!record || now > record.resetAt) {
    apiOperations.set(ip, { count: 1, resetAt: now + API_WINDOW_MS });
    return { allowed: true };
  }

  if (record.count >= MAX_API_OPERATIONS_PER_MINUTE) {
    const retryAfterSeconds = Math.ceil((record.resetAt - now) / 1000);
    return { allowed: false, retryAfterSeconds };
  }

  record.count += 1;
  return { allowed: true };
}

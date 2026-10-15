import { NextResponse } from "next/server";
import {
  verifyPassword,
  createSessionToken,
  ADMIN_COOKIE_NAME,
  ADMIN_COOKIE_MAX_AGE,
} from "@/lib/auth";
import {
  getClientIp,
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginAttempts,
} from "@/lib/rateLimit";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  // 1. Check brute force lockout
  const rateLimitStatus = checkLoginRateLimit(ip);
  if (!rateLimitStatus.allowed) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many failed attempts. Login locked. Please try again in ${rateLimitStatus.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitStatus.retryAfterSeconds || 900),
        },
      }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const password = typeof body.password === "string" ? body.password : "";

    // 2. Constant-time password verification
    const isValid = verifyPassword(password);

    if (!isValid) {
      const failInfo = recordFailedLogin(ip);
      const remainingMsg = failInfo.isLockedOut
        ? `Too many failed attempts. Locked out for ${failInfo.retryAfterSeconds} seconds.`
        : `Invalid admin password. (${failInfo.remainingAttempts} attempts remaining)`;

      return NextResponse.json(
        {
          success: false,
          message: remainingMsg,
        },
        { status: 401 }
      );
    }

    // 3. Authentication succeeded -> Reset rate limiter
    clearLoginAttempts(ip);

    // 4. Generate cryptographically signed HMAC session token
    const token = createSessionToken();

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful",
    });

    // 5. Store session in secure httpOnly cookie (impervious to XSS access)
    response.cookies.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: ADMIN_COOKIE_MAX_AGE,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred during login." },
      { status: 500 }
    );
  }
}

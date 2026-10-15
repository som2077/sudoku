import { NextResponse } from "next/server";
import {
  authenticateAdminRequest,
  ADMIN_COOKIE_NAME,
} from "@/lib/auth";

export async function GET(request: Request) {
  const isAuthenticated = authenticateAdminRequest(request);

  return NextResponse.json({
    success: true,
    authenticated: isAuthenticated,
  });
}

export async function DELETE() {
  const response = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });

  // Securely erase the httpOnly session cookie
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return response;
}

export async function POST() {
  return DELETE();
}

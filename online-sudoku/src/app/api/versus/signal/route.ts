import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Deprecated: Versus real-time communication and matchmaking now run directly
// over high-performance Supabase Realtime WebSockets (broadcast & presence).
export async function POST() {
  return NextResponse.json(
    {
      ok: true,
      message: "Versus real-time communication migrated to Supabase WebSockets.",
    },
    { status: 200 },
  );
}

export async function GET() {
  return NextResponse.json(
    {
      ok: true,
      message: "Versus real-time communication migrated to Supabase WebSockets.",
    },
    { status: 200 },
  );
}

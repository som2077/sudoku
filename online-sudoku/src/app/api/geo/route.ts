import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  // Check headers provided by edge/cloud hosts (Vercel, Cloudflare, etc.)
  const vercelCountry = req.headers.get("x-vercel-ip-country");
  const cfCountry = req.headers.get("cf-ipcountry");
  const xCountry = req.headers.get("x-country-code");

  const code = (vercelCountry || cfCountry || xCountry || "").toUpperCase().trim();
  if (code && code.length === 2 && code !== "XX") {
    return NextResponse.json({ country: code }, { status: 200 });
  }

  return NextResponse.json({ country: null }, { status: 200 });
}

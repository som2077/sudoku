import { NextResponse } from "next/server";

// Legacy client-submitted result endpoint. Results now come from the server-owned
// match state route, which validates every move against the private puzzle solution.
export async function POST() {
  return NextResponse.json({ error: "Use the active online match to record results." }, { status: 410 });
}

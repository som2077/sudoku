import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { allowRate } from "@/lib/security";

export const runtime = "nodejs";

function sanitizeString(str: unknown, maxLen = 200): string {
  if (typeof str !== "string") return "";
  return str
    .replace(/<[^>]*>?/gm, "") // Strip all HTML tags
    .replace(/[\x00-\x1F\x7F]/g, "") // Strip control characters
    .trim()
    .slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting: Max 15 chat messages per minute per IP
    if (!allowRate(req, "chat-send", 15, 60 * 1000)) {
      return NextResponse.json(
        { error: "Slow down! You are sending messages too quickly." },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const {
      playerId,
      username: rawUsername,
      countryCode: rawCountry,
      message: rawMessage,
    } = body;

    if (!playerId || typeof playerId !== "string" || playerId.length > 64) {
      return NextResponse.json(
        { error: "Invalid player identity" },
        { status: 400 },
      );
    }

    const message = sanitizeString(rawMessage, 200);
    if (!message || message.length < 1) {
      return NextResponse.json(
        { error: "Message cannot be empty or contain only HTML tags." },
        { status: 400 },
      );
    }

    const username = sanitizeString(rawUsername, 24) || "Guest";
    const countryCode =
      typeof rawCountry === "string" && /^[A-Z]{2}$/i.test(rawCountry.trim())
        ? rawCountry.trim().toUpperCase()
        : "UN";

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Chat service unavailable" },
        { status: 503 },
      );
    }

    // 2. Upsert player profile with clean username
    await supabase.from("profiles").upsert(
      {
        id: playerId,
        username,
        country_code: countryCode,
      },
      { onConflict: "id" },
    );

    // 3. Insert sanitized message
    const { data, error } = await supabase
      .from("global_messages")
      .insert({
        player_id: playerId,
        message,
      })
      .select("id, player_id, message, created_at")
      .single();

    if (error) {
      console.error("Chat insert error:", error.message);
      return NextResponse.json(
        { error: "Failed to send message" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      message: {
        id: data.id,
        player_id: data.player_id,
        message: data.message,
        created_at: data.created_at,
        username,
        country_code: countryCode,
      },
    });
  } catch (err) {
    console.error("Chat API Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET() {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ messages: [] }, { status: 200 });
    }

    const { data, error } = await supabase
      .from("global_messages")
      .select(
        "id, player_id, message, created_at, profiles(username, country_code)",
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Chat fetch error:", error.message);
      return NextResponse.json({ messages: [] }, { status: 500 });
    }

    const formatted = (data || []).map((msg: Record<string, unknown>) => {
      const profile = msg.profiles as Record<string, unknown> | undefined;
      return {
        id: msg.id,
        player_id: msg.player_id,
        message: msg.message,
        created_at: msg.created_at,
        username: profile?.username || "Guest",
        country_code: profile?.country_code || "UN",
      };
    });

    return NextResponse.json({ messages: formatted });
  } catch (err) {
    console.error("Chat GET Error:", err);
    return NextResponse.json({ messages: [] }, { status: 500 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { allowRate, validInteger } from "@/lib/security";

export const runtime = "nodejs";

// Sanitize string to prevent XSS / tag injection
function sanitizeText(str: unknown, maxLen = 25): string {
  if (typeof str !== "string") return "";
  return str
    .replace(/[<>'"&]/g, "")
    .replace(/[\x00-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limiting: Max 10 score submissions per minute per IP
    if (!allowRate(req, "score-submit", 10, 60 * 1000)) {
      return NextResponse.json(
        { error: "Too many submissions. Please slow down." },
        { status: 429 },
      );
    }

    // 2. Parse request body
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const {
      playerId,
      username: rawUsername,
      countryCode: rawCountry,
      difficulty,
      timeSeconds,
      mistakes = 0,
      hintsUsed = 0,
    } = body;

    // 3. Strict Input Validation
    if (!playerId || typeof playerId !== "string" || playerId.length > 64) {
      return NextResponse.json({ error: "Invalid player ID" }, { status: 400 });
    }

    const username = sanitizeText(rawUsername, 24) || "Player";
    const countryCode =
      typeof rawCountry === "string" && /^[A-Z]{2}$/i.test(rawCountry.trim())
        ? rawCountry.trim().toUpperCase()
        : "UN";

    const allowedDifficulties = ["easy", "medium", "hard"];
    if (!allowedDifficulties.includes(difficulty)) {
      return NextResponse.json(
        { error: "Invalid difficulty" },
        { status: 400 },
      );
    }

    if (!validInteger(timeSeconds, 5, 86400)) {
      return NextResponse.json(
        { error: "Invalid completion time" },
        { status: 400 },
      );
    }

    const safeMistakes = validInteger(mistakes, 0, 10) ? mistakes : 0;
    const safeHints = validInteger(hintsUsed, 0, 10) ? hintsUsed : 0;

    // 4. Server-Side Score Computation (Zero Trust: Never accept client score)
    const baseScore =
      difficulty === "hard" ? 3000 : difficulty === "medium" ? 2000 : 1000;
    const calculatedScore = Math.max(
      10,
      baseScore - timeSeconds * 2 - safeMistakes * 50 - safeHints * 100,
    );

    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Database not configured" },
        { status: 503 },
      );
    }

    // 5. Ensure profile exists (Upsert with sanitized username & country)
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: playerId,
        username,
        country_code: countryCode,
      },
      { onConflict: "id" },
    );

    if (profileError) {
      console.warn("Could not upsert profile:", profileError.message);
    }

    // 6. Insert verified score
    const { data: scoreRecord, error: scoreError } = await supabase
      .from("scores")
      .insert({
        player_id: playerId,
        difficulty,
        time_seconds: timeSeconds,
        score: calculatedScore,
      })
      .select("id, score, created_at")
      .single();

    if (scoreError) {
      console.error("Score insertion error:", scoreError.message);
      return NextResponse.json(
        { error: "Could not record score" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      score: calculatedScore,
      id: scoreRecord?.id,
    });
  } catch (err) {
    console.error("Scores API Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ entries: [] }, { status: 200 });
    }

    const { searchParams } = new URL(req.url);
    const timeframe = searchParams.get("timeframe") || "today";

    let query = supabase
      .from("scores")
      .select(
        "id, difficulty, time_seconds, score, created_at, profiles(username, country_code)",
      )
      .lte("score", 3500) // Anti-tamper bounds
      .gte("time_seconds", 5)
      .order("score", { ascending: false })
      .order("time_seconds", { ascending: true })
      .limit(50);

    if (timeframe === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query = query.gte("created_at", today.toISOString());
    } else if (timeframe === "week") {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      query = query.gte("created_at", lastWeek.toISOString());
    }

    const { data, error } = await query;
    if (error) {
      console.error("Leaderboard query error:", error.message);
      return NextResponse.json({ entries: [] }, { status: 500 });
    }

    const formatted = (data || []).map(
      (entry: Record<string, unknown>, idx: number) => {
        const profile = entry.profiles as Record<string, unknown> | undefined;
        return {
          id: entry.id,
          username: profile?.username || "Player",
          country_code: profile?.country_code || "UN",
          difficulty: entry.difficulty,
          time_seconds: entry.time_seconds,
          score: entry.score,
          created_at: entry.created_at,
          rank: idx + 1,
        };
      },
    );

    return NextResponse.json(
      { entries: formatted },
      {
        headers: {
          "Cache-Control": "public, s-maxage=15, stale-while-revalidate=45",
        },
      },
    );
  } catch (err) {
    console.error("Leaderboard fetch error:", err);
    return NextResponse.json({ entries: [] }, { status: 500 });
  }
}

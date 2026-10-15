import { create } from "zustand";
import { getSupabaseClient } from "@/lib/supabaseClient";

export interface LeaderboardEntry {
  id: string;
  username: string;
  country_code: string;
  difficulty: string;
  time_seconds: number;
  score: number;
  created_at: string;
}

interface LeaderboardStore {
  entries: LeaderboardEntry[];
  isLoading: boolean;
  timeframe: "today" | "week" | "all_time";
  setTimeframe: (timeframe: "today" | "week" | "all_time") => void;
  fetchLeaderboard: () => Promise<void>;
}

export const useLeaderboardStore = create<LeaderboardStore>((set, get) => ({
  entries: [],
  isLoading: false,
  timeframe: "today",

  setTimeframe: (timeframe) => {
    set({ timeframe });
    get().fetchLeaderboard();
  },

  fetchLeaderboard: async () => {
    set({ isLoading: true });
    const timeframe = get().timeframe;

    try {
      const res = await fetch(`/api/scores?timeframe=${timeframe}`);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.entries)) {
          set({ entries: data.entries, isLoading: false });
          return;
        }
      }
    } catch {}

    const supabase = getSupabaseClient();
    let query = supabase
      .from("scores")
      .select(
        "id, difficulty, time_seconds, score, created_at, profiles(username, country_code)",
      )
      .lte("score", 3500)
      .gte("time_seconds", 5)
      .order("score", { ascending: false })
      .limit(50);

    // Apply timeframe filter
    if (timeframe === "today") {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      query = query.gte("created_at", today.toISOString());
    } else if (timeframe === "week") {
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      query = query.gte("created_at", lastWeek.toISOString());
    }

    const { data } = await query;

    if (data) {
      const formattedEntries = data.map((entry: Record<string, unknown>) => {
        const profile = entry.profiles as Record<string, unknown> | undefined;
        return {
          id: entry.id as string,
          username: (profile?.username as string) || "Guest",
          country_code: (profile?.country_code as string) || "UN",
          difficulty: entry.difficulty as string,
          time_seconds: entry.time_seconds as number,
          score: entry.score as number,
          created_at: entry.created_at as string,
        };
      });
      set({ entries: formattedEntries });
    }

    set({ isLoading: false });
  },
}));

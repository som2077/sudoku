import { create } from "zustand";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { getPlayerProfile } from "@/lib/playerProfile";
import { v4 as uuidv4 } from "uuid";

export interface ChatMessage {
  id: string;
  player_id: string;
  username: string;
  country_code: string;
  message: string;
  created_at: string;
}

interface ChatStore {
  messages: ChatMessage[];
  isConnected: boolean;
  connect: () => void;
  sendMessage: (message: string) => Promise<void>;
  disconnect: () => void;
}

export const useChatStore = create<ChatStore>((set) => {
  let channel: unknown = null;
  let isConnecting = false;

  return {
    messages: [],
    isConnected: false,

    connect: async () => {
      if (channel || isConnecting) return; // already connected or connecting
      isConnecting = true;
      const supabase = getSupabaseClient();

      try {
        // Fetch last 50 messages
        const { data } = await supabase
          .from("global_messages")
          .select(
            "id, player_id, message, created_at, profiles(username, country_code)",
          )
          .order("created_at", { ascending: false })
          .limit(50);

        if (data) {
          const formattedMessages = data
            .map((msg: Record<string, unknown>) => {
              const profile = msg.profiles as
                Record<string, unknown> | undefined;
              return {
                id: msg.id as string,
                player_id: msg.player_id as string,
                message: msg.message as string,
                created_at: msg.created_at as string,
                username: (profile?.username as string) || "Guest",
                country_code: (profile?.country_code as string) || "UN",
              };
            })
            .reverse();

          set({ messages: formattedMessages });
        }

        // Connect to Realtime
        channel = supabase
          .channel("global_chat")
          .on(
            "postgres_changes",
            { event: "INSERT", schema: "public", table: "global_messages" },
            async (payload: Record<string, unknown>) => {
              const newMsg = payload.new as Record<string, unknown>;
              // Fetch profile for the new message
              const { data: profile } = await supabase
                .from("profiles")
                .select("username, country_code")
                .eq("id", newMsg.player_id)
                .single();

              const fullMsg: ChatMessage = {
                id: String(newMsg.id ?? ""),
                player_id: String(newMsg.player_id ?? ""),
                message: String(newMsg.message ?? ""),
                created_at: String(
                  newMsg.created_at ?? new Date().toISOString(),
                ),
                username: profile?.username || "Guest",
                country_code: profile?.country_code || "UN",
              };

              set((state) => ({
                messages: [...state.messages, fullMsg].slice(-100),
              }));
            },
          )
          .subscribe((status: string) => {
            if (status === "SUBSCRIBED") {
              set({ isConnected: true });
            }
          });
      } finally {
        isConnecting = false;
      }
    },

    sendMessage: async (message: string) => {
      if (!message.trim()) return;
      let profile = getPlayerProfile();

      // If profile doesn't exist, create a temporary one for chat
      if (!profile) {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        profile = {
          id: uuidv4(),
          username: `Player_${randomNum}`,
          countryCode: "UN",
          countryName: "Unknown",
          avatarSeed: String(randomNum),
        };
      }

      try {
        await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            playerId: profile.id,
            username: profile.username || "Guest",
            countryCode: profile.countryCode || "UN",
            message: message.trim(),
          }),
        });
      } catch (err) {
        console.error("Failed to send chat message:", err);
      }
    },

    disconnect: () => {
      if (channel) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        getSupabaseClient().removeChannel(channel as any);
        channel = null;
        set({ isConnected: false });
      }
    },
  };
});

import { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { VersusBroadcastEvent, VersusPlayer } from "./types";

export interface RealtimeVersusCallbacks {
  onEvent: (event: VersusBroadcastEvent) => void;
  onPeerJoin?: (player: VersusPlayer) => void;
  onPeerLeave?: (playerId: string) => void;
  onStatusChange?: (
    status: "connected" | "connecting" | "disconnected",
  ) => void;
}

export class VersusRealtimeManager {
  private channel: RealtimeChannel | null = null;
  private localChannel: BroadcastChannel | null = null;
  private roomCode: string;
  private currentPlayer: VersusPlayer;
  private callbacks: RealtimeVersusCallbacks;
  private isSubscribed: boolean = false;
  private knownPeers: Map<string, VersusPlayer> = new Map();
  private processedEventIds: Set<string> = new Set();
  private pendingEvents: VersusBroadcastEvent[] = [];

  constructor(
    roomCode: string,
    currentPlayer: VersusPlayer,
    callbacks: RealtimeVersusCallbacks,
  ) {
    this.roomCode = roomCode.toUpperCase().trim();
    this.currentPlayer = currentPlayer;
    this.callbacks = callbacks;
  }

  public connect(): void {
    this.callbacks.onStatusChange?.("connecting");

    // 1. Same-Browser BroadcastChannel mirror (for instant local multi-tab testing)
    const channelName = `versus_room_${this.roomCode.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        this.localChannel = new BroadcastChannel(channelName);
        this.localChannel.onmessage = ({ data }) => {
          if (!data || data.senderId === this.currentPlayer.id) return;
          if (data.type === "join" && data.player) {
            this.knownPeers.set(data.player.id, data.player);
            this.callbacks.onPeerJoin?.(data.player);
            // Bidirectional greeting: respond with our own presence so the new peer knows us immediately
            try {
              this.localChannel?.postMessage({
                type: "peer_ack",
                senderId: this.currentPlayer.id,
                player: this.currentPlayer,
              });
            } catch {}
          } else if (data.type === "peer_ack" && data.player) {
            this.knownPeers.set(data.player.id, data.player);
            this.callbacks.onPeerJoin?.(data.player);
          } else if (data.type === "leave" && data.playerId) {
            this.knownPeers.delete(data.playerId);
            this.callbacks.onPeerLeave?.(data.playerId);
          } else if (data.type === "event" && data.event) {
            if (data.eventId) {
              if (this.processedEventIds.has(data.eventId)) return;
              this.processedEventIds.add(data.eventId);
            }
            this.callbacks.onEvent(data.event);
          }
        };
        this.localChannel.postMessage({
          type: "join",
          senderId: this.currentPlayer.id,
          player: this.currentPlayer,
        });
      } catch (err) {
        console.warn("BroadcastChannel initialization skipped:", err);
      }
    }

    // 2. Supabase Realtime High-Performance WebSocket Channel
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.warn(
        "Supabase client unavailable. Falling back to local channel.",
      );
      this.callbacks.onStatusChange?.("connected");
      return;
    }

    this.channel = supabase.channel(channelName, {
      config: {
        broadcast: { ack: false, self: false },
        presence: { key: this.currentPlayer.id },
      },
    });

    // Listen for real-time game actions
    this.channel.on("broadcast", { event: "versus_action" }, ({ payload }) => {
      if (!payload) return;
      const { event, eventId, senderId } = payload as {
        event: VersusBroadcastEvent;
        eventId?: string;
        senderId?: string;
      };

      if (senderId === this.currentPlayer.id) return;

      // Deduplicate if eventId already processed
      if (eventId) {
        if (this.processedEventIds.has(eventId)) return;
        this.processedEventIds.add(eventId);
        if (this.processedEventIds.size > 200) {
          const first = this.processedEventIds.values().next().value;
          if (first) this.processedEventIds.delete(first);
        }
      }

      if (event) {
        this.callbacks.onEvent(event);
      }
    });

    // Track active players via Realtime Presence
    this.channel
      .on("presence", { event: "sync" }, () => {
        if (!this.channel) return;
        const presenceState = this.channel.presenceState();
        const activePeerIds = new Set<string>();

        Object.keys(presenceState).forEach((key) => {
          if (key !== this.currentPlayer.id) {
            activePeerIds.add(key);
            const presences = presenceState[key] as unknown as {
              player?: VersusPlayer;
            }[];
            if (presences && presences.length > 0 && presences[0].player) {
              const peer = presences[0].player;
              this.knownPeers.set(peer.id, peer);
              this.callbacks.onPeerJoin?.(peer);
            }
          }
        });

        // Detect disconnected peers only when presence state is populated
        if (activePeerIds.size > 0) {
          for (const [peerId] of this.knownPeers.entries()) {
            if (!activePeerIds.has(peerId)) {
              this.knownPeers.delete(peerId);
              this.callbacks.onPeerLeave?.(peerId);
            }
          }
        }
      })
      .on("presence", { event: "join" }, ({ newPresences }) => {
        if (Array.isArray(newPresences)) {
          newPresences.forEach((p) => {
            const presence = p as unknown as { player?: VersusPlayer };
            if (
              presence.player &&
              presence.player.id !== this.currentPlayer.id
            ) {
              this.knownPeers.set(presence.player.id, presence.player);
              this.callbacks.onPeerJoin?.(presence.player);
            }
          });
        }
      })
      .on("presence", { event: "leave" }, ({ leftPresences }) => {
        if (Array.isArray(leftPresences)) {
          leftPresences.forEach((p) => {
            const presence = p as unknown as { player?: VersusPlayer };
            if (
              presence.player &&
              presence.player.id !== this.currentPlayer.id
            ) {
              this.knownPeers.delete(presence.player.id);
              this.callbacks.onPeerLeave?.(presence.player.id);
            }
          });
        }
      });

    this.channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        this.isSubscribed = true;
        this.callbacks.onStatusChange?.("connected");

        // Track our presence in the room
        try {
          await this.channel?.track({
            player: this.currentPlayer,
            joinedAt: Date.now(),
          });
        } catch (err) {
          console.warn("Realtime track error:", err);
        }

        // Flush any buffered pending events
        const queued = [...this.pendingEvents];
        this.pendingEvents = [];
        for (const ev of queued) {
          this.sendEvent(ev);
        }

        // Broadcast join to any listening peer
        this.sendEvent({
          type: "player_join",
          player: this.currentPlayer,
        });
      } else if (
        status === "CLOSED" ||
        status === "CHANNEL_ERROR" ||
        status === "TIMED_OUT"
      ) {
        this.isSubscribed = false;
        this.callbacks.onStatusChange?.("disconnected");
      }
    });
  }

  public sendEvent(event: VersusBroadcastEvent): void {
    const eventId = `ev_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // 1. Broadcast locally for same-browser testing
    try {
      this.localChannel?.postMessage({
        type: "event",
        senderId: this.currentPlayer.id,
        event,
        eventId,
      });
    } catch {}

    // 2. Send via Supabase Realtime WebSocket Channel
    if (this.channel && this.isSubscribed) {
      void this.channel
        .send({
          type: "broadcast",
          event: "versus_action",
          payload: {
            event,
            eventId,
            senderId: this.currentPlayer.id,
          },
        })
        .catch(() => {});
    } else {
      // Buffer until channel finishes connecting
      this.pendingEvents.push(event);
    }
  }

  public updatePresence(player: Partial<VersusPlayer>): void {
    this.currentPlayer = { ...this.currentPlayer, ...player };

    try {
      this.localChannel?.postMessage({
        type: "join",
        senderId: this.currentPlayer.id,
        player: this.currentPlayer,
      });
    } catch {}

    if (this.channel && this.isSubscribed) {
      this.channel.track({
        player: this.currentPlayer,
        updatedAt: Date.now(),
      });
    }
  }

  public disconnect(): void {
    try {
      this.localChannel?.postMessage({
        type: "leave",
        senderId: this.currentPlayer.id,
        playerId: this.currentPlayer.id,
      });
      this.localChannel?.close();
      this.localChannel = null;
    } catch {}

    if (this.channel) {
      const supabase = getSupabaseClient();
      this.channel.untrack();
      if (supabase) {
        supabase.removeChannel(this.channel);
      }
      this.channel = null;
      this.isSubscribed = false;
    }

    this.callbacks.onStatusChange?.("disconnected");
  }
}

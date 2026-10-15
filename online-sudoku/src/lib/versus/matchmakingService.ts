import { RealtimeChannel } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { Difficulty } from "@/lib/sudokuEngine";

export interface QueuedPlayer {
  id: string;
  username: string;
  countryCode: string;
  countryName: string;
  avatarSeed: string;
  difficulty: Difficulty;
  queuedAt: number;
}

export interface MatchFoundResult {
  roomCode: string;
  isHost: boolean;
  difficulty: Difficulty;
  opponent: QueuedPlayer;
}

interface MatchOfferPayload {
  roomCode: string;
  hostId: string;
  guestId: string;
  difficulty: Difficulty;
  host: QueuedPlayer;
  guest: QueuedPlayer;
}

export class MatchmakingQueue {
  private channel: RealtimeChannel | null = null;
  private localChannel: BroadcastChannel | null = null;
  private myPlayer: QueuedPlayer;
  private onMatchFound: (result: MatchFoundResult) => void;
  private isMatched: boolean = false;
  private knownLocalPeers: Map<string, QueuedPlayer> = new Map();
  private pairingInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    player: QueuedPlayer,
    onMatchFound: (result: MatchFoundResult) => void,
  ) {
    this.myPlayer = player;
    this.onMatchFound = onMatchFound;
  }

  public join(): void {
    const channelName = "versus_matchmaking_pool";

    // 1. Same-Browser BroadcastChannel mirror (for instant local multi-tab / dual-window matchmaking)
    if (typeof BroadcastChannel !== "undefined") {
      try {
        this.localChannel = new BroadcastChannel("versus_mm_pool");
        this.localChannel.onmessage = ({ data }) => {
          if (!data || data.senderId === this.myPlayer.id || this.isMatched)
            return;

          if (data.type === "queue_presence" && data.player) {
            this.knownLocalPeers.set(data.player.id, data.player);
            // Respond with our presence so the new peer knows us too
            try {
              this.localChannel?.postMessage({
                type: "queue_ack",
                senderId: this.myPlayer.id,
                player: this.myPlayer,
              });
            } catch {}
            this.tryPairing();
          } else if (data.type === "queue_ack" && data.player) {
            this.knownLocalPeers.set(data.player.id, data.player);
            this.tryPairing();
          } else if (data.type === "match_offer" && data.payload) {
            const offer = data.payload as MatchOfferPayload;
            if (offer.guestId === this.myPlayer.id) {
              this.acceptMatchAsGuest(offer);
            }
          } else if (
            data.type === "match_ack" &&
            data.hostId === this.myPlayer.id
          ) {
            // Guest acknowledged match locally
            if (this.isMatched) return;
          } else if (data.type === "queue_leave" && data.playerId) {
            this.knownLocalPeers.delete(data.playerId);
          }
        };

        // Broadcast our arrival to local tabs
        this.localChannel.postMessage({
          type: "queue_presence",
          senderId: this.myPlayer.id,
          player: this.myPlayer,
        });
      } catch (err) {
        console.warn("Matchmaking BroadcastChannel skipped:", err);
      }
    }

    // 2. Supabase Realtime High-Performance WebSocket Channel
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.warn(
        "Supabase client unavailable. Falling back to local matchmaking.",
      );
      return;
    }

    this.channel = supabase.channel(channelName, {
      config: {
        broadcast: { ack: false, self: false },
        presence: { key: this.myPlayer.id },
      },
    });

    // Listen for broadcast match offers directed to me
    this.channel.on("broadcast", { event: "match_offer" }, ({ payload }) => {
      if (this.isMatched || !payload) return;
      const offer = payload as MatchOfferPayload;
      if (offer.guestId === this.myPlayer.id) {
        this.acceptMatchAsGuest(offer);
      }
    });

    // Listen for guest acknowledgments
    this.channel.on("broadcast", { event: "match_ack" }, ({ payload }) => {
      if (!payload) return;
      const { hostId } = payload as { hostId: string; guestId: string };
      if (hostId === this.myPlayer.id && !this.isMatched) {
        // Guest confirmed receipt
      }
    });

    // On presence sync or join, evaluate waiting pool
    this.channel.on("presence", { event: "sync" }, () => this.tryPairing());
    this.channel.on("presence", { event: "join" }, () => this.tryPairing());

    // Continuous heartbeat pulse to guarantee pairing even if individual WebSocket presence events arrive late
    this.pairingInterval = setInterval(() => {
      this.tryPairing();
    }, 600);

    this.channel.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await this.channel?.track({
          player: this.myPlayer,
          queuedAt: this.myPlayer.queuedAt,
          status: "waiting",
        });
        this.tryPairing();
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        console.warn("Matchmaking channel status:", status);
      }
    });
  }

  private acceptMatchAsGuest(offer: MatchOfferPayload): void {
    if (this.isMatched) return;
    this.isMatched = true;

    // Send ACK back to host over both transport channels
    try {
      this.localChannel?.postMessage({
        type: "match_ack",
        senderId: this.myPlayer.id,
        hostId: offer.hostId,
        guestId: this.myPlayer.id,
      });
    } catch {}

    try {
      void this.channel?.send({
        type: "broadcast",
        event: "match_ack",
        payload: {
          hostId: offer.hostId,
          guestId: this.myPlayer.id,
        },
      });
    } catch {}

    this.leave();

    this.onMatchFound({
      roomCode: offer.roomCode,
      isHost: false,
      difficulty: offer.difficulty || this.myPlayer.difficulty,
      opponent: offer.host,
    });
  }

  private tryPairing(): void {
    if (this.isMatched) return;

    const allQueued: QueuedPlayer[] = [];
    const seenIds = new Set<string>();

    // 1. Gather players from Supabase Presence
    if (this.channel) {
      const state = this.channel.presenceState();
      Object.keys(state).forEach((key) => {
        const items = state[key] as unknown as {
          player?: QueuedPlayer;
          status?: string;
          matchedGuestId?: string;
          matchOffer?: MatchOfferPayload;
        }[];
        if (items && items.length > 0) {
          const item = items[0];

          // If another host has already matched with me via presence
          if (
            item.matchedGuestId === this.myPlayer.id &&
            item.matchOffer &&
            !this.isMatched
          ) {
            this.acceptMatchAsGuest(item.matchOffer);
            return;
          }

          if (item.player && item.status !== "matched") {
            if (!seenIds.has(item.player.id)) {
              seenIds.add(item.player.id);
              allQueued.push(item.player);
            }
          }
        }
      });
    }

    if (this.isMatched) return;

    // 2. Add any local known peers from BroadcastChannel
    for (const [id, peer] of this.knownLocalPeers.entries()) {
      if (!seenIds.has(id)) {
        seenIds.add(id);
        allQueued.push(peer);
      }
    }

    // Filter out ourselves
    const others = allQueued.filter((p) => p.id !== this.myPlayer.id);
    if (others.length === 0) return;

    // Prioritize exact difficulty match, otherwise match with longest waiting player in queue
    const exactMatch = others.find(
      (p) => p.difficulty === this.myPlayer.difficulty,
    );
    const opponent =
      exactMatch || others.sort((a, b) => a.queuedAt - b.queuedAt)[0];

    // Deterministic tie-breaker: player with earlier queuedAt (or smaller ID) acts as Host
    const iAmHost =
      this.myPlayer.queuedAt < opponent.queuedAt ||
      (this.myPlayer.queuedAt === opponent.queuedAt &&
        this.myPlayer.id < opponent.id);

    // Negotiated difficulty: exact match if both agree, otherwise Host's preferred difficulty
    const matchDifficulty = exactMatch
      ? exactMatch.difficulty
      : iAmHost
        ? this.myPlayer.difficulty
        : opponent.difficulty;

    if (iAmHost) {
      this.isMatched = true;
      const roomCode = `QM-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`;

      const payload: MatchOfferPayload = {
        roomCode,
        hostId: this.myPlayer.id,
        guestId: opponent.id,
        difficulty: matchDifficulty,
        host: this.myPlayer,
        guest: opponent,
      };

      // 1. Update presence to matched so other clients see it
      void this.channel?.track({
        player: this.myPlayer,
        queuedAt: this.myPlayer.queuedAt,
        status: "matched",
        matchedGuestId: opponent.id,
        matchedRoomCode: roomCode,
        matchOffer: payload,
      });

      // 2. Broadcast offer locally to other browser tabs
      try {
        this.localChannel?.postMessage({
          type: "match_offer",
          senderId: this.myPlayer.id,
          payload,
        });
      } catch {}

      // 3. Multi-pulse broadcast offer over Supabase WebSockets (at 0ms, 100ms, 220ms, 380ms)
      const sendOffer = () => {
        void this.channel?.send({
          type: "broadcast",
          event: "match_offer",
          payload,
        });
      };

      sendOffer();
      const r1 = setTimeout(sendOffer, 100);
      const r2 = setTimeout(sendOffer, 220);
      const r3 = setTimeout(sendOffer, 380);

      // Transition host cleanly after 520ms buffer so Guest has safely received offer
      setTimeout(() => {
        clearTimeout(r1);
        clearTimeout(r2);
        clearTimeout(r3);
        this.leave();
        this.onMatchFound({
          roomCode,
          isHost: true,
          difficulty: matchDifficulty,
          opponent,
        });
      }, 520);
    }
  }

  public leave(): void {
    if (this.pairingInterval) {
      clearInterval(this.pairingInterval);
      this.pairingInterval = null;
    }

    try {
      this.localChannel?.postMessage({
        type: "queue_leave",
        senderId: this.myPlayer.id,
        playerId: this.myPlayer.id,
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
    }
  }
}

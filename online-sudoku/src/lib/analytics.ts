import {
  trackEvent as mixpanelTrack,
  identifyUser as mixpanelIdentifyUser,
  setUserProperties as mixpanelSetUserProperties,
  incrementUserProperties as mixpanelIncrementUserProperties,
  isMixpanelConfigured,
} from "@/lib/mixpanel";
import mixpanel from "@/lib/mixpanel";
import { trackGAEvent, setGAUserId, setGAUserProperties } from "@/lib/gtag";

type AnalyticsProperties = Record<
  string,
  string | number | boolean | null | undefined
>;

/** Sends custom product events to Mixpanel and Google Analytics. */
export function trackEvent(
  name: string,
  properties?: AnalyticsProperties,
): void {
  if (typeof window === "undefined") return;

  try {
    mixpanelTrack(name, properties);
  } catch {
    // Analytics must never interrupt gameplay.
  }

  try {
    const gaEventName = name.toLowerCase().replace(/[\s-]+/g, "_");
    trackGAEvent(gaEventName, properties ?? undefined);
  } catch {
    // Analytics must never interrupt gameplay.
  }
}

export const analytics = {
  track(eventName: string, properties?: AnalyticsProperties) {
    trackEvent(eventName, properties);
  },

  trackFeature(featureName: string, properties?: AnalyticsProperties) {
    this.track("feature_used", {
      feature: featureName,
      timestamp: new Date().toISOString(),
      ...properties,
    });
  },

  trackGameStarted(
    difficulty: string,
    gameMode: "classic" | "daily" | "versus" = "classic",
    metadata?: AnalyticsProperties,
  ) {
    this.track("game_started", {
      difficulty,
      game_mode: gameMode,
      ...metadata,
    });
    mixpanelIncrementUserProperties({ total_games_started: 1 });
  },

  trackGameAction(
    action:
      | "hint"
      | "undo"
      | "erase"
      | "pencil_mode"
      | "fast_pencil"
      | "autofill_notes"
      | "digit_input"
      | "difficulty_change"
      | "new_game"
      | "restart",
    metadata?: AnalyticsProperties,
  ) {
    this.track("game_action", { action, ...metadata });
    if (action === "hint") {
      mixpanelIncrementUserProperties({ total_hints_used: 1 });
    }
  },

  trackGameFailed(
    difficulty: string,
    timeSeconds: number,
    mistakes: number,
    hintsUsed: number,
    metadata?: AnalyticsProperties,
  ) {
    this.track("game_failed", {
      difficulty,
      time_seconds: timeSeconds,
      mistakes,
      hints_used: hintsUsed,
      ...metadata,
    });
    mixpanelIncrementUserProperties({
      games_played: 1,
      games_lost: 1,
    });
  },

  trackGameRestarted(difficulty: string, timeSeconds: number) {
    this.track("game_restarted", {
      difficulty,
      time_seconds: timeSeconds,
    });
  },

  async trackGameCompleted(
    difficulty: string,
    timeSeconds: number,
    mistakes: number,
    hintsUsed: number,
  ) {
    this.track("game_completed", {
      difficulty,
      time_seconds: timeSeconds,
      mistakes,
      hints_used: hintsUsed,
    });

    // Profile counters increment
    mixpanelIncrementUserProperties({
      games_played: 1,
      games_won: 1,
      total_time_played_seconds: timeSeconds,
    });

    // Submitting score securely to Leaderboard API
    if (typeof window !== "undefined") {
      try {
        const { getPlayerProfile } = await import("@/lib/playerProfile");
        const profile = getPlayerProfile();

        if (profile) {
          await fetch("/api/scores", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              playerId: profile.id,
              username: profile.username,
              countryCode: profile.countryCode,
              difficulty,
              timeSeconds,
              mistakes,
              hintsUsed,
            }),
          });
        }
      } catch (err) {
        console.error("Failed to submit score", err);
      }
    }
  },

  trackVersus(
    action: "create_room" | "join_room" | "game_start" | "game_end",
    details?: AnalyticsProperties,
  ) {
    this.track("versus_mode", { action, ...details });
  },

  trackVersusMatchStarted(
    roomId: string,
    opponentType: "real_player" | "bot",
    difficulty: string,
  ) {
    this.track("versus_match_started", {
      room_id: roomId,
      opponent_type: opponentType,
      difficulty,
    });
    mixpanelIncrementUserProperties({ versus_matches_played: 1 });
  },

  trackVersusMatchEnded(
    result: "win" | "loss" | "draw",
    timeSeconds: number,
    opponentType: string,
    details?: AnalyticsProperties,
  ) {
    this.track("versus_match_ended", {
      result,
      time_seconds: timeSeconds,
      opponent_type: opponentType,
      ...details,
    });
    if (result === "win") {
      mixpanelIncrementUserProperties({ versus_wins: 1 });
    } else if (result === "loss") {
      mixpanelIncrementUserProperties({ versus_losses: 1 });
    }
  },

  trackDailyChallengeCompleted(
    challengeDate: string,
    timeSeconds: number,
    streakCount: number,
  ) {
    this.track("daily_challenge_completed", {
      challenge_date: challengeDate,
      time_seconds: timeSeconds,
      current_streak: streakCount,
    });
    mixpanelSetUserProperties({ current_daily_streak: streakCount });
  },

  trackAdReward(
    action: "viewed" | "completed",
    rewardType: string,
    metadata?: AnalyticsProperties,
  ) {
    if (action === "viewed") {
      this.track("ad_reward_viewed", { reward_type: rewardType, ...metadata });
    } else {
      this.track("ad_reward_completed", {
        reward_type: rewardType,
        ...metadata,
      });
      mixpanelIncrementUserProperties({ rewarded_ads_watched: 1 });
    }
  },

  trackSettingsChanged(settingName: string, newValue: unknown) {
    this.track("settings_changed", {
      setting: settingName,
      value: String(newValue),
    });
  },

  trackChatMessage(hasEmoji: boolean, length: number) {
    this.track("chat_message_sent", {
      has_emoji: hasEmoji,
      length,
    });
    mixpanelIncrementUserProperties({ chat_messages_sent: 1 });
  },

  trackVersusChatMessage(props: {
    messageType: "text" | "quick_reaction";
    hasEmoji: boolean;
    length: number;
    opponentIsBot: boolean;
  }) {
    this.track("versus_chat_message_sent", {
      message_type: props.messageType,
      has_emoji: props.hasEmoji,
      length: props.length,
      opponent_is_bot: props.opponentIsBot,
    });
    mixpanelIncrementUserProperties({ versus_chat_messages_sent: 1 });
  },

  identifyUser(userId: string, userTraits?: AnalyticsProperties) {
    mixpanelIdentifyUser(userId, userTraits);
    setGAUserId(userId);
    if (userTraits) {
      setGAUserProperties(userTraits);
    }
  },

  setUserProperties(userTraits: AnalyticsProperties) {
    mixpanelSetUserProperties(userTraits);
    setGAUserProperties(userTraits);
  },

  incrementUser(counters: Record<string, number>) {
    mixpanelIncrementUserProperties(counters);
  },

  resetUser() {
    if (typeof window !== "undefined" && isMixpanelConfigured) {
      try {
        mixpanel.reset();
      } catch {}
    }
  },
};

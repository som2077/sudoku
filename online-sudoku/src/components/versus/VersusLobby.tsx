"use client";

import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useVersusStore } from "@/store/useVersusStore";
import { Difficulty } from "@/lib/sudokuEngine";
import {
  Swords,
  Users,
  Bot,
  Zap,
  Copy,
  Check,
  Share2,
  Play,
  Sparkles,
  Edit2,
  LogOut,
} from "lucide-react";
import {
  getCountryFlag,
  getPlayerProfile,
  savePlayerProfile,
  subscribePlayerProfile,
  PlayerProfile,
} from "@/lib/playerProfile";
import { soundEffects } from "@/lib/soundEffects";
import { analytics } from "@/lib/analytics";
import { ensureOnlineSession } from "@/lib/onlineSession";
import { MatchmakingQueue } from "@/lib/versus/matchmakingService";
import { VersusPlayer } from "@/lib/versus/types";

const DEFAULT_LOBBY_PROFILE: PlayerProfile = {
  username: "SudokuPlayer",
  countryCode: "IN",
  countryName: "India",
  avatarSeed: "player",
};

const createBotRoomCode = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `BOT-${suffix}`;
};

export function VersusLobby() {
  const {
    roomCode,
    me,
    opponent,
    isHost,
    initRoom,
    toggleReady,
    startOnlineMatch,
    leaveRoom,
    difficulty,
    status,
  } = useVersusStore();

  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<"friend" | "bot" | "quick">(() => {
    const mode = searchParams.get("mode");
    return mode === "quick" || mode === "bot" ? mode : "friend";
  });
  const [friendSubTab, setFriendSubTab] = useState<"create" | "join">("create");
  const [inputCode, setInputCode] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<Difficulty>("Medium");
  const [copied, setCopied] = useState(false);
  const [connectionError, setConnectionError] = useState("");
  const [isQueuing, setIsQueuing] = useState(false);
  const [queueSeconds, setQueueSeconds] = useState(0);
  const [showQueueFallback, setShowQueueFallback] = useState(false);
  const queueIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const queueUserIdRef = useRef<string | null>(null);
  const matchmakingQueueRef = useRef<MatchmakingQueue | null>(null);

  useEffect(() => {
    return () => {
      if (queueIntervalRef.current) clearInterval(queueIntervalRef.current);
      if (matchmakingQueueRef.current) matchmakingQueueRef.current.leave();
    };
  }, []);

  // Bulletproof Auto-Start: When both players are ready in lobby, Host triggers match start
  useEffect(() => {
    if (
      status !== "lobby" ||
      !opponent ||
      !me.isReady ||
      !opponent.isReady ||
      !isHost
    )
      return;

    const timer = setTimeout(() => {
      const current = useVersusStore.getState();
      if (
        current.status === "lobby" &&
        current.me.isReady &&
        current.opponent?.isReady &&
        current.isHost
      ) {
        current.startOnlineMatch();
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [status, opponent, me.isReady, isHost]);

  // Profile quick-editing with safe SSR initial state
  const [profile, setProfile] = useState<PlayerProfile>(() => {
    if (typeof window !== "undefined") {
      return getPlayerProfile();
    }
    return DEFAULT_LOBBY_PROFILE;
  });

  useEffect(() => {
    const unsub = subscribePlayerProfile(() => {
      setProfile(getPlayerProfile());
    });
    return unsub;
  }, []);
  const [editingProfile, setEditingProfile] = useState(false);
  const [newName, setNewName] = useState(() => {
    if (typeof window !== "undefined") {
      return getPlayerProfile().username;
    }
    return DEFAULT_LOBBY_PROFILE.username;
  });

  // Random room code generator
  const generateCode = () => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "SK-";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleCreateRoom = async () => {
    try {
      const user = await ensureOnlineSession();
      const code = generateCode();
      setConnectionError("");
      soundEffects.playClick();
      analytics.trackVersus("create_room", {
        mode: "friend",
        difficulty: selectedDifficulty,
      });
      initRoom({
        roomCode: code,
        mode: "friend",
        isHost: true,
        difficulty: selectedDifficulty,
        playerId: user.id,
      });
    } catch (error) {
      setConnectionError(
        error instanceof Error
          ? error.message
          : "Could not connect to online play.",
      );
    }
  };

  const handleJoinRoom = async () => {
    if (!inputCode.trim()) return;
    try {
      const user = await ensureOnlineSession();
      let formatted = inputCode.trim().toUpperCase();
      if (
        !formatted.startsWith("SK-") &&
        !formatted.startsWith("BOT-") &&
        !formatted.startsWith("QM-")
      ) {
        if (formatted.startsWith("SK")) {
          formatted = "SK-" + formatted.substring(2).replace(/^-+/, "");
        } else {
          formatted = "SK-" + formatted;
        }
      }

      setConnectionError("");
      soundEffects.playClick();

      analytics.trackVersus("join_room", {
        roomCode: formatted,
      });

      initRoom({
        roomCode: formatted,
        mode: "friend",
        isHost: false,
        difficulty: "Medium",
        playerId: user.id,
      });
    } catch (error) {
      setConnectionError(
        error instanceof Error
          ? error.message
          : "Could not connect to online play.",
      );
    }
  };

  const handleStartBot = async (botDiff: "Easy" | "Medium" | "Hard") => {
    try {
      const user = await ensureOnlineSession();
      setConnectionError("");
      soundEffects.playClick();
      const code = createBotRoomCode();
      analytics.trackVersus("create_room", {
        mode: "bot",
        botDifficulty: botDiff,
      });
      initRoom({
        roomCode: code,
        mode: "bot",
        isHost: true,
        difficulty: botDiff,
        botDifficulty: botDiff,
        playerId: user.id,
        initialReady: true,
      });
      // Instant start: duel begins immediately with countdown
      useVersusStore.getState().startCountdown();
    } catch (error) {
      setConnectionError(
        error instanceof Error
          ? error.message
          : "Could not connect to online play.",
      );
    }
  };

  const handleCancelQueue = () => {
    if (queueIntervalRef.current) {
      clearInterval(queueIntervalRef.current);
      queueIntervalRef.current = null;
    }
    if (matchmakingQueueRef.current) {
      matchmakingQueueRef.current.leave();
      matchmakingQueueRef.current = null;
    }
    setIsQueuing(false);
    setQueueSeconds(0);
    setShowQueueFallback(false);
  };

  const handleQuickMatch = async () => {
    try {
      const user = await ensureOnlineSession();
      queueUserIdRef.current = user.id;
      setConnectionError("");
      soundEffects.playClick();
      setIsQueuing(true);
      setQueueSeconds(0);
      setShowQueueFallback(false);

      analytics.trackVersus("create_room", {
        mode: "quick",
        difficulty: selectedDifficulty,
      });

      if (matchmakingQueueRef.current) {
        matchmakingQueueRef.current.leave();
        matchmakingQueueRef.current = null;
      }

      const queue = new MatchmakingQueue(
        {
          id: user.id,
          username: profile.username,
          countryCode: profile.countryCode,
          countryName: profile.countryName,
          avatarSeed: profile.avatarSeed,
          difficulty: selectedDifficulty,
          queuedAt: Date.now(),
        },
        (match) => {
          if (queueIntervalRef.current) {
            clearInterval(queueIntervalRef.current);
            queueIntervalRef.current = null;
          }
          setIsQueuing(false);

          const opponentPlayer: VersusPlayer = {
            id: match.opponent.id,
            username: match.opponent.username,
            countryCode: match.opponent.countryCode,
            countryName: match.opponent.countryName,
            avatarSeed: match.opponent.avatarSeed,
            isReady: true,
            isHost: !match.isHost,
            progress: 0,
            totalGivens: 0,
            mistakes: 0,
          };

          initRoom({
            roomCode: match.roomCode,
            mode: "quick",
            isHost: match.isHost,
            difficulty: match.difficulty,
            playerId: user.id,
            initialReady: true,
            initialOpponent: opponentPlayer,
          });
        },
      );

      matchmakingQueueRef.current = queue;
      queue.join();

      let seconds = 0;
      queueIntervalRef.current = setInterval(() => {
        seconds += 1;
        setQueueSeconds(seconds);
        if (seconds >= 15) {
          setShowQueueFallback(true);
        }
      }, 1000);
    } catch (error) {
      setIsQueuing(false);
      setConnectionError(
        error instanceof Error
          ? error.message
          : "Could not connect to online matchmaking.",
      );
    }
  };

  const copyInviteLink = () => {
    if (typeof window === "undefined" || !roomCode) return;
    soundEffects.playClick();
    const url = `${window.location.origin}/versus?room=${roomCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inRoom = roomCode.length > 0;
  const isQuickMatchRoom = inRoom && roomCode.startsWith("QM-");
  const isSearchingForPlayer =
    inRoom && roomCode.startsWith("QM-QUEUE-") && !opponent;

  return (
    <div className="w-full max-w-xl mx-auto px-4 -mt-10 py-4 sm:py-6 ">
      {/* Title & Badge */}
      <div className="text-center mb-6 sm:mb-8">
        <div className="flex items-center justify-center gap-2 sm:gap-3">
          <Swords className="w-7 h-7 sm:w-9 sm:h-9 text-amber-500 shrink-0" />
          <h1 className="text-3xl sm:text-4xl md:text-5xl tracking-tight text-slate-900 font-extrabold">
            1 vs 1 Sudoku Duel
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 sm:mt-3 max-w-md mx-auto leading-relaxed font-medium">
          Race head-to-head on the exact same board in real-time. First solver
          to complete all 81 cells wins!
        </p>
      </div>

      {connectionError && (
        <p
          role="alert"
          className="mx-auto mb-4 max-w-xl rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-800"
        >
          {connectionError}
        </p>
      )}

      {inRoom ? (
        /* Room Waiting Card */
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-2">
              {isQuickMatchRoom
                ? "Live Quick Duel"
                : isSearchingForPlayer
                  ? "Finding a live player"
                  : "Active Duel Room"}
            </span>
            <div className="flex items-center gap-3 mb-3">
              <span className="font-mono text-3xl sm:text-4xl font-black text-indigo-600 tracking-wider">
                {isSearchingForPlayer ? "LIVE QUEUE" : roomCode}
              </span>
              {!isSearchingForPlayer && !isQuickMatchRoom && (
                <button
                  onClick={copyInviteLink}
                  className="p-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 transition-all cursor-pointer shadow-sm border border-slate-200/60"
                  title="Copy Invite Link"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>

            {/* Share / Matched Status */}
            {isQuickMatchRoom ? (
              <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs mb-6 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                <span>Opponents matched! Duel synchronizing...</span>
              </div>
            ) : !isSearchingForPlayer ? (
              <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
                <button
                  onClick={copyInviteLink}
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 border border-slate-200 text-slate-800 font-bold text-xs hover:bg-slate-200 active:scale-95 transition-all cursor-pointer shadow-sm"
                >
                  <Share2 className="w-4 h-4 text-slate-500" />
                  <span>{copied ? "Link Copied!" : "Copy Invite Link"}</span>
                </button>

                <a
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(
                    `⚔️ Challenge me in a 1 vs 1 Sudoku Duel on Sudoku King! Click to join: ${
                      typeof window !== "undefined"
                        ? `${window.location.origin}/versus?room=${roomCode}`
                        : ""
                    }`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-300/80 text-emerald-800 font-bold text-xs hover:bg-emerald-100/90 active:scale-95 transition-all cursor-pointer shadow-sm"
                >
                  <span>💬 WhatsApp Invite</span>
                </a>
              </div>
            ) : null}

            {isSearchingForPlayer && (
              <div className="w-full mb-6 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-center shadow-sm">
                <p className="text-xs font-extrabold text-amber-950">
                  Searching for a real player…
                </p>
                <p className="mt-1 text-[11px] text-amber-800 font-medium">
                  Waiting for another player. You can cancel the search at any
                  time.
                </p>
              </div>
            )}

            {/* Room Difficulty Settings */}
            <div className="w-full mb-6 p-4 rounded-2xl bg-slate-50/90 border border-slate-200/70 text-left shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                  Match Difficulty
                </span>
                <span className="text-xs font-black text-indigo-600">
                  {difficulty}
                </span>
              </div>
              {isHost ? (
                <div className="grid grid-cols-3 gap-2">
                  {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => (
                    <button
                      key={d}
                      onClick={() => {
                        soundEffects.playClick();
                        useVersusStore.getState().setDifficulty(d);
                      }}
                      className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 border ${
                        difficulty === d
                          ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-slate-400 font-medium">
                  Set by room host ({difficulty})
                </p>
              )}
            </div>

            {/* Players Status Cards */}
            <div className="w-full grid grid-cols-2 gap-3 sm:gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-6 shadow-sm">
              {/* You */}
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-black text-base flex items-center justify-center mb-2 shadow-sm">
                  {me.username.substring(0, 2).toUpperCase()}
                </div>
                <span className="font-extrabold text-slate-900 text-xs truncate max-w-[120px]">
                  {me.username} (You)
                </span>
                <span className="text-[10px] text-slate-500 font-semibold mb-2">
                  {getCountryFlag(me.countryCode)} {isHost ? "Host" : "Guest"}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full text-[10px] font-extrabold ${
                    me.isReady
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {me.isReady ? "Ready ✓" : "Not Ready"}
                </span>
              </div>

              {/* Opponent */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-2xl font-black text-base flex items-center justify-center mb-2 shadow-sm ${
                    opponent
                      ? "bg-rose-500 text-white"
                      : "bg-slate-100 text-slate-400 border border-dashed border-slate-300"
                  }`}
                >
                  {opponent
                    ? opponent.username.substring(0, 2).toUpperCase()
                    : "?"}
                </div>
                <span className="font-extrabold text-slate-900 text-xs truncate max-w-[120px]">
                  {opponent ? opponent.username : "Waiting..."}
                </span>
                <span className="text-[10px] text-slate-500 font-semibold mb-2">
                  {opponent
                    ? `${getCountryFlag(opponent.countryCode)} Player`
                    : "Share code"}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full text-[10px] font-extrabold ${
                    opponent?.isReady
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {opponent?.isReady ? "Ready ✓" : "Not Ready"}
                </span>
              </div>
            </div>

            {/* Action Button: Ready to Play or Starting */}
            {me.isReady && opponent?.isReady ? (
              <button
                type="button"
                onClick={() => {
                  soundEffects.playClick();
                  if (isHost) {
                    startOnlineMatch();
                  }
                }}
                disabled={!isHost}
                className="w-full py-4 rounded-2xl font-black text-sm text-white bg-emerald-600 hover:bg-emerald-700 shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98] animate-pulse disabled:opacity-90 disabled:cursor-wait"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Starting Match Now...</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  soundEffects.playClick();
                  toggleReady();
                }}
                className={`w-full py-4 rounded-2xl font-bold text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98] ${
                  me.isReady
                    ? "bg-slate-900 text-white hover:bg-slate-800"
                    : "bg-indigo-600 text-white hover:bg-indigo-700"
                }`}
              >
                <Play className="w-4 h-4 fill-current" />
                <span>
                  {me.isReady ? "Cancel Ready" : "I'm Ready to Play!"}
                </span>
              </button>
            )}
            <p className="text-[11px] text-slate-500 mt-3 font-medium">
              {me.isReady && opponent?.isReady
                ? "Both players ready! Syncing duel..."
                : "Match begins automatically as soon as both players tap Ready."}
            </p>
            <button
              type="button"
              onClick={() => {
                soundEffects.playClick();
                leaveRoom();
              }}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 active:scale-95"
            >
              <LogOut className="h-4 w-4" />
              Exit Room
            </button>
          </div>
        </div>
      ) : (
        /* Mode Tabs Card */
        <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-7 md:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
          {/* Profile preview & quick-edit strip */}
          <div
            suppressHydrationWarning
            className="mb-5 sm:mb-6 bg-slate-50/80 border border-slate-200/60 rounded-2xl p-3 sm:p-3.5 flex items-center justify-between gap-3"
          >
            <div
              className="flex items-center gap-2.5 sm:gap-3 min-w-0"
              suppressHydrationWarning
            >
              <div
                className="w-9 h-9 rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-xl shrink-0"
                suppressHydrationWarning
              >
                {getCountryFlag(profile.countryCode)}
              </div>
              {editingProfile ? (
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="px-2.5 py-1 rounded-xl border border-slate-300 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white max-w-[140px]"
                  maxLength={16}
                  autoFocus
                />
              ) : (
                <div className="truncate" suppressHydrationWarning>
                  <span
                    suppressHydrationWarning
                    className="text-xs sm:text-sm font-bold text-slate-900 block leading-tight truncate"
                  >
                    {profile.username}
                  </span>
                  <span
                    suppressHydrationWarning
                    className="text-[11px] text-slate-500 font-medium truncate flex items-center gap-1.5 mt-0.5"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                    Playing as {profile.countryName}
                  </span>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                if (editingProfile) {
                  if (newName.trim()) {
                    const updated = { ...profile, username: newName.trim() };
                    savePlayerProfile(updated);
                    setProfile(updated);
                  }
                  setEditingProfile(false);
                } else {
                  setEditingProfile(true);
                }
              }}
              className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-100/80 text-xs font-semibold text-slate-700 active:scale-95 transition-all cursor-pointer shadow-2xs"
            >
              <Edit2 className="w-3 h-3 text-slate-400" />
              <span>{editingProfile ? "Done" : "Edit Name"}</span>
            </button>
          </div>

          {/* Segmented Control: With Friend / vs AI Bot / Quick Match */}
          <div className="grid grid-cols-3 bg-slate-100/80 rounded-2xl p-1.5 mb-6 gap-1">
            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveTab("friend");
              }}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer select-none ${
                activeTab === "friend"
                  ? "bg-white shadow-xs text-slate-950 font-bold"
                  : "text-slate-500 font-semibold hover:text-slate-900 hover:bg-slate-200/40"
              }`}
            >
              <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">With Friend</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveTab("bot");
              }}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer select-none ${
                activeTab === "bot"
                  ? "bg-white shadow-xs text-slate-950 font-bold"
                  : "text-slate-500 font-semibold hover:text-slate-900 hover:bg-slate-200/40"
              }`}
            >
              <Bot className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">vs AI Bot</span>
            </button>

            <button
              onClick={() => {
                soundEffects.playClick();
                setActiveTab("quick");
              }}
              className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 rounded-xl text-xs sm:text-[13px] transition-all cursor-pointer select-none ${
                activeTab === "quick"
                  ? "bg-white shadow-xs text-slate-950 font-bold"
                  : "text-slate-500 font-semibold hover:text-slate-900 hover:bg-slate-200/40"
              }`}
            >
              <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="truncate">Quick Match</span>
            </button>
          </div>

          {/* TAB 1: With Friend */}
          {activeTab === "friend" && (
            <div className="flex flex-col justify-between min-h-[385px] text-center py-1 sm:py-2">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center mx-auto mb-1">
                  <Users className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    {friendSubTab === "create"
                      ? "Duel with a Friend"
                      : "Join Friend's Room"}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto font-normal h-8 flex items-center justify-center">
                    {friendSubTab === "create"
                      ? "Create a private room to race head-to-head with a friend on the same board."
                      : "Enter the room code shared by your friend to jump straight into the duel."}
                  </p>
                </div>

                {/* Sub-segmented Switcher with matching monochrome styling */}
                <div className="grid grid-cols-2 bg-slate-100/80 rounded-2xl p-1 gap-1 h-10 sm:h-11">
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setFriendSubTab("create");
                    }}
                    className={`h-full rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center ${
                      friendSubTab === "create"
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/40"
                    }`}
                  >
                    Create Room
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEffects.playClick();
                      setFriendSubTab("join");
                    }}
                    className={`h-full rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center justify-center ${
                      friendSubTab === "join"
                        ? "bg-white text-slate-950 shadow-xs"
                        : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/40"
                    }`}
                  >
                    Join Room
                  </button>
                </div>
              </div>

              {friendSubTab === "create" ? (
                <div className="space-y-3">
                  <div className="w-full text-left my-2">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-700">
                        Match Difficulty
                      </label>
                      <span className="text-[11px] font-medium text-slate-400">
                        {selectedDifficulty === "Easy"
                          ? "Casual pace"
                          : selectedDifficulty === "Medium"
                            ? "Standard duel"
                            : "Expert race"}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 bg-slate-100/80 rounded-2xl p-1 gap-1 h-11">
                      {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => {
                        const isActive = selectedDifficulty === d;
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => {
                              soundEffects.playClick();
                              setSelectedDifficulty(d);
                            }}
                            className={`h-full rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2 select-none ${
                              isActive
                                ? "bg-slate-950 text-white shadow-xs"
                                : "text-slate-600 hover:text-slate-950 hover:bg-slate-200/40"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                d === "Easy"
                                  ? isActive
                                    ? "bg-emerald-400"
                                    : "bg-emerald-500"
                                  : d === "Medium"
                                    ? isActive
                                      ? "bg-amber-400"
                                      : "bg-amber-500"
                                    : isActive
                                      ? "bg-rose-400"
                                      : "bg-rose-500"
                              }`}
                            />
                            {d}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCreateRoom}
                    className="w-full h-[52px] rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-xs flex items-center justify-center gap-2 cursor-pointer select-none"
                  >
                    <Swords className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Create Private Room</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-full text-left my-2">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-slate-700">
                        Enter Room Code
                      </label>
                      <span className="text-[11px] font-medium text-slate-400">
                        Code from friend
                      </span>
                    </div>
                    <div className="bg-slate-100/80 rounded-2xl p-1 h-11 flex items-center">
                      <input
                        type="text"
                        placeholder="SK-XXXX"
                        value={inputCode}
                        onChange={(e) =>
                          setInputCode(e.target.value.toUpperCase())
                        }
                        className="w-full h-full bg-white rounded-xl text-base sm:text-lg tracking-[0.2em] font-mono font-bold text-center focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 outline-none transition-all text-slate-900 placeholder:text-slate-300 shadow-xs"
                        maxLength={8}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleJoinRoom}
                    disabled={!inputCode.trim()}
                    className="w-full h-[52px] rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-xs disabled:opacity-40 cursor-pointer select-none flex items-center justify-center gap-2"
                  >
                    <Users className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>Join Room</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: vs AI Bot */}
          {activeTab === "bot" && (
            <div className="flex flex-col justify-between min-h-[385px] text-center py-1 sm:py-2">
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center mx-auto mb-1">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Duel vs AI Bot
                  </h3>
                  <p className="text-xs text-slate-500 max-w-xs mx-auto font-normal h-8 flex items-center justify-center">
                    Duel immediately against an autonomous AI Bot solver.
                    Instant start, zero wait.
                  </p>
                </div>

                <div className="bg-slate-100/80 rounded-2xl p-1 h-10 sm:h-11 flex items-center">
                  <div className="w-full h-full rounded-xl bg-white text-slate-900 shadow-xs flex items-center justify-center gap-2 text-xs sm:text-sm font-bold">
                    <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                    <span>Autonomous AI Solver • Instant Start</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="w-full text-left my-2">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-bold text-slate-700">
                      Bot Difficulty
                    </label>
                    <span className="text-[11px] font-medium text-slate-400">
                      {selectedDifficulty === "Easy"
                        ? "Casual solve pace"
                        : selectedDifficulty === "Medium"
                          ? "Balanced speed duel"
                          : "Master speed solver"}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 bg-slate-100/80 rounded-2xl p-1 gap-1 h-11">
                    {(["Easy", "Medium", "Hard"] as Difficulty[]).map((d) => {
                      const isActive = selectedDifficulty === d;
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => {
                            soundEffects.playClick();
                            setSelectedDifficulty(d);
                          }}
                          className={`h-full rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-95 flex items-center justify-center gap-2 select-none ${
                            isActive
                              ? "bg-slate-950 text-white shadow-xs"
                              : "text-slate-600 hover:text-slate-950 hover:bg-slate-200/40"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d === "Easy"
                                ? isActive
                                  ? "bg-emerald-400"
                                  : "bg-emerald-500"
                                : d === "Medium"
                                  ? isActive
                                    ? "bg-amber-400"
                                    : "bg-amber-500"
                                  : isActive
                                    ? "bg-rose-400"
                                    : "bg-rose-500"
                            }`}
                          />
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleStartBot(
                      selectedDifficulty as "Easy" | "Medium" | "Hard",
                    )
                  }
                  className="w-full h-[52px] rounded-2xl bg-slate-950 hover:bg-slate-900 active:scale-[0.99] text-white font-bold text-sm transition-all shadow-xs cursor-pointer select-none flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 text-emerald-400 fill-current shrink-0" />
                  <span>Play vs {selectedDifficulty} Bot</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Quick Match */}
          {activeTab === "quick" && (
            <div className="flex flex-col justify-between min-h-[385px] text-center py-1 sm:py-2">
              {isQueuing ? (
                <div className="flex flex-col items-center justify-center min-h-[385px] space-y-4 py-2 animate-in fade-in">
                  <div className="relative w-16 h-16 rounded-3xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto shadow-inner">
                    <div className="absolute inset-0 rounded-3xl border-2 border-amber-500 border-t-transparent animate-spin" />
                    <Zap className="w-8 h-8 fill-current" />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900 text-base">
                      Searching for Opponent...
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-mono font-medium">
                      {queueSeconds}s elapsed • Difficulty: {selectedDifficulty}
                    </p>
                  </div>

                  {showQueueFallback && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left animate-in zoom-in-95 shadow-xs w-full max-w-sm">
                      <div className="flex items-center gap-2 mb-2 text-slate-900 font-bold text-xs">
                        <Bot className="w-4 h-4 text-slate-600" />
                        <span>No live opponent found yet</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-normal mb-3">
                        Would you like to duel our AI Bot solver (
                        {selectedDifficulty}) immediately without waiting?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            handleCancelQueue();
                            handleStartBot(
                              selectedDifficulty as "Easy" | "Medium" | "Hard",
                            );
                          }}
                          className="flex-1 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs active:scale-95 transition-all shadow-xs cursor-pointer"
                        >
                          Play vs AI Bot
                        </button>
                        <button
                          onClick={() => setShowQueueFallback(false)}
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 active:scale-95 transition-all cursor-pointer"
                        >
                          Keep Waiting
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={handleCancelQueue}
                    className="py-2.5 px-6 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs active:scale-95 transition-all cursor-pointer shadow-2xs"
                  >
                    Cancel Matchmaking
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center mx-auto mb-1">
                      <Zap className="w-6 h-6 fill-current" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base">
                        Instant Matchmaking
                      </h3>
                      <p className="text-xs text-slate-500 max-w-xs mx-auto font-normal h-8 flex items-center justify-center">
                        Search for a real player. If nobody is available, keep
                        waiting or switch to AI Bot.
                      </p>
                    </div>

                    <div className="bg-slate-100/80 rounded-2xl p-1 h-10 sm:h-11 flex items-center">
                      <div className="w-full h-full rounded-xl bg-white text-slate-900 shadow-xs flex items-center justify-center gap-2 text-xs sm:text-sm font-bold">
                        <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        <span>Live Global Matchmaking • Fair Seed Duel</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="w-full text-left my-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-slate-700">
                          Match Difficulty
                        </label>
                        <span className="text-[11px] font-medium text-slate-400">
                          {selectedDifficulty === "Easy"
                            ? "Casual pace"
                            : selectedDifficulty === "Medium"
                              ? "Standard duel"
                              : "Expert race"}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 bg-slate-100/80 rounded-2xl p-1 gap-1 h-11">
                        {(["Easy", "Medium", "Hard"] as Difficulty[]).map(
                          (d) => {
                            const isActive = selectedDifficulty === d;
                            return (
                              <button
                                key={d}
                                type="button"
                                onClick={() => {
                                  soundEffects.playClick();
                                  setSelectedDifficulty(d);
                                }}
                                className={`h-full rounded-xl text-xs sm:text-sm font-bold cursor-pointer active:scale-95 transition-all flex items-center justify-center gap-2 select-none ${
                                  isActive
                                    ? "bg-slate-950 text-white shadow-xs"
                                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-200/40"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    d === "Easy"
                                      ? isActive
                                        ? "bg-emerald-400"
                                        : "bg-emerald-500"
                                      : d === "Medium"
                                        ? isActive
                                          ? "bg-amber-400"
                                          : "bg-amber-500"
                                        : isActive
                                          ? "bg-rose-400"
                                          : "bg-rose-500"
                                  }`}
                                />
                                {d}
                              </button>
                            );
                          },
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleQuickMatch}
                      className="w-full h-[52px] rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-bold text-sm transition-all shadow-xs active:scale-[0.99] cursor-pointer select-none flex items-center justify-center gap-2"
                    >
                      <Zap className="w-4 h-4 text-amber-400 fill-current shrink-0" />
                      <span>Find Match Now</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

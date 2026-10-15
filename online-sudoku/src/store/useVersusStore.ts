import { create } from "zustand";
import { Board, Difficulty, generatePuzzle } from "@/lib/sudokuEngine";
import {
  VersusPlayer,
  VersusMatchStatus,
  VersusBroadcastEvent,
  VersusChatMessage,
} from "@/lib/versus/types";
import { BotGameSimulator, createBotPlayer } from "@/lib/versus/botSimulator";
import { VersusRealtimeManager } from "@/lib/versus/versusRealtimeService";
import { getPlayerProfile, subscribePlayerProfile } from "@/lib/playerProfile";
import { soundEffects } from "@/lib/soundEffects";
import { recordVersusResult } from "@/lib/gameStats";
import { analytics } from "@/lib/analytics";

export interface VersusBoardSnapshot {
  board: Board;
  notes: Record<number, number[]>;
}

export const ACTIVE_VERSUS_KEY = "sudoku_king_active_versus_v1";

export interface SavedVersusCache {
  roomCode: string;
  mode: "friend" | "quick" | "bot";
  status: VersusMatchStatus;
  difficulty: Difficulty;
  puzzleSeed: string;
  isHost: boolean;
  me: VersusPlayer;
  opponent: VersusPlayer | null;
  board: Board;
  initialBoard: Board;
  solution: Board;
  notes: Record<number, number[]>;
  mistakes: number;
  elapsedSeconds: number;
  mySeriesScore: number;
  opponentSeriesScore: number;
  botDifficulty?: "Easy" | "Medium" | "Hard";
}

export const saveActiveVersus = (state: VersusState) => {
  if (typeof window === "undefined") return;
  // Only persist in-flight playing games for reload protection, never idle lobbies
  if (state.status !== "playing") {
    clearActiveVersus();
    return;
  }

  try {
    const cache: SavedVersusCache = {
      roomCode: state.roomCode,
      mode: state.mode,
      status: state.status,
      difficulty: state.difficulty,
      puzzleSeed: state.puzzleSeed,
      isHost: state.isHost,
      me: state.me,
      opponent: state.opponent,
      board: state.board,
      initialBoard: state.initialBoard,
      solution: state.solution,
      notes: state.notes,
      mistakes: state.mistakes,
      elapsedSeconds: state.elapsedSeconds,
      mySeriesScore: state.mySeriesScore,
      opponentSeriesScore: state.opponentSeriesScore,
      botDifficulty: state.opponent?.botDifficulty,
    };
    localStorage.setItem(ACTIVE_VERSUS_KEY, JSON.stringify(cache));
  } catch {}
};

export const clearActiveVersus = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACTIVE_VERSUS_KEY);
  } catch {}
};

interface VersusState {
  // Connection & Room
  roomCode: string;
  mode: "friend" | "quick" | "bot";
  status: VersusMatchStatus;
  difficulty: Difficulty;
  puzzleSeed: string;
  isHost: boolean;
  connectionStatus: "connecting" | "connected" | "disconnected";
  matchmakingStartedAt: number | null;
  quickMatchTimer: ReturnType<typeof setTimeout> | null;
  opponentDisconnectedAt: number | null;

  // Players
  me: VersusPlayer;
  opponent: VersusPlayer | null;
  winner: VersusPlayer | null;
  finishReason: "completion" | "knockout" | "forfeit" | null;
  mySeriesScore: number;
  opponentSeriesScore: number;
  rematchRequestedByMe: boolean;
  rematchRequestedByOpponent: boolean;

  // Countdown & Timer
  countdown: number;
  matchStartTime: number | null;
  elapsedSeconds: number;

  // Board & Input
  board: Board;
  initialBoard: Board;
  solution: Board;
  notes: Record<number, number[]>;
  selectedCell: number | null;
  notesMode: boolean;
  mistakes: number;
  maxMistakes: number;
  errorCells: number[];
  history: VersusBoardSnapshot[];

  // Realtime & Bot managers
  realtimeManager: VersusRealtimeManager | null;
  botSimulator: BotGameSimulator | null;
  lastOpponentCellIndex: number | null;

  // Actions
  initRoom: (params: {
    roomCode: string;
    mode: "friend" | "quick" | "bot";
    isHost: boolean;
    difficulty: Difficulty;
    playerId?: string;
    botDifficulty?: "Easy" | "Medium" | "Hard";
    initialReady?: boolean;
    initialOpponent?: VersusPlayer;
  }) => void;
  setDifficulty: (diff: Difficulty) => void;
  setOpponent: (opponent: VersusPlayer) => void;
  toggleReady: () => void;
  startCountdown: (
    seed?: string,
    serverPuzzle?: Board,
    serverStartTime?: number,
  ) => void;
  selectCell: (index: number | null) => void;
  inputDigit: (num: number) => void;
  erase: () => void;
  undo: () => void;
  toggleNotesMode: () => void;
  tickTimer: () => void;
  forfeit: () => void;
  finishMatch: (
    winner: VersusPlayer | null,
    reason?: "completion" | "knockout" | "forfeit",
  ) => void;
  requestRematch: () => void;
  acceptRematch: () => void;
  leaveRoom: () => void;
  restoreSavedVersus: () => boolean;
  startOnlineMatch: () => void;

  // Remote event handlers
  handleRemoteEvent: (event: VersusBroadcastEvent) => void;
  onOpponentProgress: (
    progress: number,
    mistakes: number,
    lastCellIndex?: number,
  ) => void;
  onOpponentFinish: (timeSeconds: number, mistakes: number) => void;

  // Ephemeral In-Game Chat & Reactions
  chatMessages: VersusChatMessage[];
  unreadChatCount: number;
  isChatMuted: boolean;
  activeReaction: { message: VersusChatMessage; expiresAt: number } | null;
  lastChatSentAt: number;
  sendChatMessage: (text: string, type?: "text" | "quick_reaction") => boolean;
  receiveChatMessage: (message: VersusChatMessage) => void;
  toggleChatMute: () => void;
  clearActiveReaction: () => void;
  markChatRead: () => void;
  clearChat: () => void;
}

export async function prepareOnlineMatch(
  roomCode: string,
  difficulty: Difficulty,
) {
  const state = useVersusStore.getState();
  if (
    state.roomCode !== roomCode ||
    state.mode === "bot" ||
    (state.status !== "lobby" && state.status !== "finished")
  )
    return;

  // Crucial: ONLY the host generates and broadcasts match start!
  if (!state.isHost) {
    return;
  }

  const seed = `versus-${roomCode}-${Date.now()}`;
  const result = generatePuzzle(difficulty, seed);
  const startTime = Date.now() + 3500;

  // 1. Broadcast to peer repeatedly to guarantee zero packet loss across mobile/desktop
  const sendStart = () => {
    state.realtimeManager?.sendEvent({
      type: "game_start",
      puzzle: result.puzzle,
      seed,
      difficulty,
      startTime,
    });
  };

  sendStart();
  setTimeout(sendStart, 120);
  setTimeout(sendStart, 280);
  setTimeout(sendStart, 550);

  // 2. Track in presence so peer catches it via sync even if broadcast packet dropped
  state.realtimeManager?.updatePresence({
    isReady: true,
    matchSeed: seed,
    matchStartTime: startTime,
  });

  useVersusStore.setState({ matchStartTime: startTime });
  state.startCountdown(seed, undefined, startTime);
}

export const useVersusStore = create<VersusState>((set, get) => ({
  roomCode: "",
  mode: "friend",
  status: "lobby",
  difficulty: "Medium",
  puzzleSeed: "",
  isHost: false,
  connectionStatus: "disconnected",
  matchmakingStartedAt: null,
  quickMatchTimer: null,
  opponentDisconnectedAt: null,

  me: {
    id: "me",
    username: "Player",
    countryCode: "IN",
    countryName: "India",
    avatarSeed: "player",
    isReady: false,
    isHost: false,
    progress: 0,
    totalGivens: 0,
    mistakes: 0,
  },
  opponent: null,
  winner: null,
  finishReason: null,
  mySeriesScore: 0,
  opponentSeriesScore: 0,
  rematchRequestedByMe: false,
  rematchRequestedByOpponent: false,

  countdown: 3,
  matchStartTime: null,
  elapsedSeconds: 0,

  board: Array(81).fill(0),
  initialBoard: Array(81).fill(0),
  solution: Array(81).fill(0),
  notes: {},
  selectedCell: null,
  notesMode: false,
  mistakes: 0,
  maxMistakes: 3,
  errorCells: [],
  history: [],

  realtimeManager: null,
  botSimulator: null,
  lastOpponentCellIndex: null,

  // Ephemeral In-Game Chat Initial State
  chatMessages: [],
  unreadChatCount: 0,
  isChatMuted: false,
  activeReaction: null,
  lastChatSentAt: 0,

  initRoom: ({
    roomCode,
    mode,
    isHost,
    difficulty,
    playerId,
    botDifficulty = "Medium",
    initialReady = false,
    initialOpponent,
  }) => {
    // Teardown any existing sessions
    get().leaveRoom();

    const profile = getPlayerProfile();
    const myPlayer: VersusPlayer = {
      id:
        playerId ||
        `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      username: profile.username,
      countryCode: profile.countryCode,
      countryName: profile.countryName,
      avatarSeed: profile.avatarSeed,
      isReady: initialReady,
      isHost,
      progress: 0,
      totalGivens: 0,
      mistakes: 0,
    };

    const opponentInitial = initialOpponent
      ? { ...initialOpponent, isReady: true }
      : null;

    set({
      roomCode,
      mode,
      isHost,
      difficulty,
      status: "lobby",
      me: myPlayer,
      opponent: opponentInitial,
      winner: null,
      finishReason: null,
      mySeriesScore: 0,
      opponentSeriesScore: 0,
      lastOpponentCellIndex: null,
      opponentDisconnectedAt: null,
      rematchRequestedByMe: false,
      rematchRequestedByOpponent: false,
      countdown: 3,
      connectionStatus: opponentInitial ? "connected" : "connecting",
      matchmakingStartedAt:
        mode === "quick" && roomCode.startsWith("QM-QUEUE-")
          ? Date.now()
          : null,
      quickMatchTimer: null,
      elapsedSeconds: 0,
      errorCells: [],
      history: [],
      notes: {},
      selectedCell: null,
      mistakes: 0,
      chatMessages: [],
      unreadChatCount: 0,
      activeReaction: null,
      lastChatSentAt: 0,
    });

    if (mode === "bot") {
      const bot = createBotPlayer(botDifficulty);
      set({ opponent: bot, connectionStatus: "connected" });
      saveActiveVersus(get());
      return;
    }

    // Connect cross-device realtime manager
    const manager = new VersusRealtimeManager(roomCode, myPlayer, {
      onEvent: (event) => get().handleRemoteEvent(event),
      onPeerJoin: (peer) => {
        const state = get();
        set({ opponentDisconnectedAt: null, connectionStatus: "connected" });

        const updatedOpponent =
          state.opponent && state.opponent.id === peer.id
            ? { ...state.opponent, ...peer }
            : peer;

        set({ opponent: updatedOpponent });

        // If peer (host) has already started the match in presence, sync immediately!
        if (
          peer.isHost &&
          peer.matchSeed &&
          peer.matchStartTime &&
          (state.status === "lobby" || state.status === "finished")
        ) {
          set({ matchStartTime: peer.matchStartTime });
          get().startCountdown(peer.matchSeed, undefined, peer.matchStartTime);
          return;
        }

        // Mutual greeting: send my identity back so peer is guaranteed to know me
        manager.sendEvent({
          type: "player_join",
          player: state.me,
        });

        // If I am host, sync room difficulty and trigger auto-start if ready
        if (state.isHost) {
          manager.sendEvent({
            type: "difficulty_change",
            difficulty: state.difficulty,
          });

          // Auto-start check: If BOTH players are in lobby and BOTH are ready
          if (
            (state.status === "lobby" || state.status === "finished") &&
            state.me.isReady &&
            updatedOpponent.isReady
          ) {
            void prepareOnlineMatch(state.roomCode, state.difficulty);
          }
        }
      },
      onPeerLeave: (peerId) => {
        const state = get();
        if (state.opponent?.id === peerId) {
          if (state.status === "playing") {
            set({
              connectionStatus: "disconnected",
              opponentDisconnectedAt: Date.now(),
            });
          } else if (state.status === "lobby") {
            set({ opponent: null, connectionStatus: "disconnected" });
          }
        }
      },
      onStatusChange: (connStatus) => {
        set({ connectionStatus: connStatus });
      },
    });

    manager.connect();
    set({ realtimeManager: manager });

    // In quick match, if host and opponent are already identified and ready, auto-start!
    if (isHost && opponentInitial && initialReady) {
      setTimeout(() => {
        const current = get();
        if (
          (current.status === "lobby" || current.status === "finished") &&
          current.isHost &&
          current.opponent?.isReady
        ) {
          void prepareOnlineMatch(current.roomCode, current.difficulty);
        }
      }, 800);
    }

    saveActiveVersus(get());
  },

  startOnlineMatch: () => {
    const { roomCode, difficulty, status, isHost } = get();
    if (status !== "lobby" && status !== "finished") return;
    if (!isHost) return;
    void prepareOnlineMatch(roomCode, difficulty);
  },

  setDifficulty: (diff: Difficulty) => {
    const { isHost, realtimeManager } = get();
    set({ difficulty: diff });
    if (isHost) {
      realtimeManager?.sendEvent({
        type: "difficulty_change",
        difficulty: diff,
      });
    }
  },

  setOpponent: (opponent: VersusPlayer) => {
    set({ opponent });
  },

  toggleReady: () => {
    const { me, realtimeManager, opponent, mode, difficulty, status, isHost } =
      get();
    if (status !== "lobby" && status !== "finished") return;

    const newReady = !me.isReady;
    const updatedMe = { ...me, isReady: newReady };
    set({ me: updatedMe });

    realtimeManager?.updatePresence({ isReady: newReady });
    realtimeManager?.sendEvent({
      type: "player_ready",
      playerId: me.id,
      isReady: newReady,
    });

    // Check if both ready
    if (mode === "bot" && newReady) {
      get().startCountdown();
    } else if (opponent?.isReady && newReady && isHost) {
      void prepareOnlineMatch(get().roomCode, difficulty);
    }
  },

  startCountdown: (
    seed?: string,
    serverPuzzle?: Board,
    serverStartTimeInput?: number,
  ) => {
    const { difficulty, roomCode, mode, opponent } = get();
    const chosenSeed = seed || `versus_${roomCode}_${Date.now()}`;

    analytics.trackVersusMatchStarted(
      roomCode || "quick_match",
      opponent?.isBot ? "bot" : "real_player",
      difficulty,
    );

    get().botSimulator?.stop();

    // Deterministic puzzle generation: both players generate exact same puzzle and solution from seed
    const generatedPuzzle = generatePuzzle(difficulty, chosenSeed);
    const { puzzle, solution } = generatedPuzzle;
    const initialIndices = puzzle
      .map((val, idx) => (val !== 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    const remainingIndices = puzzle
      .map((val, idx) => (val === 0 ? idx : -1))
      .filter((idx) => idx !== -1);
    const initialGivens = initialIndices.length;

    // Fair Start: synchronized start timestamp
    const targetStartTime = serverStartTimeInput || Date.now() + 3500;

    set((state) => ({
      status: "countdown",
      countdown: 3,
      puzzleSeed: chosenSeed,
      matchStartTime: targetStartTime,
      board: [...puzzle],
      initialBoard: [...puzzle],
      solution: [...solution],
      mistakes: 0,
      notes: {},
      selectedCell: null,
      errorCells: [],
      history: [],
      elapsedSeconds: 0,
      winner: null,
      finishReason: null,
      lastOpponentCellIndex: null,
      opponentDisconnectedAt: null,
      rematchRequestedByMe: false,
      rematchRequestedByOpponent: false,
      me: {
        ...state.me,
        progress: initialGivens,
        totalGivens: initialGivens,
        mistakes: 0,
        solvedIndices: [...initialIndices],
      },
      opponent: state.opponent
        ? {
            ...state.opponent,
            progress: initialGivens,
            totalGivens: initialGivens,
            mistakes: 0,
            solvedIndices: [...initialIndices],
          }
        : null,
    }));

    saveActiveVersus(get());
    soundEffects.playClick();

    // Synchronized countdown loop
    const tickCountdown = () => {
      const now = Date.now();
      const remainingMs = targetStartTime - now;
      const remainingSecs = Math.max(0, Math.ceil(remainingMs / 1000));

      if (remainingSecs > 0) {
        set({ countdown: remainingSecs });
        soundEffects.playClick();
        const nextDelay = Math.min(
          1000,
          Math.max(50, remainingMs % 1000 || 1000),
        );
        setTimeout(tickCountdown, nextDelay);
      } else {
        set({
          status: "playing",
          countdown: 0,
          matchStartTime: targetStartTime,
        });
        saveActiveVersus(get());
        soundEffects.playVictory();

        // If playing with Bot, start bot simulator
        if (mode === "bot" && get().opponent?.isBot) {
          const botSim = new BotGameSimulator(
            initialGivens,
            get().opponent?.botDifficulty || "Medium",
            remainingIndices,
            (progress, mistakes, cellIndex) =>
              get().onOpponentProgress(progress, mistakes, cellIndex),
            (timeSeconds, mistakes) =>
              get().onOpponentFinish(timeSeconds, mistakes),
          );
          botSim.start();
          set({ botSimulator: botSim });
        }
      }
    };

    setTimeout(tickCountdown, 250);
  },

  selectCell: (index: number | null) => {
    set({ selectedCell: index });
  },

  inputDigit: (num: number) => {
    const {
      status,
      selectedCell,
      board,
      initialBoard,
      solution,
      notes,
      notesMode,
      mistakes,
      maxMistakes,
      me,
      mode,
      realtimeManager,
      history,
    } = get();

    if (
      status !== "playing" ||
      selectedCell === null ||
      initialBoard[selectedCell] !== 0
    ) {
      return;
    }

    // Pencil Notes mode
    if (notesMode) {
      const currentNotes = notes[selectedCell] || [];
      const newNotes = currentNotes.includes(num)
        ? currentNotes.filter((n) => n !== num)
        : [...currentNotes, num].sort();

      set({
        notes: { ...notes, [selectedCell]: newNotes },
      });
      soundEffects.playNote();
      return;
    }

    // Main Value Input
    if (board[selectedCell] === num) return; // Already entered

    // Save undo snapshot
    const newHistory = [...history, { board: [...board], notes: { ...notes } }];

    // Fair Play Move Verification
    const isCorrect = solution[selectedCell] === num;

    if (!isCorrect) {
      // Mistake!
      const newMistakes = mistakes + 1;
      soundEffects.playError();

      set((state) => ({
        mistakes: newMistakes,
        errorCells: [
          ...state.errorCells.filter((i) => i !== selectedCell),
          selectedCell,
        ],
        me: { ...state.me, mistakes: newMistakes },
        history: newHistory,
      }));

      // Broadcast mistake count
      if (mode !== "bot") {
        realtimeManager?.sendEvent({
          type: "player_progress",
          playerId: me.id,
          progress: me.progress,
          mistakes: newMistakes,
        });
      }

      // Knockout condition: 3 mistakes
      if (newMistakes >= maxMistakes) {
        if (mode !== "bot") {
          realtimeManager?.sendEvent({
            type: "player_knockout",
            playerId: me.id,
          });
        }
        get().finishMatch(get().opponent, "knockout");
      } else {
        saveActiveVersus(get());
      }
      return;
    }

    // Correct Move!
    const newBoard = [...board];
    newBoard[selectedCell] = num;

    // Clean up notes for this cell
    const newNotes = { ...notes };
    delete newNotes[selectedCell];

    const currentSolvedCount = newBoard.filter(
      (val, i) => val !== 0 && val === solution[i],
    ).length;
    soundEffects.playNumber(num);

    const currentSolvedIndices = me.solvedIndices || [];
    const newSolvedIndices = currentSolvedIndices.includes(selectedCell)
      ? currentSolvedIndices
      : [...currentSolvedIndices, selectedCell];

    const updatedMe: VersusPlayer = {
      ...me,
      progress: currentSolvedCount,
      mistakes,
      solvedIndices: newSolvedIndices,
    };

    set((state) => ({
      board: newBoard,
      notes: newNotes,
      errorCells: state.errorCells.filter((i) => i !== selectedCell),
      history: newHistory,
      me: updatedMe,
    }));
    saveActiveVersus(get());

    // Broadcast Fog-of-War progress (only send cell index & count, NEVER the digit!)
    if (mode !== "bot") {
      realtimeManager?.sendEvent({
        type: "player_progress",
        playerId: me.id,
        progress: currentSolvedCount,
        mistakes,
        lastCellIndex: selectedCell,
      });
    }

    // Check Victory (all 81 cells solved)
    if (currentSolvedCount === 81) {
      const elapsed = get().elapsedSeconds;
      if (mode !== "bot") {
        realtimeManager?.sendEvent({
          type: "player_finish",
          playerId: me.id,
          timeSeconds: elapsed,
          mistakes,
        });
      }
      get().finishMatch(updatedMe, "completion");
    }
  },

  erase: () => {
    const { status, selectedCell, initialBoard, board, notes, history } = get();
    if (
      status !== "playing" ||
      selectedCell === null ||
      initialBoard[selectedCell] !== 0
    ) {
      return;
    }

    if (
      board[selectedCell] === 0 &&
      (!notes[selectedCell] || notes[selectedCell].length === 0)
    ) {
      return;
    }

    const newHistory = [...history, { board: [...board], notes: { ...notes } }];
    const newBoard = [...board];
    newBoard[selectedCell] = 0;
    const newNotes = { ...notes };
    delete newNotes[selectedCell];

    set((state) => ({
      board: newBoard,
      notes: newNotes,
      errorCells: state.errorCells.filter((i) => i !== selectedCell),
      history: newHistory,
    }));
    soundEffects.playErase();
    saveActiveVersus(get());
  },

  undo: () => {
    const { status, history } = get();
    if (status !== "playing" || history.length === 0) return;

    const previous = history[history.length - 1];
    const newHistory = history.slice(0, -1);

    set({
      board: previous.board,
      notes: previous.notes,
      history: newHistory,
      errorCells: [],
    });
    soundEffects.playClick();
    saveActiveVersus(get());
  },

  toggleNotesMode: () => {
    set((state) => ({ notesMode: !state.notesMode }));
    soundEffects.playClick();
  },

  tickTimer: () => {
    const { status, elapsedSeconds } = get();
    if (status === "playing") {
      const next = elapsedSeconds + 1;
      set({ elapsedSeconds: next });
      if (next % 3 === 0) {
        saveActiveVersus(get());
      }
    }
  },

  forfeit: () => {
    const { status, me, opponent, realtimeManager, mode } = get();
    if (status !== "playing") return;

    if (mode !== "bot") {
      realtimeManager?.sendEvent({ type: "player_forfeit", playerId: me.id });
    }
    set({ me: { ...me, forfeit: true } });
    get().finishMatch(opponent, "forfeit");
  },

  finishMatch: (
    winner: VersusPlayer | null,
    reason: "completion" | "knockout" | "forfeit" = "completion",
  ) => {
    const {
      me,
      opponent,
      elapsedSeconds,
      mySeriesScore,
      opponentSeriesScore,
      botSimulator,
    } = get();
    botSimulator?.stop();

    const isMeWinner = winner?.id === me.id;
    analytics.trackVersusMatchEnded(
      isMeWinner ? "win" : "loss",
      elapsedSeconds,
      opponent?.isBot ? "bot" : "real_player",
      {
        reason,
        difficulty: get().difficulty,
        room_code: get().roomCode,
      },
    );

    if (isMeWinner) {
      soundEffects.playVictory();
      recordVersusResult(true, elapsedSeconds);
      set({
        status: "finished",
        winner: me,
        finishReason: reason,
        mySeriesScore: mySeriesScore + 1,
        chatMessages: [],
        unreadChatCount: 0,
        activeReaction: null,
      });
    } else {
      soundEffects.playError();
      recordVersusResult(false, elapsedSeconds);
      set({
        status: "finished",
        winner: opponent,
        finishReason: reason,
        opponentSeriesScore: opponentSeriesScore + 1,
        chatMessages: [],
        unreadChatCount: 0,
        activeReaction: null,
      });
    }
  },

  requestRematch: () => {
    const { me, realtimeManager, mode } = get();
    set({ rematchRequestedByMe: true });

    if (mode === "bot") {
      get().botSimulator?.stop();
      // Bot instantly accepts rematch!
      setTimeout(() => {
        get().startCountdown();
      }, 200);
      return;
    }

    realtimeManager?.sendEvent({
      type: "rematch_request",
      playerId: me.id,
    });

    // If opponent already requested rematch, start!
    if (get().rematchRequestedByOpponent) {
      get().acceptRematch();
    }
  },

  acceptRematch: () => {
    const { roomCode, realtimeManager, me, isHost, difficulty } = get();

    realtimeManager?.sendEvent({
      type: "rematch_accept",
      playerId: me.id,
    });

    set({
      rematchRequestedByMe: false,
      rematchRequestedByOpponent: false,
    });

    if (isHost) {
      void prepareOnlineMatch(roomCode, difficulty);
    }
  },

  leaveRoom: () => {
    clearActiveVersus();
    const { realtimeManager, botSimulator, quickMatchTimer } = get();
    botSimulator?.stop();
    if (quickMatchTimer) clearTimeout(quickMatchTimer);
    realtimeManager?.disconnect();
    set({
      realtimeManager: null,
      botSimulator: null,
      matchmakingStartedAt: null,
      quickMatchTimer: null,
      opponentDisconnectedAt: null,
      status: "lobby",
      opponent: null,
      winner: null,
      roomCode: "",
      connectionStatus: "disconnected",
      chatMessages: [],
      unreadChatCount: 0,
      activeReaction: null,
      lastChatSentAt: 0,
    });
  },

  restoreSavedVersus: () => {
    if (typeof window === "undefined") return false;
    try {
      const raw = localStorage.getItem(ACTIVE_VERSUS_KEY);
      if (!raw) return false;
      const saved: SavedVersusCache = JSON.parse(raw);
      if (!saved || !saved.roomCode) return false;

      if (saved.status === "finished") {
        clearActiveVersus();
        return false;
      }

      if (saved.status === "playing" || saved.status === "countdown") {
        if (Array.isArray(saved.board) && saved.board.length === 81) {
          set({
            roomCode: saved.roomCode,
            mode: saved.mode,
            status: "playing",
            difficulty: saved.difficulty,
            puzzleSeed: saved.puzzleSeed,
            isHost: saved.isHost,
            me: saved.me,
            opponent: saved.opponent,
            board: [...saved.board],
            initialBoard: [...saved.initialBoard],
            solution: [...saved.solution],
            notes: saved.notes || {},
            mistakes: saved.mistakes || 0,
            elapsedSeconds: saved.elapsedSeconds || 0,
            mySeriesScore: saved.mySeriesScore || 0,
            opponentSeriesScore: saved.opponentSeriesScore || 0,
            countdown: 0,
            selectedCell: null,
          });

          if (saved.mode === "bot" && saved.opponent?.isBot) {
            const remainingIndices = saved.board
              .map((val, idx) => (val === 0 ? idx : -1))
              .filter((idx) => idx !== -1);

            const botSim = new BotGameSimulator(
              saved.opponent.progress || saved.me.totalGivens || 30,
              saved.botDifficulty || "Medium",
              remainingIndices,
              (progress, mistakes, cellIndex) =>
                get().onOpponentProgress(progress, mistakes, cellIndex),
              (timeSeconds, mistakes) =>
                get().onOpponentFinish(timeSeconds, mistakes),
              saved.opponent.mistakes || 0,
            );
            botSim.start();
            set({ botSimulator: botSim });
          } else if (saved.mode === "friend" || saved.mode === "quick") {
            const manager = new VersusRealtimeManager(
              saved.roomCode,
              saved.me,
              {
                onEvent: (event) => get().handleRemoteEvent(event),
                onPeerJoin: (peer) => {
                  const state = get();
                  if (!state.opponent || state.opponent.id !== peer.id) {
                    set({
                      opponent: peer,
                      connectionStatus: "connected",
                      opponentDisconnectedAt: null,
                    });
                  }
                },
                onPeerLeave: (peerId) => {
                  const state = get();
                  if (state.opponent?.id === peerId) {
                    set({
                      connectionStatus: "disconnected",
                      opponentDisconnectedAt: Date.now(),
                    });
                  }
                },
                onStatusChange: (connStatus) => {
                  set({ connectionStatus: connStatus });
                },
              },
            );
            manager.connect();
            set({ realtimeManager: manager });
          }
          return true;
        }
      }
    } catch (err) {
      console.warn("Could not restore saved versus session:", err);
    }
    return false;
  },

  handleRemoteEvent: (event: VersusBroadcastEvent) => {
    const state = get();

    switch (event.type) {
      case "player_join":
        if (event.player.id !== state.me.id) {
          const newOpponent = event.player;
          set({
            opponent: newOpponent,
            connectionStatus: "connected",
            opponentDisconnectedAt: null,
          });

          // Bidirectional Greeting: Always reply so both peers have each other's player details
          state.realtimeManager?.sendEvent({
            type: "player_join",
            player: state.me,
          });

          // If match is already in progress/countdown on Host, catch Guest up immediately!
          if (
            state.isHost &&
            (state.status === "countdown" || state.status === "playing") &&
            state.puzzleSeed &&
            state.matchStartTime
          ) {
            state.realtimeManager?.sendEvent({
              type: "game_start",
              puzzle: state.initialBoard,
              seed: state.puzzleSeed,
              difficulty: state.difficulty,
              startTime: state.matchStartTime,
            });
            return;
          }

          // If I am host, respond back so guest immediately has difficulty & trigger auto-start
          if (state.isHost) {
            state.realtimeManager?.sendEvent({
              type: "difficulty_change",
              difficulty: state.difficulty,
            });

            // If both are ready in lobby, trigger match start!
            if (
              (state.status === "lobby" || state.status === "finished") &&
              state.me.isReady &&
              newOpponent.isReady
            ) {
              void prepareOnlineMatch(state.roomCode, state.difficulty);
            }
          }
        }
        break;

      case "player_leave":
        if (state.opponent && state.opponent.id === event.playerId) {
          if (state.status === "playing") {
            set({
              connectionStatus: "disconnected",
              opponentDisconnectedAt: Date.now(),
            });
          } else if (state.status === "lobby") {
            set({ opponent: null });
          }
        }
        break;

      case "player_ready":
        if (state.opponent && state.opponent.id === event.playerId) {
          const updatedOpponent = { ...state.opponent, isReady: event.isReady };
          set({
            opponent: updatedOpponent,
          });

          // Only Host triggers match start when both are ready!
          if (
            (state.status === "lobby" || state.status === "finished") &&
            state.me.isReady &&
            event.isReady &&
            state.isHost
          ) {
            void prepareOnlineMatch(state.roomCode, state.difficulty);
          }
        }
        break;

      case "difficulty_change":
        set({ difficulty: event.difficulty });
        break;

      case "game_start":
        // Peer starts countdown (applies to both lobby and finished states for clean start & rematch)
        if (state.status === "lobby" || state.status === "finished") {
          set({
            difficulty: event.difficulty,
            matchStartTime: event.startTime,
          });
          get().startCountdown(event.seed, undefined, event.startTime);
        }
        break;

      case "player_progress":
        if (state.opponent && state.opponent.id === event.playerId) {
          get().onOpponentProgress(
            event.progress,
            event.mistakes,
            event.lastCellIndex,
          );
        }
        break;

      case "player_knockout":
        if (state.opponent && state.opponent.id === event.playerId) {
          get().finishMatch(state.me, "knockout");
        }
        break;

      case "player_finish":
        if (state.opponent && state.opponent.id === event.playerId) {
          get().onOpponentFinish(event.timeSeconds, event.mistakes);
        }
        break;

      case "player_forfeit":
        if (state.opponent && state.opponent.id === event.playerId) {
          get().finishMatch(state.me, "forfeit");
        }
        break;

      case "rematch_request":
        if (state.opponent && state.opponent.id === event.playerId) {
          set({ rematchRequestedByOpponent: true });
          if (state.rematchRequestedByMe) {
            get().acceptRematch();
          }
        }
        break;

      case "rematch_accept":
        set({
          rematchRequestedByMe: false,
          rematchRequestedByOpponent: false,
        });
        if (state.isHost) {
          void prepareOnlineMatch(state.roomCode, state.difficulty);
        }
        break;

      case "chat_message":
        if (state.opponent && state.opponent.id === event.message.senderId) {
          get().receiveChatMessage(event.message);
        }
        break;
    }
  },

  onOpponentProgress: (
    progress: number,
    mistakes: number,
    lastCellIndex?: number,
  ) => {
    const { opponent, me } = get();
    if (!opponent) return;

    const currentSolved = opponent.solvedIndices || [];
    const newSolved =
      lastCellIndex !== undefined && !currentSolved.includes(lastCellIndex)
        ? [...currentSolved, lastCellIndex]
        : currentSolved;

    // Knockout if opponent got 3 mistakes
    if (mistakes >= 3) {
      set({
        lastOpponentCellIndex: lastCellIndex ?? null,
        opponent: { ...opponent, progress, mistakes, solvedIndices: newSolved },
      });
      get().finishMatch(me, "knockout");
      return;
    }

    set({
      lastOpponentCellIndex: lastCellIndex ?? null,
      opponent: {
        ...opponent,
        progress,
        mistakes,
        solvedIndices: newSolved,
      },
    });
  },

  onOpponentFinish: (timeSeconds: number, mistakes: number) => {
    const { opponent, status } = get();
    if (!opponent || status !== "playing") return;

    set({
      opponent: {
        ...opponent,
        progress: 81,
        timeSeconds,
        mistakes,
      },
    });
    get().finishMatch(opponent, "completion");
  },

  sendChatMessage: (text: string, type: "text" | "quick_reaction" = "text") => {
    const trimmed = text.trim();
    if (!trimmed) return false;

    const now = Date.now();
    const {
      lastChatSentAt,
      me,
      opponent,
      mode,
      realtimeManager,
      botSimulator,
      isChatMuted,
    } = get();

    // 1.5s client-side cooldown to protect from spam
    if (now - lastChatSentAt < 1500) {
      return false;
    }

    const cleanText = trimmed.slice(0, 80);
    const message: VersusChatMessage = {
      id: `msg_${now}_${Math.random().toString(36).substring(2, 6)}`,
      senderId: me.id,
      senderName: me.username,
      senderCountry: me.countryCode,
      message: cleanText,
      timestamp: now,
      type,
    };

    set((state) => ({
      lastChatSentAt: now,
      chatMessages: [...state.chatMessages.slice(-29), message],
      activeReaction:
        type === "quick_reaction"
          ? { message, expiresAt: now + 3500 }
          : state.activeReaction,
    }));

    if (!isChatMuted) {
      soundEffects.playClick();
    }

    analytics.trackVersusChatMessage({
      messageType: type,
      hasEmoji: /[\p{Extended_Pictographic}]/u.test(cleanText),
      length: cleanText.length,
      opponentIsBot: Boolean(opponent?.isBot),
    });

    if (mode !== "bot" && realtimeManager) {
      realtimeManager.sendEvent({
        type: "chat_message",
        message,
      });
    }

    if (opponent?.isBot && botSimulator) {
      botSimulator.handlePlayerChat(message, opponent, (botReply) => {
        get().receiveChatMessage(botReply);
      });
    }

    return true;
  },

  receiveChatMessage: (message: VersusChatMessage) => {
    const { isChatMuted } = get();
    const now = Date.now();

    if (!isChatMuted) {
      soundEffects.playNote();
    }

    set((state) => ({
      chatMessages: [...state.chatMessages.slice(-29), message],
      unreadChatCount: state.unreadChatCount + 1,
      activeReaction: { message, expiresAt: now + 3500 },
    }));
  },

  toggleChatMute: () => {
    set((state) => ({ isChatMuted: !state.isChatMuted }));
  },

  clearActiveReaction: () => {
    set({ activeReaction: null });
  },

  markChatRead: () => {
    set({ unreadChatCount: 0 });
  },

  clearChat: () => {
    set({ chatMessages: [], unreadChatCount: 0, activeReaction: null });
  },
}));

if (typeof window !== "undefined") {
  subscribePlayerProfile(() => {
    const p = getPlayerProfile();
    const state = useVersusStore.getState();
    if (
      state.me.countryCode !== p.countryCode ||
      state.me.username !== p.username
    ) {
      const updatedMe = {
        ...state.me,
        username: p.username,
        countryCode: p.countryCode,
        countryName: p.countryName,
      };
      useVersusStore.setState({ me: updatedMe });
      state.realtimeManager?.updatePresence({
        username: p.username,
        countryCode: p.countryCode,
        countryName: p.countryName,
      });
    }
  });
}

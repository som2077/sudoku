import { create } from "zustand";
import {
  Board,
  Difficulty,
  generatePuzzle,
  getRow,
  getCol,
  getBlock,
  findSmartHint,
  HintResult,
  getCandidatesForCell,
  getDailyDifficulty,
} from "@/lib/sudokuEngine";
import { soundEffects } from "@/lib/soundEffects";
import {
  recordGameStarted,
  recordGameWon,
  recordGameLost,
  loadStats,
  PlayerStats,
} from "@/lib/gameStats";
import { analytics } from "@/lib/analytics";

export type ActiveModal =
  | "none"
  | "new-game"
  | "stats"
  | "settings"
  | "game-over"
  | "victory"
  | "how-to-play"
  | "daily"
  | "rewarded-ad";

export type LayoutMode = "popup" | "sidebar";

export interface GameSettings {
  autoCheckMistakes: boolean;
  highlightDuplicates: boolean;
  highlightArea: boolean;
  highlightSameNumbers: boolean;
  autoRemoveNotes: boolean;
  soundEnabled: boolean;
  timerVisible: boolean;
  mistakesLimit: boolean;
  layoutMode: LayoutMode;
}

export interface BoardSnapshot {
  board: Board;
  notes: Record<number, number[]>;
  errorCells?: number[];
}

interface SudokuState {
  // Game Setup
  difficulty: Difficulty;
  dailyDate: string | null;
  board: Board;
  initialBoard: Board;
  solution: Board;
  notes: Record<number, number[]>;
  selectedCell: number | null;
  selectedNumber: number | null;

  // Game Status
  status: "playing" | "paused" | "game-over" | "victory";
  mistakes: number;
  score: number;
  timer: number;
  notesMode: boolean;
  fastPencilMode: boolean;
  hintsLeft: number;
  activeHint: HintResult | null;
  errorCells: number[]; // indices of conflicting or wrong cells

  // Modals & Stats
  activeModal: ActiveModal;
  rewardedAdType: "hint" | "revive";
  stats: PlayerStats;
  settings: GameSettings;

  // History
  history: BoardSnapshot[];
  historyIndex: number;

  // Actions
  startNewGame: (difficulty?: Difficulty, dailyDate?: string) => void;
  selectCell: (index: number | null) => void;
  selectNumber: (num: number | null) => void;
  inputDigit: (num: number) => void;
  erase: () => void;
  toggleNotesMode: () => void;
  toggleFastPencilMode: () => void;
  autoFillAllNotes: () => void;
  getHint: (force?: boolean) => void;
  rewardHint: () => void;
  openRewardedAd: (type?: "hint" | "revive") => void;
  closeRewardedAd: () => void;
  undo: () => void;
  redo: () => void;
  togglePause: () => void;
  secondChance: () => void;
  tickTimer: () => void;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  restoreSavedGame: (targetDailyDate?: string | null) => boolean;
}

const ACTIVE_GAME_KEY = "sudoku_king_active_game_cache_v1";
const SETTINGS_KEY = "sudoku_king_settings_v1";

interface SavedGameCache {
  difficulty: Difficulty;
  dailyDate: string | null;
  board: Board;
  initialBoard: Board;
  solution: Board;
  notes: Record<number, number[]>;
  mistakes: number;
  score: number;
  timer: number;
  hintsLeft: number;
  errorCells?: number[];
}

export const saveActiveGame = (state: SudokuState) => {
  if (typeof window === "undefined" || state.status !== "playing") return;
  try {
    const cache: SavedGameCache = {
      difficulty: state.difficulty,
      dailyDate: state.dailyDate,
      board: state.board,
      initialBoard: state.initialBoard,
      solution: state.solution,
      notes: state.notes,
      mistakes: state.mistakes,
      score: state.score,
      timer: state.timer,
      hintsLeft: state.hintsLeft,
      errorCells: state.errorCells,
    };
    localStorage.setItem(ACTIVE_GAME_KEY, JSON.stringify(cache));
  } catch {}
};

export const clearActiveGame = () => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(ACTIVE_GAME_KEY);
  } catch {}
};

const DEFAULT_SETTINGS: GameSettings = {
  autoCheckMistakes: true,
  highlightDuplicates: true,
  highlightArea: true,
  highlightSameNumbers: true,
  autoRemoveNotes: true,
  soundEnabled: true,
  timerVisible: true,
  mistakesLimit: true,
  layoutMode: "sidebar",
};

const loadSettings = (): GameSettings => {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return {
        ...DEFAULT_SETTINGS,
        ...JSON.parse(raw),
        layoutMode: "sidebar", // Always default to Classic Side on website start
      };
    }
  } catch {}
  return DEFAULT_SETTINGS;
};

export const getTodayDateStr = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const useSudokuStore = create<SudokuState>((set, get) => {
  const todayStr = getTodayDateStr();
  const initDifficulty: Difficulty = getDailyDifficulty(todayStr);
  const { puzzle, solution } = generatePuzzle(
    initDifficulty,
    `daily-${todayStr}`,
  );

  return {
    difficulty: initDifficulty,
    dailyDate: todayStr,
    board: [...puzzle],
    initialBoard: [...puzzle],
    solution: [...solution],
    notes: {},
    selectedCell: null,
    selectedNumber: null,

    status: "playing",
    mistakes: 0,
    score: 1000,
    timer: 0,
    notesMode: false,
    fastPencilMode: false,
    hintsLeft: 3,
    activeHint: null,
    errorCells: [],

    activeModal: "none",
    rewardedAdType: "hint",
    stats: loadStats(),
    settings: loadSettings(),

    history: [{ board: [...puzzle], notes: {}, errorCells: [] }],
    historyIndex: 0,

    startNewGame: (difficulty, dailyDate) => {
      clearActiveGame();
      const diff = dailyDate
        ? getDailyDifficulty(dailyDate)
        : difficulty || get().difficulty;
      const date = dailyDate || null;
      const { puzzle, solution } = generatePuzzle(
        diff,
        date ? `daily-${date}` : undefined,
      );

      recordGameStarted(diff);
      analytics.trackGameStarted(diff, date ? "daily" : "classic", {
        daily_date: date,
      });
      analytics.trackGameAction("new_game", {
        difficulty: diff,
        is_daily: Boolean(date),
        daily_date: date,
      });

      set({
        difficulty: diff,
        dailyDate: date,
        board: [...puzzle],
        initialBoard: [...puzzle],
        solution: [...solution],
        notes: {},
        selectedCell: null,
        selectedNumber: null,
        status: "playing",
        mistakes: 0,
        score: 1000,
        timer: 0,
        notesMode: false,
        fastPencilMode: false,
        hintsLeft: 3,
        activeHint: null,
        errorCells: [],
        activeModal: "none",
        rewardedAdType: "hint",
        stats: loadStats(),
        history: [{ board: [...puzzle], notes: {}, errorCells: [] }],
        historyIndex: 0,
      });

      soundEffects.playClick();
    },

    restoreSavedGame: (targetDailyDate?: string | null) => {
      if (typeof window === "undefined") return false;
      try {
        const raw = localStorage.getItem(ACTIVE_GAME_KEY);
        if (!raw) return false;
        const saved: SavedGameCache = JSON.parse(raw);
        if (saved && Array.isArray(saved.board) && saved.board.length === 81) {
          const isComplete = saved.board.every(
            (val, i) => val === saved.solution[i],
          );
          if (isComplete) {
            clearActiveGame();
            return false;
          }

          // If a specific daily challenge was requested, only restore if it matches
          if (targetDailyDate !== undefined) {
            if (saved.dailyDate !== targetDailyDate) {
              return false;
            }
          } else {
            // If cached game was an old daily challenge from a previous day, start fresh today
            const todayStr = getTodayDateStr();
            if (saved.dailyDate && saved.dailyDate !== todayStr) {
              clearActiveGame();
              return false;
            }
          }

          const savedErrors = saved.errorCells || [];
          set({
            difficulty: saved.difficulty,
            dailyDate: saved.dailyDate,
            board: [...saved.board],
            initialBoard: [...saved.initialBoard],
            solution: [...saved.solution],
            notes: saved.notes || {},
            selectedCell: null,
            selectedNumber: null,
            status: "playing",
            mistakes: saved.mistakes || 0,
            score: saved.score || 1000,
            timer: saved.timer || 0,
            hintsLeft: saved.hintsLeft !== undefined ? saved.hintsLeft : 3,
            errorCells: savedErrors,
            history: [
              {
                board: [...saved.board],
                notes: saved.notes || {},
                errorCells: savedErrors,
              },
            ],
            historyIndex: 0,
          });
          return true;
        }
      } catch (err) {
        console.warn("Could not restore saved game from cache:", err);
      }
      return false;
    },

    selectCell: (index) => {
      const state = get();
      if (state.status === "paused") return;

      set({ selectedCell: index, activeHint: null });

      // If in number-first mode and a number is selected, apply it immediately!
      if (
        state.fastPencilMode &&
        state.selectedNumber !== null &&
        index !== null
      ) {
        get().inputDigit(state.selectedNumber);
      } else {
        soundEffects.playClick();
      }
    },

    selectNumber: (num) => {
      set({ selectedNumber: num });
      soundEffects.playClick();
    },

    inputDigit: (num) => {
      const state = get();
      if (state.status !== "playing") return;

      const idx = state.selectedCell;
      if (idx === null || state.initialBoard[idx] !== 0) return;

      // Handle Notes Mode (Pencil)
      if (state.notesMode) {
        if (state.board[idx] !== 0) return;
        const currentNotes = state.notes[idx] || [];
        const nextNotes = currentNotes.includes(num)
          ? currentNotes.filter((n) => n !== num)
          : [...currentNotes, num].sort();

        const updatedNotesMap = { ...state.notes, [idx]: nextNotes };

        // Save history snapshot
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push({
          board: [...state.board],
          notes: updatedNotesMap,
          errorCells: [...state.errorCells],
        });

        set({
          notes: updatedNotesMap,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });

        soundEffects.playNote();
        return;
      }

      // If cell already has this exact digit, toggle/erase it!
      if (state.board[idx] === num) {
        get().erase();
        return;
      }

      // Normal Number Placement
      const isCorrect = state.solution[idx] === num;

      if (state.settings.autoCheckMistakes && !isCorrect) {
        // Keep the incorrect digit visible and mark it as an error
        const nextBoard = [...state.board];
        nextBoard[idx] = num;
        const nextNotes = { ...state.notes };
        delete nextNotes[idx];

        const nextErrors = Array.from(new Set([...state.errorCells, idx]));
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push({
          board: nextBoard,
          notes: nextNotes,
          errorCells: nextErrors,
        });

        const nextMistakes = state.mistakes + 1;
        soundEffects.playError();

        const isGameOver = state.settings.mistakesLimit && nextMistakes >= 3;
        if (isGameOver) {
          recordGameLost(state.difficulty);
          clearActiveGame();
          analytics.trackGameFailed(
            state.difficulty,
            state.timer,
            nextMistakes,
            Math.max(0, 3 - state.hintsLeft),
          );
        }

        set({
          board: nextBoard,
          notes: nextNotes,
          mistakes: nextMistakes,
          score: Math.max(0, state.score - 50),
          errorCells: nextErrors,
          status: isGameOver ? "game-over" : "playing",
          activeModal: isGameOver ? "game-over" : state.activeModal,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
        if (!isGameOver) saveActiveGame(get());
        return;
      }

      // Valid placement (or placement without auto-check)
      const nextBoard = [...state.board];
      nextBoard[idx] = num;

      // Auto-remove notes in row, column, and 3x3 block
      const updatedNotes = { ...state.notes };
      delete updatedNotes[idx];

      if (state.settings.autoRemoveNotes) {
        const r = getRow(idx);
        const c = getCol(idx);
        const b = getBlock(idx);

        for (let i = 0; i < 81; i++) {
          if (getRow(i) === r || getCol(i) === c || getBlock(i) === b) {
            if (updatedNotes[i]?.includes(num)) {
              updatedNotes[i] = updatedNotes[i].filter((n) => n !== num);
            }
          }
        }
      }

      // Clear from error cells if present
      const nextErrors = state.errorCells.filter((i) => i !== idx);

      // Check Victory Condition (all 81 cells filled correctly)
      const isWon = nextBoard.every((val, i) => val === state.solution[i]);

      soundEffects.playNumber(num);

      if (isWon) {
        soundEffects.playVictory();
        clearActiveGame();
        const updatedStats = recordGameWon(
          state.difficulty,
          state.timer,
          state.dailyDate || undefined,
        );

        analytics.trackGameCompleted(
          state.difficulty,
          state.timer,
          state.mistakes,
          Math.max(0, 3 - state.hintsLeft),
        );

        if (state.dailyDate) {
          analytics.trackDailyChallengeCompleted(
            state.dailyDate,
            state.timer,
            updatedStats.dailyCompleted.length,
          );
        }

        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push({
          board: nextBoard,
          notes: updatedNotes,
          errorCells: nextErrors,
        });

        set({
          board: nextBoard,
          notes: updatedNotes,
          errorCells: nextErrors,
          status: "victory",
          score: state.score + 500 + Math.max(0, 1000 - state.timer),
          activeModal: "victory",
          stats: updatedStats,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
        return;
      }

      // Normal state update with history snapshot
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        board: nextBoard,
        notes: updatedNotes,
        errorCells: nextErrors,
      });

      set({
        board: nextBoard,
        notes: updatedNotes,
        errorCells: nextErrors,
        score: state.score + 10,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      });
      saveActiveGame(get());
    },

    erase: () => {
      const state = get();
      if (state.status !== "playing") return;

      const idx = state.selectedCell;
      if (idx === null || state.initialBoard[idx] !== 0) return;

      // If cell is already empty and has no notes, do nothing
      if (
        state.board[idx] === 0 &&
        (!state.notes[idx] || state.notes[idx].length === 0)
      ) {
        return;
      }

      const nextBoard = [...state.board];
      nextBoard[idx] = 0;

      const nextNotes = { ...state.notes };
      delete nextNotes[idx];

      const nextErrors = state.errorCells.filter((i) => i !== idx);

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        board: nextBoard,
        notes: nextNotes,
        errorCells: nextErrors,
      });

      soundEffects.playErase();

      set({
        board: nextBoard,
        notes: nextNotes,
        errorCells: nextErrors,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      });
      saveActiveGame(get());
    },

    toggleNotesMode: () => {
      set((s) => ({ notesMode: !s.notesMode }));
      soundEffects.playClick();
    },

    toggleFastPencilMode: () => {
      set((s) => ({ fastPencilMode: !s.fastPencilMode }));
      soundEffects.playClick();
    },

    autoFillAllNotes: () => {
      const state = get();
      if (state.status !== "playing") return;

      const autoNotes: Record<number, number[]> = {};
      for (let i = 0; i < 81; i++) {
        if (state.board[i] === 0) {
          autoNotes[i] = getCandidatesForCell(state.board, i);
        }
      }

      set({ notes: autoNotes });
      soundEffects.playNote();
    },

    getHint: (force = false) => {
      const state = get();
      if (state.status !== "playing") return;

      if (state.hintsLeft <= 0 && !force) {
        set({ activeModal: "rewarded-ad", rewardedAdType: "hint" });
        return;
      }

      const selectedCell = state.selectedCell;
      const targetCell =
        selectedCell !== null &&
        state.initialBoard[selectedCell] === 0 &&
        state.board[selectedCell] === 0
          ? selectedCell
          : null;

      const hint = findSmartHint(state.board, state.solution, targetCell);
      if (!hint) return;

      // Reveal and lock the hinted cell
      const nextBoard = [...state.board];
      nextBoard[hint.index] = hint.value;
      const nextInitialBoard = [...state.initialBoard];
      nextInitialBoard[hint.index] = hint.value;

      const nextNotes = { ...state.notes };
      delete nextNotes[hint.index];

      // Auto-remove notes in house
      const r = getRow(hint.index);
      const c = getCol(hint.index);
      const b = getBlock(hint.index);
      for (let i = 0; i < 81; i++) {
        if (getRow(i) === r || getCol(i) === c || getBlock(i) === b) {
          if (nextNotes[i]?.includes(hint.value)) {
            nextNotes[i] = nextNotes[i].filter((n) => n !== hint.value);
          }
        }
      }

      const nextErrors = state.errorCells.filter((i) => i !== hint.index);

      soundEffects.playNumber(hint.value);

      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push({
        board: nextBoard,
        notes: nextNotes,
        errorCells: nextErrors,
      });

      const nextHintsLeft = force
        ? state.hintsLeft
        : Math.max(0, state.hintsLeft - 1);

      const isWon = nextBoard.every((val, i) => val === state.solution[i]);
      if (isWon) {
        soundEffects.playVictory();
        clearActiveGame();
        const updatedStats = recordGameWon(
          state.difficulty,
          state.timer,
          state.dailyDate || undefined,
        );
        set({
          board: nextBoard,
          initialBoard: nextInitialBoard,
          notes: nextNotes,
          selectedCell: hint.index,
          activeHint: null,
          hintsLeft: nextHintsLeft,
          errorCells: nextErrors,
          status: "victory",
          activeModal: "victory",
          stats: updatedStats,
          history: newHistory,
          historyIndex: newHistory.length - 1,
        });
        return;
      }

      set({
        board: nextBoard,
        initialBoard: nextInitialBoard,
        notes: nextNotes,
        selectedCell: hint.index,
        activeHint: null,
        hintsLeft: nextHintsLeft,
        errorCells: nextErrors,
        history: newHistory,
        historyIndex: newHistory.length - 1,
      });
      saveActiveGame(get());
    },

    undo: () => {
      const state = get();
      if (state.historyIndex <= 0 || state.status !== "playing") return;

      const nextIndex = state.historyIndex - 1;
      const snapshot = state.history[nextIndex];

      soundEffects.playErase();

      set({
        board: [...snapshot.board],
        notes: { ...snapshot.notes },
        errorCells: snapshot.errorCells ? [...snapshot.errorCells] : [],
        historyIndex: nextIndex,
      });
      saveActiveGame(get());
    },

    redo: () => {
      const state = get();
      if (
        state.historyIndex >= state.history.length - 1 ||
        state.status !== "playing"
      )
        return;

      const nextIndex = state.historyIndex + 1;
      const snapshot = state.history[nextIndex];

      soundEffects.playClick();

      set({
        board: [...snapshot.board],
        notes: { ...snapshot.notes },
        errorCells: snapshot.errorCells ? [...snapshot.errorCells] : [],
        historyIndex: nextIndex,
      });
      saveActiveGame(get());
    },

    togglePause: () => {
      const current = get().status;
      if (current === "playing") {
        set({ status: "paused" });
        saveActiveGame(get());
      } else if (current === "paused") {
        set({ status: "playing" });
      }
      soundEffects.playClick();
    },

    secondChance: () => {
      set({
        mistakes: 2, // Reset to 2/3 so player gets one more chance!
        status: "playing",
        activeModal: "none",
      });
      soundEffects.playClick();
    },

    tickTimer: () => {
      if (get().status === "playing") {
        const nextTimer = get().timer + 1;
        set({ timer: nextTimer });
        if (nextTimer % 3 === 0) {
          saveActiveGame(get());
        }
      }
    },

    openModal: (modal) => {
      set({ activeModal: modal });
      soundEffects.playClick();
    },

    closeModal: () => {
      set({ activeModal: "none" });
      soundEffects.playClick();
    },

    openRewardedAd: (type = "hint") => {
      set({ activeModal: "rewarded-ad", rewardedAdType: type });
      soundEffects.playClick();
    },

    closeRewardedAd: () => {
      if (get().activeModal === "rewarded-ad") {
        set({ activeModal: "none" });
      }
    },

    rewardHint: () => {
      get().getHint(true);
      analytics.trackGameAction("hint", { rewarded: true });
    },

    updateSettings: (partial) => {
      const updated = { ...get().settings, ...partial };
      if (partial.soundEnabled !== undefined) {
        soundEffects.setEnabled(partial.soundEnabled);
      }
      set({ settings: updated });
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
        } catch {}
      }
    },
  };
});

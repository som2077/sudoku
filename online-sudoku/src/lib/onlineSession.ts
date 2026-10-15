"use client";

export interface LocalPlayerSession {
  id: string;
}

const LOCAL_PLAYER_ID = "sudoku_king_local_player_id";

// Guest identity generator for online multiplayer
export async function ensureOnlineSession(): Promise<LocalPlayerSession> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new Error("Connect to the internet before starting online play.");
  }
  if (typeof window === "undefined") {
    return { id: "server_fallback_id" };
  }
  // Tab-isolated session ID to prevent collisions when testing or playing across multiple tabs
  try {
    const sessionCurrent = sessionStorage.getItem(LOCAL_PLAYER_ID);
    if (sessionCurrent) return { id: sessionCurrent };
  } catch {}

  const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  try {
    sessionStorage.setItem(LOCAL_PLAYER_ID, id);
  } catch {}
  return { id };
}

// Deprecated legacy stub: no longer throws
export async function requestVersusState<T>(): Promise<T> {
  return {} as T;
}

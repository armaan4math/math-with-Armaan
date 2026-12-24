/** Small, safe localStorage helpers. Every read falls back to a default in private mode or on the server. */
const available = () =>
  typeof window !== "undefined" && "localStorage" in window;

export function readStore<T>(key: string, fallback: T): T {
  if (!available()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore(key: string, value: unknown) {
  if (!available()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage full or blocked: the app still works for this session. */
  }
}

export const STORAGE_KEYS = {
  sid: "sir-sid",
  done: "sir-done",
  attempts: "sir-attempts",
  queue: "sir-sync-queue",
  chat: "sir-chat",
};

/** Name of the service-worker cache. Must match public/sw.js. */
export const OFFLINE_CACHE = "armaan-v1";

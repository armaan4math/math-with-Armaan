"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { STORAGE_KEYS, readStore, writeStore } from "@/lib/local";

export type Attempt = {
  id: number;
  kind: string;
  chapter: string;
  score: number;
  total: number;
  createdAt: string;
};
type Job = { id: string; url: string; body: object };

type Study = {
  sid: string | null;
  loaded: boolean;
  /** True when the device has no internet, or the server could not be reached. */
  offline: boolean;
  /** null = unknown, false = this host has no database (progress stays on the device). */
  serverSync: boolean | null;
  /** Saves waiting on this device for the next connection. */
  pending: number;
  error: string | null;
  done: ReadonlySet<string>;
  attempts: Attempt[];
  mark: (key: string, value: boolean) => void;
  addAttempt: (
    kind: "quiz" | "mock",
    chapter: string,
    score: number,
    total: number,
  ) => void;
  retryNow: () => void;
};

const Ctx = createContext<Study | null>(null);

export function getSid() {
  let sid = readStore<string | null>(STORAGE_KEYS.sid, null);
  if (!sid) {
    sid = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 36).toString(36),
    ).join("");
    writeStore(STORAGE_KEYS.sid, sid);
  }
  return sid;
}

const isOnline = () =>
  typeof navigator === "undefined" || navigator.onLine !== false;

export function StudyProvider({ children }: { children: ReactNode }) {
  // Local data is shown first, so the app opens instantly even with no internet.
  const [sid, setSid] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);
  const [serverSync, setServerSync] = useState<boolean | null>(null);
  const [pending, setPending] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Set<string>>(
    () => new Set(readStore<string[]>(STORAGE_KEYS.done, [])),
  );
  const [attempts, setAttempts] = useState<Attempt[]>(() =>
    readStore<Attempt[]>(STORAGE_KEYS.attempts, []),
  );

  const queue = useCallback((job: Job) => {
    const next = readStore<Job[]>(STORAGE_KEYS.queue, []).filter(
      (j) => j.id !== job.id,
    );
    next.push(job);
    writeStore(STORAGE_KEYS.queue, next);
    setPending(next.length);
  }, []);

  const flush = useCallback(async () => {
    const jobs = readStore<Job[]>(STORAGE_KEYS.queue, []);
    if (!jobs.length) return setPending(0);
    if (!isOnline()) return setPending(jobs.length);
    const left: Job[] = [];
    for (const job of jobs) {
      try {
        const res = await fetch(job.url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(job.body),
        });
        if (!res.ok) throw new Error();
      } catch {
        left.push(job);
      }
    }
    writeStore(STORAGE_KEYS.queue, left);
    setPending(left.length);
    if (left.length && isOnline())
      setError(
        "Server se connect nahi ho paaya. Progress isi device par safe hai — baad mein sync ho jaayega.",
      );
  }, []);

  const sync = useCallback(async () => {
    const id = getSid();
    if (!isOnline()) return setOffline(true);
    try {
      const res = await fetch(`/api/progress?sid=${id}`);
      if (!res.ok) throw new Error();
      const d = (await res.json()) as {
        items: string[];
        attempts: Attempt[];
        database?: boolean;
      };
      setServerSync(d.database !== false);
      setDone((prev) => {
        const merged = new Set([...prev, ...d.items]);
        writeStore(STORAGE_KEYS.done, [...merged]);
        return merged;
      });
      setAttempts((prev) => {
        const byId = new Map<number, Attempt>();
        for (const a of [...prev, ...d.attempts]) byId.set(a.id, a);
        const merged = [...byId.values()].sort((x, y) =>
          y.createdAt.localeCompare(x.createdAt),
        );
        writeStore(STORAGE_KEYS.attempts, merged);
        return merged;
      });
      setError(null);
      setOffline(false);
      await flush();
    } catch {
      // The device copy stays the student's record of work until the server answers again.
      setOffline(true);
    }
  }, [flush]);

  useEffect(() => {
    // Device data is read right after the first paint, so server and client HTML match on load.
    const t = setTimeout(() => {
      setSid(getSid());
      setDone(new Set(readStore<string[]>(STORAGE_KEYS.done, [])));
      setAttempts(readStore<Attempt[]>(STORAGE_KEYS.attempts, []));
      setPending(readStore<Job[]>(STORAGE_KEYS.queue, []).length);
      setLoaded(true);
      void sync();
    }, 0);
    return () => clearTimeout(t);
  }, [sync]);

  // Internet back? Push the queued saves without a refresh.
  useEffect(() => {
    const on = () => {
      setOffline(false);
      void sync();
    };
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, [sync]);

  const mark = useCallback(
    (key: string, value: boolean) => {
      setDone((prev) => {
        const next = new Set(prev);
        if (value) next.add(key);
        else next.delete(key);
        writeStore(STORAGE_KEYS.done, [...next]);
        return next;
      });
      queue({
        id: `p:${key}`,
        url: "/api/progress",
        body: { sid: getSid(), key, done: value },
      });
      void flush();
    },
    [queue, flush],
  );

  const addAttempt = useCallback(
    (kind: "quiz" | "mock", chapter: string, score: number, total: number) => {
      const local: Attempt = {
        // Negative ids mark a test saved on the device, waiting for its real id from the server.
        id: -Date.now(),
        kind,
        chapter,
        score,
        total,
        createdAt: new Date().toISOString(),
      };
      setAttempts((prev) => {
        const next = [local, ...prev];
        writeStore(STORAGE_KEYS.attempts, next);
        return next;
      });
      queue({
        id: `a:${local.id}`,
        url: "/api/attempts",
        body: { sid: getSid(), kind, chapter, score, total },
      });
      void flush();
    },
    [queue, flush],
  );

  return (
    <Ctx.Provider
      value={{
        sid,
        loaded,
        offline,
        serverSync,
        pending,
        error,
        done,
        attempts,
        mark,
        addAttempt,
        retryNow: () => void sync(),
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useStudy() {
  const v = useContext(Ctx);
  if (!v) throw new Error("StudyProvider missing");
  return v;
}

export const bestPct = (attempts: Attempt[], filter: (a: Attempt) => boolean) =>
  Math.max(
    0,
    ...attempts
      .filter(filter)
      .map((a) => Math.round((a.score / a.total) * 100)),
  );

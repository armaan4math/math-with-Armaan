"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStudy } from "./StudyProvider";

type PromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

declare global {
  interface Window {
    __installPrompt?: PromptEvent;
  }
}

/**
 * Installs the offline engine and keeps the browser's "Install app" offer
 * so the Download page can trigger it with a button.
 */
export function OfflineKit() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const register = () =>
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    // Waiting for the first paint keeps 3D setup smooth on slow phones.
    if ("requestIdleCallback" in window) requestIdleCallback(register);
    else setTimeout(register, 1200);
  }, []);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      window.__installPrompt = e as PromptEvent;
      window.dispatchEvent(new CustomEvent("app-installable"));
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  return null;
}

const sub = (cb: () => void) => {
  const mq = window.matchMedia(
    "(display-mode: standalone), (display-mode: window-controls-overlay)",
  );
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const get = () =>
  window.matchMedia(
    "(display-mode: standalone), (display-mode: window-controls-overlay)",
  ).matches;

/** True when the app is running as an installed app, not a browser tab. */
export function useStandalone() {
  return useSyncExternalStore(sub, get, () => false);
}

export const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: window-controls-overlay)").matches);

/** Quiet header chip: green = saved on server, amber = saved on device only. */
export function OfflineStatus() {
  const { offline, serverSync, pending, retryNow } = useStudy();
  const path = usePathname();

  if (path === "/download") return null;
  if (!offline && !pending)
    return (
      <span className="hidden items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 sm:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Online ·
        synced
      </span>
    );

  return (
    <Link
      href="/download"
      className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-200"
      title="Progress is stored on this device and syncs when internet returns"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {offline
        ? "📴 Offline mode"
        : `${pending} save${pending === 1 ? "" : "s"} pending`}
      {!offline && pending > 0 && (
        <button
          type="button"
          className="underline"
          onClick={(e) => {
            e.preventDefault();
            retryNow();
          }}
        >
          retry
        </button>
      )}
    </Link>
  );
}

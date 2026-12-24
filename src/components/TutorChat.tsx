"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { STORAGE_KEYS, readStore, writeStore } from "@/lib/local";
import { tutorReply } from "@/lib/tutor";
import type { ChatMessage, TutorReply } from "@/lib/types";
import { Diagram } from "./Diagram";
import { Rich } from "./Rich";
import { useStudy } from "./StudyProvider";

const SUGGEST = [
  "Sir please help 😭",
  "3 2/3 ÷ 1 3/8",
  "kya 4, 5, 8 se triangle banega?",
  "angles 50 60",
  "mean median of 3, 8, 10, 5, 4",
  "altitude kya hai?",
  "quiz fractions",
];

function Reply({ r, live }: { r: TutorReply; live: boolean }) {
  const [shown, setShown] = useState(live ? 1 : 99);
  const steps = r.steps ?? [];
  return (
    <div className="space-y-2">
      {r.text.map((t, i) => (
        <p key={i}>
          {t.startsWith("_") && t.endsWith("_") ? (
            <em>{t.slice(1, -1)}</em>
          ) : (
            <Rich>{t}</Rich>
          )}
        </p>
      ))}
      {steps.slice(0, shown).map((s, i) => (
        <div
          key={i}
          className="rounded-lg border border-stone-200 bg-white p-3"
        >
          <p className="text-sm font-bold text-indigo-700">
            Step {i + 1}: <Rich>{s.title}</Rich>
          </p>
          <div className="overflow-x-auto">
            <Rich>{s.body}</Rich>
          </div>
        </div>
      ))}
      {shown < steps.length && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShown(shown + 1)}
            className="rounded-md bg-indigo-600 px-3 py-1 text-sm font-semibold text-white"
          >
            Next step ({shown}/{steps.length})
          </button>
          <button
            type="button"
            onClick={() => setShown(99)}
            className="rounded-md bg-white px-3 py-1 text-sm"
          >
            Sab dikhao
          </button>
        </div>
      )}
      {r.diagram && <Diagram spec={r.diagram} />}
      {r.links?.map((l) =>
        l.href.startsWith("/tutor") ? null : l.href.startsWith("http") ? (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noreferrer"
            className="mr-3 inline-block font-semibold text-indigo-700 underline"
          >
            {l.label}
          </a>
        ) : (
          <Link
            key={l.href}
            href={l.href}
            className="mr-3 inline-block font-semibold text-indigo-700 underline"
          >
            {l.label}
          </Link>
        ),
      )}
    </div>
  );
}

export function TutorChat() {
  const { sid } = useStudy();
  // Shown only for messages answered on the device, so nothing looks like a server reply.
  const [localMode, setLocalMode] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [history, setHistory] = useState(0);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const key = `${STORAGE_KEYS.chat}-${sid ?? "anon"}`;

  // Chat opens from the device copy first, then catches up with the server if it answers.
  useEffect(() => {
    if (!sid) return;
    let open = true;
    const t = setTimeout(() => {
      if (!open) return;
      const local = readStore<ChatMessage[]>(key, []);
      setMessages(local);
      setHistory(local.length);
      if (navigator.onLine === false) return setLoaded(true);
      fetch(`/api/tutor?sid=${sid}`)
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: { messages: ChatMessage[] }) => {
          if (!open) return;
          if (d.messages.length >= local.length) {
            setMessages(d.messages);
            setHistory(d.messages.length);
            writeStore(key, d.messages);
          }
        })
        .catch(() =>
          setError(
            "Server se purani chat nahi aayi — device wali chat safe hai.",
          ),
        )
        .finally(() => open && setLoaded(true));
    }, 0);
    return () => {
      open = false;
      clearTimeout(t);
    };
  }, [sid, key]);

  useEffect(() => {
    if (messages.length) writeStore(key, messages.slice(-80));
  }, [messages, key]);

  useEffect(() => {
    if (messages.length)
      end.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages.length]);

  const last = messages[messages.length - 1];
  const pendingQuiz = last?.role === "sir" ? last.reply.quizId : undefined;

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || !sid || busy) return;
      setBusy(true);
      setError("");
      setInput("");
      const append = (reply: TutorReply, local: boolean) => {
        setMessages((m) => [
          ...m,
          { role: "user", text: message },
          { role: "sir", reply },
        ]);
        setLocalMode(local);
      };
      try {
        if (navigator.onLine === false) throw new TypeError("offline");
        const res = await fetch("/api/tutor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sid, message, quizId: pendingQuiz }),
        });
        if (!res.ok) throw new TypeError("bad response"); // fall back to the built-in solver
        const data = await res.json();
        if (!data.reply) throw new TypeError("no reply");
        append(data.reply, false);
      } catch (e) {
        // A network failure means no server at all. Sir's solver lives in the app,
        // so the lesson continues offline — the chat is simply not stored on the server.
        if (e instanceof TypeError) {
          append(tutorReply(message, pendingQuiz), true);
        } else {
          setInput(message);
          setError(
            e instanceof Error && e.message
              ? e.message
              : "Jawab nahi aaya, dobara bhejo.",
          );
        }
      } finally {
        setBusy(false);
      }
    },
    [sid, busy, pendingQuiz],
  );

  async function clear() {
    if (!sid) return;
    setMessages([]);
    setHistory(0);
    setLocalMode(false);
    writeStore(key, []);
    try {
      const res = await fetch(`/api/tutor?sid=${sid}`, { method: "DELETE" });
      if (!res.ok)
        setError("Server wali chat clear nahi hui — device par clear ho gayi.");
    } catch {
      setError("Offline ho — server wali chat baad mein clear hogi.");
    }
  }

  return (
    <div className="mt-5">
      <div className="min-h-64 space-y-4 rounded-2xl bg-stone-50 p-4">
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-indigo-100 p-4">
          <Rich>
            Namaste beta! 🙏 Main tumhara **Sir** hoon. Koi bhi sum likho (`3/4
            ÷ 2/5`), triangle ki sides, data, ya concept ka naam. Ghabrana
            bilkul nahi.
          </Rich>
        </div>
        {loaded &&
          messages.map((m, i) =>
            m.role === "user" ? (
              <div
                key={i}
                className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-sm bg-stone-900 px-4 py-2 text-white"
              >
                {m.text}
              </div>
            ) : (
              <div
                key={i}
                className="max-w-[95%] rounded-2xl rounded-tl-sm bg-indigo-50 p-4"
              >
                <Reply r={m.reply} live={i >= history} />
              </div>
            ),
          )}
        {busy && (
          <p className="animate-pulse text-sm text-stone-500">
            Sir board par likh rahe hain…
          </p>
        )}
        <div ref={end} className="scroll-mb-28" />
      </div>

      {error && (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {error}
        </p>
      )}
      {localMode && !error && (
        <p
          role="status"
          className="mt-2 rounded-lg bg-sky-50 px-3 py-2 text-sm text-sky-800"
        >
          📴 Offline mode — Sir steps isi app mein likh rahe hain. Wehle exact
          rules, internet ki zaroorat nahi.
        </p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {pendingQuiz && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold">
            ✍️ Quiz chal raha hai — answer likho
          </span>
        )}
        {SUGGEST.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => send(s)}
            disabled={!loaded || busy}
            className="rounded-full border border-stone-300 px-3 py-1 text-sm hover:bg-stone-100 disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>

      <form
        className="sticky bottom-3 mt-3 flex gap-2 rounded-2xl border border-stone-300 bg-white p-2 shadow-lg"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={400}
          placeholder="Apna doubt likho…"
          aria-label="Doubt"
          className="min-w-0 flex-1 px-2 outline-none"
        />
        {["×", "÷"].map((sym) => (
          <button
            key={sym}
            type="button"
            onClick={() => setInput((v) => `${v}${sym}`)}
            className="rounded-lg bg-stone-100 px-3 font-bold"
          >
            {sym}
          </button>
        ))}
        <button
          type="submit"
          disabled={!loaded || busy || !input.trim()}
          className="rounded-xl bg-indigo-600 px-4 py-2 font-bold text-white disabled:opacity-40"
        >
          Pucho
        </button>
      </form>
      <button
        type="button"
        onClick={clear}
        className="mt-2 text-xs text-stone-500 hover:underline"
      >
        Chat clear karo
      </button>
      <p className="mt-2 text-xs text-stone-500">
        Ye Sir rule-based solver hai (general AI chatbot nahi): in teen chapters
        ke sums step-by-step aur exact solve karta hai.
      </p>
    </div>
  );
}

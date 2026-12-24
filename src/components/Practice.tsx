"use client";

import { useEffect, useState } from "react";
import { bank } from "@/content/bank";
import { AnswerInput, isCorrect, Meta, Solution } from "./Blocks";
import { Rich } from "./Rich";
import { useStudy } from "./StudyProvider";

export function QuestionBank() {
  const { done, mark } = useStudy();
  const [chapter, setChapter] = useState("all");
  const [marks, setMarks] = useState(0);
  const [only, setOnly] = useState<"all" | "hot" | "school">("all");
  const list = bank.filter(
    (q) => (chapter === "all" || q.chapter === chapter) && (!marks || q.marks === marks) && (only === "all" || (only === "hot" ? q.hot : q.tag === "school")),
  );

  useEffect(() => {
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  const select = "rounded-lg border border-stone-300 px-3 py-2 text-sm";
  return (
    <div className="mt-5 space-y-3">
      <div className="flex flex-wrap gap-2">
        <select aria-label="Chapter" className={select} value={chapter} onChange={(e) => setChapter(e.target.value)}>
          <option value="all">Saare chapters</option>
          <option value="7">Ch 7 Triangles</option>
          <option value="8">Ch 8 Fractions</option>
          <option value="5">Ch 5 Data</option>
        </select>
        <select aria-label="Marks" className={select} value={marks} onChange={(e) => setMarks(Number(e.target.value))}>
          <option value={0}>Saare marks</option>
          {[1, 2, 3, 4].map((m) => <option key={m} value={m}>{m} mark</option>)}
        </select>
        <select aria-label="Type" className={select} value={only} onChange={(e) => setOnly(e.target.value as typeof only)}>
          <option value="all">Sab</option>
          <option value="hot">🔥 Must do</option>
          <option value="school">🏫 Online annual paper</option>
        </select>
        <span className="self-center text-sm text-stone-500">{list.length} questions</span>
      </div>
      {!list.length && <p className="text-stone-500">Is filter mein koi question nahi.</p>}
      {list.map((q) => (
        <div key={q.id} id={q.id} className="scroll-mt-16 rounded-lg border border-stone-200 p-4">
          <Meta q={q} />
          <p className="mt-1 font-medium"><Rich>{q.q}</Rich></p>
          {q.type === "mcq" && (
            <ul className="mt-1 grid gap-1 text-sm sm:grid-cols-2">
              {q.options.map((o, i) => <li key={o}>{"ABCD"[i]}) <Rich>{o}</Rich></li>)}
            </ul>
          )}
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-semibold text-indigo-700">Answer dekho (pehle khud try karo!)</summary>
            <Solution q={q} />
          </details>
          <label className="mt-2 flex items-center gap-2 text-sm">
            <input type="checkbox" checked={done.has(`bank:${q.id}`)} onChange={(e) => mark(`bank:${q.id}`, e.target.checked)} className="accent-emerald-600" />
            Practice ho gaya
          </label>
        </div>
      ))}
    </div>
  );
}

// 8 one-mark, 6 two-mark, 4 three-mark, 2 four-mark = 40 marks, balanced across chapters.
const PAPER = [
  "b7-1", "b7-3", "b8-1", "b8-2", "b8-4", "b5-1", "b5-2", "b5-3",
  "b7-5", "b7-6", "b8-5", "b8-8", "b5-5", "b5-6",
  "b7-8", "b7-9", "b8-9", "b5-12",
  "b7-11", "b5-10",
].map((id) => bank.find((q) => q.id === id)!);
const TOTAL = PAPER.reduce((s, q) => s + q.marks, 0);
const DURATION = 75 * 60;

export function MockTest() {
  const { addAttempt } = useStudy();
  const [stage, setStage] = useState<"start" | "writing" | "checking" | "result">("start");
  const [left, setLeft] = useState(DURATION);
  const [values, setValues] = useState<Record<string, string | number>>({});
  const [self, setSelf] = useState<Record<string, number>>({});

  useEffect(() => {
    if (stage !== "writing") return;
    const end = Date.now() + DURATION * 1000;
    const t = setInterval(() => {
      const remaining = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) setStage("checking");
    }, 1000);
    return () => clearInterval(t);
  }, [stage]);

  const scoreOf = (q: (typeof PAPER)[number]) => (q.type === "long" ? (self[q.id] ?? 0) : isCorrect(q, values[q.id]) ? q.marks : 0);
  const score = PAPER.reduce((s, q) => s + scoreOf(q), 0);
  const go = (s: typeof stage) => { setStage(s); window.scrollTo({ top: 0 }); };

  if (stage === "start") {
    return (
      <div className="mt-5 rounded-xl border border-stone-200 p-6">
        <p className="text-lg font-semibold">📝 Practice paper · {TOTAL} marks · 75 minutes</p>
        <p className="mt-1 text-stone-600">Copy aur compass saath rakho. MCQ aur numerical auto-check honge; long answers ko model answer dekh kar khud marks do — imaandari se 🙂</p>
        <p className="mt-1 text-xs text-stone-500">Ye humara practice paper hai, school ka official pattern alag ho sakta hai.</p>
        <button type="button" onClick={() => { setValues({}); setSelf({}); setLeft(DURATION); go("writing"); }} className="mt-4 rounded-lg bg-indigo-600 px-5 py-2.5 font-bold text-white">
          Start test
        </button>
      </div>
    );
  }

  const chapterName = { "7": "Triangles", "8": "Fractions", "5": "Data" } as const;
  return (
    <div className="mt-5 space-y-4">
      {stage === "writing" && (
        <div className="sticky top-12 z-10 flex items-center justify-between rounded-lg bg-stone-900 px-4 py-2 text-white">
          <span>⏱️ {String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</span>
          <button type="button" onClick={() => go("checking")} className="rounded-md bg-white px-3 py-1 text-sm font-bold text-stone-900">Submit</button>
        </div>
      )}
      {stage === "checking" && <p className="rounded-lg bg-amber-100 p-3 font-medium">Ab long answers ko model answer se match karke marks do, phir neeche “Result dekho” dabao.</p>}
      {stage === "result" && (
        <div className="rounded-xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 p-6 text-white">
          <p className="text-4xl font-black">{score}/{TOTAL}</p>
          <p className="mt-1 text-lg">{score >= TOTAL * 0.85 ? "🏆 Topper wali performance!" : score >= TOTAL * 0.6 ? "👏 Bahut accha — thodi practice aur." : "💪 Koi baat nahi. Neeche weak chapter revise karo, phir dobara."}</p>
          <ul className="mt-3 text-sm">
            {(["7", "8", "5"] as const).map((c) => {
              const qs = PAPER.filter((q) => q.chapter === c);
              return <li key={c}>{chapterName[c]}: {qs.reduce((s, q) => s + scoreOf(q), 0)}/{qs.reduce((s, q) => s + q.marks, 0)}</li>;
            })}
          </ul>
          <button type="button" onClick={() => go("start")} className="mt-3 rounded-lg bg-white px-4 py-2 font-bold text-indigo-700">Naya attempt</button>
        </div>
      )}
      {PAPER.map((q, i) => (
        <div key={q.id} className="rounded-lg border border-stone-200 p-4">
          <Meta q={q} />
          <p className="mt-1 font-medium">Q{i + 1}. <Rich>{q.q}</Rich></p>
          <AnswerInput q={q} value={values[q.id]} disabled={stage !== "writing"} onChange={(v) => setValues((p) => ({ ...p, [q.id]: v }))} />
          {stage !== "writing" && (
            <>
              <Solution q={q} />
              {q.type === "long" ? (
                <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  Apne marks:
                  <select disabled={stage === "result"} value={self[q.id] ?? 0} onChange={(e) => setSelf((p) => ({ ...p, [q.id]: Number(e.target.value) }))} className="rounded border border-stone-300 px-2 py-1">
                    {Array.from({ length: q.marks + 1 }, (_, m) => <option key={m} value={m}>{m}</option>)}
                  </select>
                  / {q.marks}
                </label>
              ) : (
                <p className="mt-1 text-sm font-bold">{scoreOf(q) ? `✅ ${q.marks}/${q.marks}` : `❌ 0/${q.marks}`}</p>
              )}
            </>
          )}
        </div>
      ))}
      {stage === "checking" && (
        <button type="button" onClick={() => { addAttempt("mock", "all", score, TOTAL); go("result"); }} className="rounded-lg bg-indigo-600 px-5 py-2.5 font-bold text-white">
          Result dekho 🎉
        </button>
      )}
    </div>
  );
}

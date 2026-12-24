"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bank } from "@/content/bank";
import { ch5 } from "@/content/ch5";
import { ch7 } from "@/content/ch7";
import { ch8 } from "@/content/ch8";
import { AnswerInput, ConceptBlock, isCorrect, Meta, QAToggle, Solution } from "./Blocks";
import { Diagram } from "./Diagram";
import { Rich } from "./Rich";
import { PageHeader } from "./Shell";
import { bestPct, useStudy } from "./StudyProvider";

const loading = () => <div className="h-[420px] animate-pulse rounded-2xl bg-slate-800" />;
const labs = {
  "7": dynamic(() => import("./three/TriangleLab"), { ssr: false, loading }),
  "8": dynamic(() => import("./three/FractionLab"), { ssr: false, loading }),
  "5": dynamic(() => import("./three/DataLab"), { ssr: false, loading }),
};

const TABS = [
  ["learn", "📖 Learn"],
  ["lab", "🧊 3D Lab"],
  ["qa", "📘 Textbook Q&A"],
  ["quiz", "🎮 Quiz"],
] as const;
type Tab = (typeof TABS)[number][0];

function Quiz({ chapter }: { chapter: "7" | "8" | "5" }) {
  const { addAttempt, attempts } = useStudy();
  const questions = bank.filter((q) => q.chapter === chapter && q.type !== "long");
  const [values, setValues] = useState<Record<string, string | number>>({});
  const [submitted, setSubmitted] = useState(false);
  const score = questions.filter((q) => isCorrect(q, values[q.id])).length;
  const best = bestPct(attempts, (a) => a.kind === "quiz" && a.chapter === chapter);

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">{questions.length} questions · Best score: {best}%</p>
      {questions.map((q, i) => (
        <div key={q.id} className={`rounded-lg border p-4 ${submitted ? (isCorrect(q, values[q.id]) ? "border-emerald-400" : "border-rose-400") : "border-stone-200"}`}>
          <Meta q={q} />
          <p className="mt-1 font-medium">
            Q{i + 1}. <Rich>{q.q}</Rich>
          </p>
          <AnswerInput q={q} value={values[q.id]} disabled={submitted} onChange={(v) => setValues((p) => ({ ...p, [q.id]: v }))} />
          {submitted && <Solution q={q} />}
        </div>
      ))}
      {submitted ? (
        <div className="rounded-xl bg-indigo-600 p-5 text-white">
          <p className="text-2xl font-bold">
            {score}/{questions.length} {score / questions.length >= 0.8 ? "🏆 Zabardast!" : score / questions.length >= 0.5 ? "👏 Accha hai!" : "💪 Practice se ho jaayega"}
          </p>
          <button type="button" onClick={() => { setValues({}); setSubmitted(false); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="mt-3 rounded-lg bg-white px-4 py-2 font-bold text-indigo-700">
            Dobara try karo
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={!Object.values(values).some((v) => v !== "")}
          onClick={() => { setSubmitted(true); addAttempt("quiz", chapter, score, questions.length); }}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 font-bold text-white disabled:opacity-40"
        >
          Submit quiz
        </button>
      )}
    </div>
  );
}

export function ChapterView({ id }: { id: "7" | "8" | "5" }) {
  const chapter = { "7": ch7, "8": ch8, "5": ch5 }[id];
  const [tab, setTab] = useState<Tab>("learn");
  const { done } = useStudy();
  const Lab = labs[id];

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    if (TABS.some(([v]) => v === t)) setTab(t as Tab);
  }, []);

  // Scroll to a #anchor once the right tab has rendered.
  useEffect(() => {
    const el = document.getElementById(window.location.hash.slice(1));
    if (!el) return;
    if (el instanceof HTMLDetailsElement) el.open = true;
    el.scrollIntoView();
  }, [tab]);

  const learnt = chapter.concepts.filter((c) => done.has(`concept:${c.id}`)).length;
  const groups = chapter.qa;

  return (
    <div className="pb-20">
      <PageHeader emoji={chapter.emoji} title={chapter.title} cover={chapter.cover}>
        <p className="text-sm font-medium">{chapter.book}</p>
        <p className="mt-1">{chapter.intro}</p>
      </PageHeader>
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        <div className="mt-4 flex items-center gap-3 text-sm">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(learnt / chapter.concepts.length) * 100}%` }} />
          </div>
          <span>{learnt}/{chapter.concepts.length} concepts</span>
          <a href={chapter.officialPdf} target="_blank" rel="noreferrer" className="font-semibold text-indigo-700 hover:underline">
            NCERT PDF ↗
          </a>
        </div>

        <div role="tablist" className="mt-5 flex gap-1 overflow-x-auto border-b border-stone-200">
          {TABS.map(([v, label]) => (
            <button
              key={v}
              role="tab"
              aria-selected={tab === v}
              type="button"
              onClick={() => { setTab(v); window.history.replaceState(null, "", `?tab=${v}`); }}
              className={`whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold ${tab === v ? "border-stone-900" : "border-transparent text-stone-500 hover:text-stone-800"}`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "learn" && (
          <>
            <nav className="my-4 rounded-lg bg-stone-50 p-4 text-sm">
              <p className="mb-1 font-semibold text-stone-500">Is page par</p>
              {chapter.concepts.map((c, i) => (
                <a key={c.id} href={`#${c.id}`} className="block py-0.5 hover:underline">
                  {done.has(`concept:${c.id}`) ? "✅" : c.emoji} {i + 1}. {c.title}
                </a>
              ))}
            </nav>
            {chapter.concepts.map((c, i) => (
              <ConceptBlock key={c.id} k={c} n={i + 1} />
            ))}
          </>
        )}
        {tab === "lab" && (
          <div className="mt-5">
            <Lab />
            {id === "7" && (
              <details className="mt-4 rounded-lg border border-stone-200 p-3">
                <summary className="cursor-pointer font-semibold">2D diagram bhi dekho (exam mein aise banana hai)</summary>
                <Diagram spec={{ type: "circles", sides: [8, 5, 6] }} />
              </details>
            )}
          </div>
        )}
        {tab === "qa" && (
          <div className="mt-5 space-y-2">
            <p className="text-sm text-stone-500">
              Book ke “Figure it Out” aur examples ke solutions. Figure-based sawaal (jinmein book ki picture chahiye) yahan shaamil nahi hain — unhe book se karo ya Ask Sir se concept revise karo.
            </p>
            {groups.map((q) => (
              <QAToggle key={q.id} item={q} />
            ))}
          </div>
        )}
        {tab === "quiz" && (
          <div className="mt-5">
            <Quiz chapter={id} />
          </div>
        )}

        <div className="mt-10 rounded-lg bg-indigo-50 p-4">
          Kuch atka hai? <Link href="/tutor" className="font-bold text-indigo-700 underline">Sir se pucho 🤖</Link>
        </div>
      </div>
    </div>
  );
}

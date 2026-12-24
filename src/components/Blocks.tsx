"use client";

import { useState } from "react";
import { TAG_LABEL } from "@/content/bank";
import { equal, parseValue } from "@/lib/math";
import type { BankQuestion, Concept, TextbookQA } from "@/lib/types";
import { Diagram } from "./Diagram";
import { Rich } from "./Rich";
import { useStudy } from "./StudyProvider";

export function ConceptBlock({ k, n }: { k: Concept; n: number }) {
  const { done, mark } = useStudy();
  const [shown, setShown] = useState<Record<number, number>>({});
  const [picked, setPicked] = useState<number | null>(null);
  const learnt = done.has(`concept:${k.id}`);

  return (
    <section id={k.id} className="scroll-mt-16 border-t border-stone-200 py-8">
      <h2 className="text-2xl font-bold">
        {k.emoji} {n}. {k.title}
      </h2>

      <div className="mt-3 flex gap-3 rounded-lg bg-sky-50 p-4">
        <span className="text-xl">🧊</span>
        <p>
          <b>Ice-breaker: </b>
          <Rich>{k.ice}</Rich>
        </p>
      </div>

      <ul className="mt-4 list-disc space-y-1.5 pl-6">
        {k.idea.map((i) => (
          <li key={i}>
            <Rich>{i}</Rich>
          </li>
        ))}
      </ul>

      {k.diagram && <Diagram spec={k.diagram} />}

      <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4">
        <b>⚡ Cheat code: </b>
        <Rich>{k.cheat}</Rich>
      </div>
      <div className="mt-2 rounded-lg bg-rose-50 p-4 text-rose-950">
        <b>⚠️ Galti mat karna: </b>
        <Rich>{k.trap}</Rich>
      </div>

      <h3 className="mt-5 font-semibold">✏️ Examples (ek-ek step kholo)</h3>
      {k.examples.map((ex, i) => {
        const count = shown[i] ?? 0;
        return (
          <div key={ex.q} className="mt-2 rounded-lg border border-stone-200 p-4">
            <p className="font-medium">
              <Rich>{ex.q}</Rich>
            </p>
            {count > 0 && (
              <>
                {ex.diagram && <Diagram spec={ex.diagram} />}
                <ol className="mt-2 space-y-1">
                  {ex.steps.slice(0, count).map((s, j) => (
                    <li key={s} className="flex gap-2">
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-600 text-xs font-bold text-white">{j + 1}</span>
                      <span>
                        <Rich>{s}</Rich>
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
            <button
              type="button"
              onClick={() => setShown((p) => ({ ...p, [i]: count >= ex.steps.length ? 0 : count + 1 }))}
              className="mt-2 rounded-md bg-stone-100 px-3 py-1 text-sm font-semibold hover:bg-stone-200"
            >
              {count === 0 ? "▶ Solve dikhao" : count < ex.steps.length ? "Next step →" : "↺ Band karo"}
            </button>
          </div>
        );
      })}

      <div className="mt-4 rounded-lg bg-stone-50 p-4">
        <p className="font-semibold">
          🧠 Quick check: <Rich>{k.check.q}</Rich>
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {k.check.options.map((o, i) => (
            <button
              key={o}
              type="button"
              onClick={() => {
                setPicked(i);
                if (i === k.check.answer) mark(`concept:${k.id}`, true);
              }}
              className={`rounded-lg border px-3 py-1.5 text-sm ${picked === i ? (i === k.check.answer ? "border-emerald-500 bg-emerald-100" : "border-rose-500 bg-rose-100") : "border-stone-300 bg-white hover:bg-stone-100"}`}
            >
              {o}
            </button>
          ))}
        </div>
        {picked !== null && (
          <p className="mt-2 text-sm">
            {picked === k.check.answer ? "🎉 Sahi! " : "Phir try karo — hint: "}
            <Rich>{k.check.why}</Rich>
          </p>
        )}
      </div>

      <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={learnt} onChange={(e) => mark(`concept:${k.id}`, e.target.checked)} className="h-4 w-4 accent-emerald-600" />
        {learnt ? "Samajh aa gaya ✅" : "Mujhe ye concept samajh aa gaya"}
      </label>
    </section>
  );
}

export function QAToggle({ item }: { item: TextbookQA }) {
  const { done, mark } = useStudy();
  const key = `qa:${item.id}`;
  return (
    <details id={item.id} className="group scroll-mt-16 rounded-lg border border-stone-200 bg-white">
      <summary className="flex cursor-pointer list-none gap-2 p-3 hover:bg-stone-50">
        <span className="transition group-open:rotate-90">▸</span>
        <span className="flex-1">
          <span className="mr-2 rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-500">{item.group}</span>
          {item.q}
        </span>
        {done.has(key) && <span aria-label="revised">✅</span>}
      </summary>
      <div className="border-t border-stone-100 px-8 py-3">
        {item.diagram && <Diagram spec={item.diagram} />}
        <ul className="space-y-1">
          {item.a.map((s) => (
            <li key={s}>
              <Rich>{s}</Rich>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => mark(key, !done.has(key))} className="mt-2 text-sm font-semibold text-indigo-700 hover:underline">
          {done.has(key) ? "Unmark" : "✔ Revised mark karo"}
        </button>
      </div>
    </details>
  );
}

export function isCorrect(q: BankQuestion, value: string | number | undefined): boolean {
  if (value === undefined) return false;
  if (q.type === "mcq") return value === q.answer;
  if (q.type === "num") {
    const given = parseValue(String(value));
    const want = parseValue(q.answer);
    return Boolean(given && want && equal(given, want));
  }
  return false;
}

export function Meta({ q }: { q: BankQuestion }) {
  return (
    <span className="flex flex-wrap items-center gap-1.5 text-xs">
      <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-semibold text-indigo-800">{q.marks} mark{q.marks > 1 ? "s" : ""}</span>
      <span className="rounded bg-stone-100 px-1.5 py-0.5 text-stone-600">{TAG_LABEL[q.tag]}</span>
      {q.hot && <span className="rounded bg-orange-100 px-1.5 py-0.5 font-semibold text-orange-800">🔥 Must do</span>}
    </span>
  );
}

export function Solution({ q }: { q: BankQuestion }) {
  return (
    <div className="mt-2 rounded-lg bg-emerald-50 p-3 text-emerald-950">
      {q.type === "mcq" && (
        <p className="font-semibold">
          Answer: <Rich>{q.options[q.answer]}</Rich>
        </p>
      )}
      {q.type === "num" && <p className="font-semibold">Answer: {q.answer}</p>}
      <ol className="list-decimal pl-5">
        {q.solution.map((s) => (
          <li key={s}>
            <Rich>{s}</Rich>
          </li>
        ))}
      </ol>
      {q.diagram && <Diagram spec={q.diagram} />}
    </div>
  );
}

export function AnswerInput({ q, value, onChange, disabled }: { q: BankQuestion; value: string | number | undefined; onChange: (v: string | number) => void; disabled?: boolean }) {
  if (q.type === "mcq") {
    return (
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {q.options.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={disabled}
            aria-pressed={value === i}
            onClick={() => onChange(i)}
            className={`rounded-lg border px-3 py-2 text-left ${value === i ? "border-indigo-600 bg-indigo-50 font-semibold" : "border-stone-300 hover:bg-stone-50"}`}
          >
            {"ABCD"[i]}) <Rich>{o}</Rich>
          </button>
        ))}
      </div>
    );
  }
  if (q.type === "num") {
    return (
      <input
        value={value === undefined ? "" : String(value)}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-label="Answer"
        placeholder="Answer (e.g. 3/10 ya 1 1/2)"
        className="mt-2 w-full max-w-xs rounded-lg border border-stone-300 px-3 py-2"
      />
    );
  }
  return <p className="mt-2 text-sm italic text-stone-500">✍️ Copy mein likho, phir model answer se match karo.</p>;
}

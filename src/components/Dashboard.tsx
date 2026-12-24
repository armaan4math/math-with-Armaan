"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { bank } from "@/content/bank";
import { ch5 } from "@/content/ch5";
import { ch7 } from "@/content/ch7";
import { ch8 } from "@/content/ch8";
import { bestPct, useStudy } from "./StudyProvider";

const Hero3D = dynamic(() => import("./three/Hero3D"), { ssr: false, loading: () => <div className="h-[260px] rounded-2xl bg-slate-800" /> });

export function examDays(now = new Date()) {
  // Next 6 January from today (today counts as 0 on exam day).
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let exam = new Date(today.getFullYear(), 0, 6);
  if (exam < today) exam = new Date(today.getFullYear() + 1, 0, 6);
  return { days: Math.round((exam.getTime() - today.getTime()) / 86_400_000), exam };
}

export function Dashboard() {
  const { done, attempts, loaded } = useStudy();
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(examDays().days), []);

  const chapters = [ch7, ch8, ch5].map((c) => {
    const learn = c.concepts.filter((k) => done.has(`concept:${k.id}`)).length / c.concepts.length;
    const qa = c.qa.filter((q) => done.has(`qa:${q.id}`)).length / c.qa.length;
    const quiz = bestPct(attempts, (a) => a.kind === "quiz" && a.chapter === c.id) / 100;
    return { c, learn, qa, quiz, score: learn * 0.5 + qa * 0.2 + quiz * 0.3 };
  });
  const mock = bestPct(attempts, (a) => a.kind === "mock") / 100;
  const readiness = Math.round((chapters.reduce((s, x) => s + x.score, 0) / 3) * 80 + mock * 20);
  const nextConcept = [ch7, ch8, ch5].flatMap((c) => c.concepts.map((k) => ({ k, c }))).find(({ k }) => !done.has(`concept:${k.id}`));

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-5">
        <p className="text-lg">
          🤗 <b>Beta, tension mat lo.</b> Tumne help maangi — ye sabse bada step tha. Sirf <b>3 chapters</b> hain, aur hum unhe story, 3D aur practice se karenge. Roz bas thoda time do.
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 p-4 text-center">
          <p className="text-sm text-stone-500">Exam · 6 January</p>
          <p className="text-4xl font-black text-rose-600">{days ?? "…"}</p>
          <p className="text-sm">din baaki</p>
        </div>
        <div className="rounded-xl border border-stone-200 p-4 text-center">
          <p className="text-sm text-stone-500">Exam readiness</p>
          <div
            className="mx-auto mt-2 grid h-20 w-20 place-items-center rounded-full"
            style={{ background: `conic-gradient(#10b981 ${readiness * 3.6}deg, #e7e5e4 0)` }}
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-lg font-black">{loaded ? `${readiness}%` : "…"}</span>
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 p-4">
          <p className="text-sm text-stone-500">Aaj ka next step</p>
          {nextConcept ? (
            <>
              <p className="mt-1 font-semibold">{nextConcept.k.emoji} {nextConcept.k.title}</p>
              <Link href={`/chapter/${nextConcept.c.slug}#${nextConcept.k.id}`} className="mt-2 inline-block rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-bold text-white">
                Shuru karo →
              </Link>
            </>
          ) : (
            <>
              <p className="mt-1 font-semibold">🏆 Saare concepts done!</p>
              <Link href="/mock" className="mt-2 inline-block rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-bold text-white">Mock test do →</Link>
            </>
          )}
        </div>
      </div>

      <div className="mt-4"><Hero3D /></div>

      <h2 className="mt-8 text-xl font-bold">📚 Tumhare 3 chapters</h2>
      <div className="mt-3 grid gap-4 md:grid-cols-3">
        {chapters.map(({ c, learn, qa, quiz }) => (
          <Link key={c.id} href={`/chapter/${c.slug}`} className="overflow-hidden rounded-xl border border-stone-200 transition hover:-translate-y-1 hover:shadow-xl">
            <div className={`h-16 bg-gradient-to-r ${c.cover}`} />
            <div className="p-4">
              <p className="-mt-9 text-4xl">{c.emoji}</p>
              <h3 className="mt-1 font-bold leading-tight">{c.title}</h3>
              <p className="text-xs text-stone-500">{c.book}</p>
              {([["Concepts", learn], ["Textbook Q", qa], ["Best quiz", quiz]] as const).map(([label, v]) => (
                <div key={label} className="mt-2 text-xs">
                  <div className="flex justify-between"><span>{label}</span><span>{Math.round(v * 100)}%</span></div>
                  <div className="h-1.5 rounded-full bg-stone-200"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${v * 100}%` }} /></div>
                </div>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <h2 className="mt-8 text-xl font-bold">🚀 Kaise padhna hai</h2>
      <ol className="mt-3 space-y-2">
        {[
          ["🧊", "Ice-breaker story padho, phir concept aur cheat code.", "/chapter/triangles"],
          ["🧱", "3D Lab mein khud cheezein hilao — dekh ke yaad rehta hai.", "/chapter/fractions?tab=lab"],
          ["🤖", "Jahan atko, Sir se step-by-step solve karwao.", "/tutor"],
          ["🎯", `${bank.length} expected questions karo, phir timed mock test.`, "/bank"],
        ].map(([e, t, h]) => (
          <li key={t}>
            <Link href={h} className="flex gap-3 rounded-lg border border-stone-200 p-3 hover:bg-stone-50">
              <span>{e}</span>
              {t}
            </Link>
          </li>
        ))}
      </ol>

      {attempts.length > 0 && (
        <>
          <h2 className="mt-8 text-xl font-bold">📈 Recent results</h2>
          <table className="mt-3 w-full text-left text-sm">
            <thead><tr className="border-b text-stone-500"><th className="py-1">Test</th><th>Chapter</th><th>Score</th><th>Date</th></tr></thead>
            <tbody>
              {attempts.slice(0, 6).map((a) => (
                <tr key={a.id} className="border-b border-stone-100">
                  <td className="py-1.5">{a.kind === "mock" ? "📝 Mock" : "🎮 Quiz"}</td>
                  <td>{a.chapter === "all" ? "All" : `Ch ${a.chapter}`}</td>
                  <td className="font-bold">{a.score}/{a.total}</td>
                  <td>{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

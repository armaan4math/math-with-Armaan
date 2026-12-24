"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { bank } from "@/content/bank";
import { ch5 } from "@/content/ch5";
import { ch7 } from "@/content/ch7";
import { ch8 } from "@/content/ch8";
import { pageNav } from "@/content/extras";
import { OfflineStatus } from "./OfflineKit";
import { useStudy } from "./StudyProvider";

const index = [
  ...pageNav.map((p) => ({ href: p.href, title: `${p.emoji} ${p.label}`, text: p.label })),
  ...[ch7, ch8, ch5].flatMap((c) => [
    ...c.concepts.map((k) => ({ href: `/chapter/${c.slug}#${k.id}`, title: `${k.emoji} ${k.title}`, text: `${k.title} ${k.idea.join(" ")}` })),
    ...c.qa.map((q) => ({ href: `/chapter/${c.slug}?tab=qa#${q.id}`, title: `📘 ${q.q}`, text: q.q })),
  ]),
  ...bank.map((q) => ({ href: `/bank#${q.id}`, title: `🎯 ${q.q}`, text: q.q })),
];

function Search({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);
  const results = useMemo(() => index.filter((i) => i.text.toLowerCase().includes(q.toLowerCase())).slice(0, 12), [q]);
  const go = (href: string) => {
    onClose();
    // A full navigation keeps #anchors and ?tab= reliable even on the same page.
    if (href.includes("#") || href.includes("?")) window.location.assign(href);
    else router.push(href);
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/40 p-4 pt-[10vh]" onClick={onClose}>
      <div className="mx-auto max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <input
          ref={input}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && results[0] && go(results[0].href)}
          placeholder="Search: median, reciprocal, altitude…"
          className="w-full border-b border-stone-200 px-4 py-3 text-base outline-none"
        />
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((r) => (
            <li key={r.href}>
              <button type="button" onClick={() => go(r.href)} className="w-full truncate rounded-lg px-3 py-2 text-left text-sm hover:bg-stone-100">
                {r.title}
              </button>
            </li>
          ))}
          {!results.length && <li className="p-3 text-sm text-stone-500">Kuch nahi mila. “Ask Sir” se pucho 🙂</li>}
        </ul>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const { error } = useStudy();

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearch((s) => !s);
      }
      if (e.key === "Escape") setSearch(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = pageNav.find((p) => p.href === path);

  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-stone-200 bg-[#f7f6f3] p-3 transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 print:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="mb-3 flex items-center gap-2 px-2 py-1">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-indigo-600 text-sm font-black text-white">M</span>
          <span className="whitespace-nowrap text-[15px] font-semibold">Maths with Armaan Sir</span>
        </div>
        <button type="button" onClick={() => setSearch(true)} className="mb-2 flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-stone-500 hover:bg-stone-200/70">
          <span>🔍 Search</span>
          <kbd className="rounded border border-stone-300 px-1 text-[10px]">Ctrl K</kbd>
        </button>
        <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-stone-400">Pages</p>
        <nav className="flex-1 space-y-0.5 overflow-y-auto">
          {pageNav.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium ${path === p.href ? "bg-stone-200 text-stone-900" : "text-stone-600 hover:bg-stone-200/60"}`}
            >
              <span>{p.emoji}</span>
              {p.label}
            </Link>
          ))}
        </nav>
        <p className="rounded-lg bg-white p-3 text-xs text-stone-500">“Roz thoda, par roz.” Aap kar sakte ho 💪</p>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-stone-100 bg-white/90 px-4 py-2 text-sm backdrop-blur print:hidden">
          <button type="button" onClick={() => setOpen(true)} className="rounded-md px-2 py-1 text-lg hover:bg-stone-100 lg:hidden" aria-label="Menu kholo">
            ☰
          </button>
          <span className="truncate text-stone-500">
            Maths with Armaan Sir<span className="hidden sm:inline"> / <span className="text-stone-900">{current ? `${current.emoji} ${current.label}` : "Page"}</span></span>
          </span>
          <OfflineStatus />
          <Link href="/tutor" className="ml-auto whitespace-nowrap rounded-full bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-500">
            🤖 Doubt?
          </Link>
        </header>
        {error && <div className="bg-rose-100 px-4 py-2 text-sm text-rose-800" role="alert">{error}</div>}
        <main>{children}</main>
      </div>
      {search && <Search onClose={() => setSearch(false)} />}
    </div>
  );
}

export function PageHeader({ emoji, title, cover, children }: { emoji: string; title: string; cover: string; children?: ReactNode }) {
  return (
    <>
      <div className={`h-32 w-full bg-gradient-to-r sm:h-40 ${cover} print:hidden`} />
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        <div className="-mt-9 text-6xl drop-shadow print:mt-4">{emoji}</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {children && <div className="mt-2 text-stone-600">{children}</div>}
      </div>
    </>
  );
}

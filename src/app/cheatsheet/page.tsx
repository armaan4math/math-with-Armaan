import { PrintButton } from "@/components/PrintButton";
import { Rich } from "@/components/Rich";
import { PageHeader } from "@/components/Shell";
import { cheats, mistakes } from "@/content/extras";

export default function CheatPage() {
  return (
    <>
      <PageHeader emoji="⚡" title="Cheat Codes" cover="from-yellow-400 via-amber-500 to-orange-500">
        <p>Ek page mein saare formulas — exam se pehle 10 minute.</p>
      </PageHeader>
      <div className="mx-auto max-w-4xl space-y-4 px-4 pb-20 pt-4 sm:px-8">
        <PrintButton />
        {cheats.map((c) => (
          <section key={c.chapter} className={`rounded-xl border-2 p-4 ${c.color}`}>
            <h2 className="text-lg font-bold">{c.chapter}</h2>
            <dl className="mt-2 grid gap-2 sm:grid-cols-2">
              {c.items.map(([k, v]) => (
                <div key={k} className="rounded-lg bg-white p-3">
                  <dt className="text-xs font-bold uppercase text-stone-500">{k}</dt>
                  <dd>
                    <Rich>{v}</Rich>
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section className="rounded-xl border-2 border-rose-300 bg-rose-50 p-4">
          <h2 className="text-lg font-bold">⚠️ Top galtiyan</h2>
          <ul className="mt-2 space-y-1">
            {mistakes.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

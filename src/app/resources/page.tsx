import { PageHeader } from "@/components/Shell";
import { resources } from "@/content/extras";

export default function ResourcesPage() {
  return (
    <>
      <PageHeader emoji="🌐" title="Resources" cover="from-sky-500 via-blue-500 to-indigo-600">
        <p>Extra help: NCERT, Khan Academy, Physics Wallah, QANDA aur tools. (Bahar ki websites — nayi tab mein khulengi.)</p>
      </PageHeader>
      <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
        {resources.map((g) => (
          <section key={g.group} className="mt-6">
            <h2 className="text-lg font-bold">{g.group}</h2>
            <ul className="mt-2 divide-y divide-stone-100 rounded-xl border border-stone-200">
              {g.items.map((i) => (
                <li key={i.href}>
                  <a href={i.href} target="_blank" rel="noreferrer" className="flex justify-between gap-3 p-3 hover:bg-stone-50">
                    <span>{i.label}</span>
                    <span>↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

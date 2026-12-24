import { Dashboard } from "@/components/Dashboard";
import { PageHeader } from "@/components/Shell";

export default function HomePage() {
  return (
    <>
      <PageHeader emoji="🙏" title="Sir, please! — Haan beta, chalo padhte hain" cover="from-violet-600 via-indigo-500 to-sky-400">
        <p>Class 7 Ganita Prakash · Triangles, Fractions aur Data · story → 3D → practice → confidence</p>
      </PageHeader>
      <Dashboard />
    </>
  );
}

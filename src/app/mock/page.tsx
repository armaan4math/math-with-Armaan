import { MockTest } from "@/components/Practice";
import { PageHeader } from "@/components/Shell";

export default function MockPage() {
  return (
    <>
      <PageHeader emoji="📝" title="Mock Test" cover="from-slate-700 via-slate-600 to-indigo-500">
        <p>Exam jaisa timer, turant result.</p>
      </PageHeader>
      <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
        <MockTest />
      </div>
    </>
  );
}

import { PageHeader } from "@/components/Shell";
import { TutorChat } from "@/components/TutorChat";

export default function TutorPage() {
  return (
    <>
      <PageHeader emoji="🤖" title="Ask Sir" cover="from-fuchsia-500 via-violet-500 to-indigo-500">
        <p>Sum likho, step-by-step solution pao. Quiz bhi maang sakte ho.</p>
      </PageHeader>
      <div className="mx-auto max-w-4xl px-4 pb-10 sm:px-8">
        <TutorChat />
      </div>
    </>
  );
}

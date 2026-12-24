import { QuestionBank } from "@/components/Practice";
import { PageHeader } from "@/components/Shell";

export default function BankPage() {
  return (
    <>
      <PageHeader emoji="🎯" title="Expected Questions" cover="from-rose-500 via-red-500 to-orange-400">
        <p>Har sawaal par uska asli source likha hai.</p>
        <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Sach baat: Ganita Prakash nayi book hai (2025-26 se), isliye saalon purana “previous year” bank exist nahi karta. “🏫 Online annual paper” wale sawaal abhyas.co.in par published 2025-26 paper se hain (link Resources mein); baaki textbook ya practice sawaal hain. “🔥 Must do” humara andaaza hai, guarantee nahi.
        </p>
      </PageHeader>
      <div className="mx-auto max-w-4xl px-4 pb-20 sm:px-8">
        <QuestionBank />
      </div>
    </>
  );
}

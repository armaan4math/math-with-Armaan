import type { Metadata } from "next";
import { DownloadPanel } from "@/components/DownloadPanel";
import { PageHeader } from "@/components/Shell";

export const metadata: Metadata = {
  title: "Download — Offline App | Maths with Armaan Sir",
  description:
    "Install Maths with Armaan Sir on a laptop or phone and study all three chapters without internet.",
};

export default function DownloadPage() {
  return (
    <>
      <PageHeader
        emoji="📲"
        title="App download karo — bina internet, hamesha"
        cover="from-indigo-600 via-violet-500 to-rose-400"
      >
        <p>
          Exam se pehle network na ho, toh koi baat nahi. Ye app laptop aur
          phone mein ek Assli App ki tarah install hota hai aur poora offline
          chalta hai.
        </p>
      </PageHeader>

      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-8">
        <div className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <b>Sach baat:</b> ye app web technology par bana hai, isliye iska{" "}
          <b>.exe</b> file nahi banta. .exe ki jagah browser ka{" "}
          <b>“Install App”</b> use hota hai — result bilkul wahi: desktop/phone
          par icon, app apni window mein khulta hai, aur internet band ho to bhi
          chalta hai. Neeche ek button hai.
        </div>

        <div className="mt-6">
          <DownloadPanel />
        </div>

        <h2 className="mt-10 text-xl font-bold">
          Offline mein kya-kya chalega
        </h2>
        <ul className="mt-2 grid gap-2 text-sm sm:grid-cols-2">
          {[
            "Saare chapters: story, concept, cheat codes",
            "3D labs — triangles, fraction slab, dot plot",
            "Textbook Q&A aur Expected Question Bank",
            "Sir ka tutor (sums, angles, mean-median — sab rules app ke andar hain)",
            "Mock test aur score, timer ke saath",
            "Study plan aur progress — device par save",
            "Print / Save as PDF for each chapter",
            "Search (Ctrl K) — poora index app ke andar hai",
          ].map((t) => (
            <li key={t} className="rounded-lg bg-stone-50 px-3 py-2">
              ✅ {t}
            </li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-bold">Ek hi app, do devices?</h2>
        <p className="mt-2 text-sm text-stone-700">
          Progress ek <b>device code</b> se judi hoti hai. Agar phone aur laptop
          dono par same progress chahiye, to dono par internet ke saath ek hi
          baar app kholo — server wali copy dono par aa jaayegi. Poora offline
          mode device ka apna data use karta hai, isliye kuch bhi khoonta nahi.
        </p>

        <p className="mt-8 rounded-2xl bg-stone-900 px-4 py-3 text-sm text-white">
          💡 Best strategy: aaj hi install karo, <b>“Save ALL for offline”</b>{" "}
          dabao, phir Wi-Fi band karke 2 minute test karo. Exam wale din network
          ki tension khatam.
        </p>
      </div>
    </>
  );
}

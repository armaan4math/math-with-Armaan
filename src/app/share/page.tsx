import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/Shell";
import { ShareTools } from "@/components/ShareTools";

export const metadata: Metadata = {
  title: "Share with Students | Maths with Armaan Sir",
  description:
    "Send the app link to your class, print a QR poster, and install it on every phone.",
};

export default function SharePage() {
  return (
    <>
      <PageHeader
        emoji="📤"
        title="Students ke saath share karo"
        cover="from-emerald-600 via-teal-500 to-sky-500"
      >
        <p>
          Link bhejna ho, QR poster chipkana ho, ya har phone par app install
          karwana ho — ye page teacher ke liye hai.
        </p>
      </PageHeader>

      <div className="mx-auto max-w-4xl px-4 pb-16 sm:px-8">
        <div className="mt-6">
          <ShareTools />
        </div>

        <h2 className="mt-10 text-xl font-bold">
          Ya apna permanent address lagao (best option)
        </h2>
        <p className="mt-1 text-sm text-stone-600">
          Ye link abhi ek <b>test/preview</b> par chal raha hai. Class ke liye
          ek permanent, free address behtar hai — 10 minute ka kaam:
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          <li>
            Is project ko apne <b>GitHub</b> repository par daalo (poora folder,{" "}
            <code>.env</code> chhod kar).
          </li>
          <li>
            <b>vercel.com</b> par free account →{" "}
            <i>Add New → Project → Import GitHub repo</i> → Framework khud{" "}
            <i>Next.js</i> pahchaan lega → <b>Deploy</b>.
          </li>
          <li>
            <b>Database variable khaali chhod do</b> — app bina database ke bhi
            poora chalta hai (progress bachche ke device par save hota hai).
          </li>
          <li>
            Deploy ke baad jo <code>….vercel.app</code> link mile, use upar wale
            page par bhejo/QR banao. (Apna domain chahiye to Vercel → Settings →
            Domains.)
          </li>
          <li>
            Chaaho to baad mein free <b>Neon</b> Postgres jod sakte ho:{" "}
            <code>DATABASE_URL</code> environment variable daalo aur{" "}
            <code>npm run db:push</code> chalao — tab class ka progress server
            par bhi dikhega.
          </li>
        </ol>
        <p className="mt-3 text-sm text-stone-600">
          Doosre aasaan hosts: <b>Netlify</b> (same GitHub import) ya koi bhi
          VPS. Koi paisa nahi lagta.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <Link
            href="/download"
            className="rounded-2xl border border-stone-200 p-4 hover:bg-stone-50"
          >
            <p className="font-bold">📲 Offline install ke steps</p>
            <p className="mt-1 text-sm text-stone-600">
              Windows, Android aur iPhone ke liye alag-alag.
            </p>
          </Link>
          <Link
            href="/cheatsheet"
            className="rounded-2xl border border-stone-200 p-4 hover:bg-stone-50"
          >
            <p className="font-bold">📄 Paper par dena ho?</p>
            <p className="mt-1 text-sm text-stone-600">
              Cheat Codes &amp; chapter pages → Print / Save as PDF.
            </p>
          </Link>
        </div>
      </div>
    </>
  );
}

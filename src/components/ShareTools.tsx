"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import QRCode from "qrcode";

const noSubscribe = () => () => {};
/** The link is only known in the browser, so read it as an external store (no hydration guess). */
const useClientUrl = () =>
  useSyncExternalStore(
    noSubscribe,
    () => window.location.origin + "/",
    () => "",
  );

const MESSAGE = (url: string) =>
  `Class 7 Maths — Triangles, Fractions & Data 📐\n3D labs, practice questions, doubt solver — offline bhi chalega.\nKholein: ${url}\n\nPhone: Chrome menu ⋮ → "Add to Home screen" / Install app\nLaptop: menu ⋮ → Apps → Install`;

export function ShareTools() {
  const url = useClientUrl();
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState("");

  const copy = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      setTimeout(() => setCopied(""), 2200);
    } catch {
      setCopied("Copy nahi hua — text long-press karke copy karo");
      setTimeout(() => setCopied(""), 3000);
    }
  };

  useEffect(() => {
    if (!url) return;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 640,
      color: { dark: "#1e293b", light: "#ffffff" },
    })
      .then(setQr)
      .catch(() => setQr(""));
  }, [url]);

  const encoded = encodeURIComponent(MESSAGE(url));

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm print:border-0 print:shadow-none">
        <h2 className="font-bold">1️⃣ Ye raha app ka link</h2>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded-lg bg-stone-100 px-3 py-2 text-sm">
            {url || "loading…"}
          </code>
          <button
            type="button"
            onClick={() => copy("Link", url)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
          >
            📋 Copy link
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encoded}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-[#25D366] px-4 py-2 text-sm font-bold text-white"
          >
            💬 WhatsApp group par bhejo
          </a>
          <a
            href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encoded}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-[#229ED9] px-4 py-2 text-sm font-bold text-white"
          >
            ✈️ Telegram
          </a>
          <a
            href={`viber://forward?text=${encoded}`}
            className="rounded-lg bg-[#7360F2] px-4 py-2 text-sm font-bold text-white"
          >
            📞 Viber
          </a>
          <a
            href={`mailto:?subject=Class 7 Maths app&body=${encoded}`}
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-bold"
          >
            ✉️ Email
          </a>
        </div>
        <button
          type="button"
          onClick={() => copy("Message", MESSAGE(url))}
          className="mt-3 text-sm font-semibold text-indigo-700 underline"
        >
          Poora message copy karo (link + install steps)
        </button>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm print:border-0 print:shadow-none">
        <h2 className="font-bold">
          2️⃣ QR code — class ke board par project karo ya print karke chipkao
        </h2>
        <div className="mt-3 flex flex-wrap items-center gap-5">
          {qr ? (
            /* eslint-disable-next-line @next/next/no-img-element -- the QR is a data URL generated in the browser */
            <img
              src={qr}
              alt={`QR code pointing to ${url}`}
              width={190}
              height={190}
              className="rounded-xl border border-stone-200 bg-white p-1"
            />
          ) : (
            <div className="grid h-48 w-48 place-items-center rounded-xl border border-dashed border-stone-300 text-sm text-stone-500">
              QR ban raha hai…
            </div>
          )}
          <div className="space-y-2 text-sm">
            <p>
              Student phone ke camera se ye code scan kare → link khulega →{" "}
              <b>⋮ → Install app</b>.
            </p>
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-lg bg-stone-900 px-4 py-2 font-bold text-white print:hidden"
            >
              🖨️ QR poster print karo
            </button>
          </div>
        </div>
        <div className="mt-4 hidden border-t border-stone-300 pt-4 text-center print:block">
          <p className="text-2xl font-bold">Maths with Armaan Sir</p>
          <p className="mt-1 break-all">{url}</p>
          <p className="mt-1 text-sm">
            Class 7 · Ganita Prakash · Triangles, Fractions, Data · offline bhi
            chalega
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="font-bold">3️⃣ Ek baar mein 30 students ko kaise dein</h2>
        <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm">
          <li>
            Ye page kholo → <b>WhatsApp group par bhejo</b> button dabao → class
            group mein bhej do.
          </li>
          <li>
            Bachche link khol kar <b>⋮ → Add to Home screen / Install app</b>{" "}
            dabayein.
          </li>
          <li>
            Phir app ke andar <b>Download → Save ALL for offline</b> dabayein —
            ek hi baar.
          </li>
          <li>Uske baad unhe network ki zaroorat nahi. Exam wale din bhi.</li>
        </ol>
        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
          ⚠️ Har bachche ka progress uske device par save hota hai. Same
          progress do devices par chahiye to dono par ek hi browser profile use
          karo, ya teacher ke paas database wala host lagwao.
        </p>
      </section>
    </div>
  );
}

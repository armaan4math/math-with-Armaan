// "Sir" — a rule-based tutor for the three exam chapters. Every number is computed, never guessed.
import { bank } from "../content/bank";
import { ch5 } from "../content/ch5";
import { ch7 } from "../content/ch7";
import { ch8 } from "../content/ch8";
import { equal, normalise, parseValue, solve } from "./math";
import type { TutorReply } from "./types";

const r = String.raw;
const concepts = [ch7, ch8, ch5].flatMap((c) => c.concepts.map((k) => ({ ...k, slug: c.slug })));

const fmt = (n: number) => String(Math.round(n * 100) / 100);
const numbers = (s: string) => (s.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

export function median(v: number[]) {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function triangleReply(raw: number[]): TutorReply {
  const [a, b, c] = raw;
  if (raw.some((x) => x <= 0)) return { text: ["Side ki length 0 ya negative nahi ho sakti beta 🙂"] };
  const [x, y, z] = [...raw].sort((p, q) => p - q);
  const ok = x + y > z + 1e-9;
  const kind = x === z ? "Equilateral" : x === y || y === z ? "Isosceles" : "Scalene";
  return {
    text: [ok ? `✅ **Haan, triangle banega!** (${kind})` : "❌ **Nahi banega.**"],
    steps: [
      { title: "Sabse badi side dhundo", body: `Largest $= ${z}$` },
      { title: "Baaki do ko jodo", body: `$${x} + ${y} = ${fmt(x + y)}$` },
      { title: "Compare karo", body: ok ? `$${fmt(x + y)} > ${z}$ → circles do points par kaatte hain.` : Math.abs(x + y - z) < 1e-9 ? `$${fmt(x + y)} = ${z}$ → circles sirf touch karte hain (seedhi line).` : `$${fmt(x + y)} < ${z}$ → circles milte hi nahi.` },
    ],
    diagram: { type: "circles", sides: [a, b, c] },
    links: [{ href: "/chapter/triangles?tab=lab", label: "3D mein dekho →" }],
  };
}

function angleReply(nums: number[], exterior: boolean): TutorReply {
  const [A, B] = nums;
  if (exterior) {
    if (A <= 0 || B <= 0 || A + B >= 180) return { text: ["Do interior angles ka sum 180° se kam hona chahiye."] };
    return {
      text: [`Exterior angle = **${fmt(A + B)}°**`],
      steps: [{ title: "Exterior = do door wale angles ka sum", body: `$${A}^\\circ + ${B}^\\circ = ${fmt(A + B)}^\\circ$` }],
      diagram: { type: "exterior", A, B },
    };
  }
  if (A <= 0 || B <= 0 || A + B >= 180) {
    return { text: [`❌ $${A} + ${B} = ${fmt(A + B)}^\\circ$ — 180° se kam nahi, isliye **triangle possible nahi**.`] };
  }
  const C = 180 - A - B;
  const max = Math.max(A, B, C);
  return {
    text: [`Third angle = **${fmt(C)}°** — ye ${max > 90 ? "obtuse" : max === 90 ? "right" : "acute"}-angled triangle hai.`],
    steps: [
      { title: "Angle sum property", body: r`$\angle A+\angle B+\angle C = 180^\circ$` },
      { title: "Ghatao", body: `$\\angle C = 180 - (${A} + ${B}) = ${fmt(C)}^\\circ$` },
    ],
    diagram: { type: "angles", A, B },
  };
}

function statsReply(v: number[]): TutorReply {
  const sum = v.reduce((a, b) => a + b, 0);
  const sorted = [...v].sort((a, b) => a - b);
  const n = v.length;
  const mean = sum / n;
  const med = median(v);
  return {
    text: [`**Mean = ${fmt(mean)}**, **Median = ${fmt(med)}**, **Range = ${fmt(sorted[n - 1] - sorted[0])}**`],
    steps: [
      { title: "Jodo", body: `Sum $= ${fmt(sum)}$, count $= ${n}$` },
      { title: "Mean = sum ÷ count", body: `$${fmt(sum)} \\div ${n} = ${fmt(mean)}$` },
      { title: "Sort karo", body: sorted.join(", ") },
      { title: "Median", body: n % 2 ? `Beech wala (${(n + 1) / 2}th) $= ${fmt(med)}$` : `Beech ke do: $(${sorted[n / 2 - 1]} + ${sorted[n / 2]}) \\div 2 = ${fmt(med)}$` },
      { title: "Range = max − min", body: `$${sorted[n - 1]} - ${sorted[0]} = ${fmt(sorted[n - 1] - sorted[0])}$` },
    ],
    diagram: { type: "dots", data: v },
  };
}

const TOPICS: [RegExp, string][] = [
  [/altitude|height|unchai/, "c7-altitude"],
  [/exterior|bahari/, "c7-exterior"],
  [/angle sum|sum of angle|180/, "c7-anglesum"],
  [/inequality|banega|possible/, "c7-inequality"],
  [/\bsas\b|\basa\b|included/, "c7-sas-asa"],
  [/construct|compass|sss|banana/, "c7-construct"],
  [/equilateral|isosceles|scalene|acute|obtuse|type/, "c7-basics"],
  [/reciprocal|divi|bhaag|kcf/, "c8-div"],
  [/cancel|lowest|simplif/, "c8-cancel"],
  [/bada|chhota|greater|lesser/, "c8-compare"],
  [/word problem|sawaal/, "c8-word"],
  [/whole/, "c8-whole"],
  [/multiply|multiplication|guna|fraction|area/, "c8-mult"],
  [/outlier/, "c5-outlier"],
  [/median/, "c5-median"],
  [/mean|average|ausat/, "c5-mean"],
  [/dot plot|range|variab/, "c5-dotplot"],
  [/bar graph|double bar|graph/, "c5-bar"],
  [/statistic/, "c5-question"],
  [/triangle|tribhuj/, "c7-basics"],
];

function conceptReply(id: string): TutorReply {
  const k = concepts.find((c) => c.id === id)!;
  return {
    text: [`${k.emoji} **${k.title}**`, `🧊 ${k.ice}`, ...k.idea.map((i) => `• ${i}`), `⚡ Cheat code: ${k.cheat}`, `⚠️ Trap: ${k.trap}`],
    diagram: k.diagram,
    links: [{ href: `/chapter/${k.slug}#${k.id}`, label: "Poora lesson + examples →" }],
  };
}

function quizReply(msg: string): TutorReply {
  const chapter = /triangle|angle|ch(apter)?\s*7/.test(msg) ? "7" : /fraction|ch(apter)?\s*8/.test(msg) ? "8" : /data|mean|median|ch(apter)?\s*5/.test(msg) ? "5" : null;
  const pool = bank.filter((q) => q.type !== "long" && (!chapter || q.chapter === chapter));
  const q = pool[Math.floor(Math.random() * pool.length)];
  const opts = q.type === "mcq" ? q.options.map((o, i) => `${"ABCD"[i]}) ${o}`) : [];
  return {
    text: ["🎯 **Practice question:**", q.q, ...opts, q.type === "mcq" ? "_Jawab mein A / B / C / D likho._" : "_Sirf answer likho._"],
    diagram: q.type === "num" ? undefined : q.diagram,
    quizId: q.id,
  };
}

function checkQuiz(msg: string, quizId: string): TutorReply | null {
  const q = bank.find((b) => b.id === quizId);
  if (!q || q.type === "long") return null;
  let correct: boolean;
  if (q.type === "mcq") {
    const m = msg.trim().match(/^\(?([a-d])\)?\.?$/i);
    if (!m) return null;
    correct = m[1].toLowerCase().charCodeAt(0) - 97 === q.answer;
  } else {
    const given = parseValue(msg);
    const want = parseValue(q.answer);
    if (!given || !want) return null;
    correct = equal(given, want);
  }
  return {
    text: [correct ? "🎉 **Bilkul sahi! Shabaash!**" : "🤏 **Thoda sa miss hua — koi baat nahi.** Solution dekho:"],
    steps: q.solution.map((s, i) => ({ title: `Step ${i + 1}`, body: s })),
    links: [{ href: "/tutor?ask=quiz", label: "Agla question →" }],
  };
}

export function tutorReply(input: string, pendingQuizId?: string): TutorReply {
  const raw = input.trim().slice(0, 400);
  const msg = raw.toLowerCase();

  if (pendingQuizId) {
    const checked = checkQuiz(raw, pendingQuizId);
    if (checked) return checked;
  }
  if (/quiz|question do|practice|test me|sawaal (do|pucho)/.test(msg)) return quizReply(msg);

  const nums = numbers(msg);

  if (/exterior|bahari/.test(msg) && nums.length >= 2) return angleReply(nums, true);
  if (/angle|kon\b|degree|°/.test(msg) && nums.length === 2) return angleReply(nums, false);
  if (/\bangles?\b|°|degree/.test(msg) && nums.length === 3) {
    const sum = nums.reduce((s, v) => s + v, 0);
    const ok = sum === 180 && nums.every((v) => v > 0);
    return {
      text: [ok ? "✅ **Haan**, ye triangle ke angles ho sakte hain." : "❌ **Nahi**, ye triangle ke angles nahi ho sakte."],
      steps: [{ title: "Teeno jodo", body: `$${nums.join(" + ")} = ${fmt(sum)}^\\circ$ ${ok ? "" : "(180° aur teeno positive chahiye)"}` }],
    };
  }
  if (/mean|median|average|range|ausat|data/.test(msg) && nums.length >= 2) return statsReply(nums.slice(0, 60));
  if (/triangle|tribhuj|side|banega|△/.test(msg) && nums.length === 3) return triangleReply(nums);
  if (/^\s*-?\d+(\.\d+)?(\s*,\s*-?\d+(\.\d+)?){3,}\s*$/.test(msg)) return statsReply(nums.slice(0, 60));

  // Fraction / arithmetic expression hidden inside a Hinglish sentence.
  const cleaned = normalise(
    msg
      .replace(/multipl(y|ied)( by)?|\binto\b|\btimes\b/g, "*")
      .replace(/divided? by|\bdivide\b|bhaag/g, "÷")
      .replace(/\bplus\b/g, "+")
      .replace(/\bminus\b/g, "-")
      .replace(/(\d)\s*(of|ka|ki|ke)\s*(?=\d)/g, "$1*"),
  );
  const candidates = (cleaned.match(/[\d(][\d\s./+\-*~()]*/g) ?? [])
    .map((s) => s.trim())
    .filter((s) => /\d\s*\/\s*\d|\d\s*[+\-*~]\s*[\d(]/.test(s))
    .sort((a, b) => b.length - a.length);
  if (candidates[0]) {
    try {
      const out = solve(candidates[0].replace(/[.+\-*~/\s]+$/, ""));
      return {
        text: [`$${out.question}$`, `✅ **Answer:** $${out.answer}$`],
        steps: out.steps.length ? out.steps : [{ title: "Lowest form", body: `$${out.answer}$` }],
      };
    } catch (e) {
      return { text: [`🤔 ${e instanceof Error ? e.message : "Expression samajh nahi aaya."}`, "Aise likho: `2 1/2 ÷ 5/8` ya `3/4 of 2/5`"] };
    }
  }

  const topic = TOPICS.find(([re]) => re.test(msg));
  if (topic) return conceptReply(topic[1]);

  if (/cheat|formula|trick|shortcut/.test(msg)) {
    return { text: ["⚡ Saare cheat codes ek page par hain.", r`Sabse important: $\frac ab\div\frac cd=\frac ab\times\frac dc$ · Angle sum $=180^\circ$ · Mean $=$ sum $\div$ count`], links: [{ href: "/cheatsheet", label: "Cheat Codes kholo →" }] };
  }
  if (/help|scared|dar|struggl|samajh nahi|exam|please|pls|😭|🙏|tension|fail/.test(msg)) {
    return {
      text: [
        "Arre beta, rona nahi! 🤗 Main hoon na. Sirf **3 chapters** hain aur hum chhote steps mein karenge.",
        "Aaj bas ek kaam: **Triangle Inequality** — 10 minute. Ho jaayega to confidence aa jaayega.",
        "Batao kis cheez mein atke ho? Likho: `reciprocal`, `median`, `altitude`… ya koi sum: `3/4 ÷ 2/5`",
      ],
      links: [
        { href: "/planner", label: "Mera study plan →" },
        { href: "/chapter/triangles#c7-inequality", label: "Pehla lesson →" },
      ],
    };
  }
  if (/^(hi|hello|hey|namaste|sir|good (morning|evening))\b/.test(msg)) {
    return { text: ["Namaste beta! 🙏 Aaj kya padhna hai — Triangles, Fractions ya Data?"] };
  }
  return {
    text: [
      "Ye main theek se samajh nahi paaya 🙈 — main in **3 chapters** ke liye bana hoon. Aise pucho:",
      "• `2 1/2 × 3/5` (step-by-step solve)",
      "• `kya 4, 5, 8 se triangle banega?`",
      "• `angles 50 60` · `exterior angle 45 65`",
      "• `mean median of 3, 8, 10, 5, 4`",
      "• `altitude kya hai?` · `quiz fractions`",
    ],
    links: [{ href: "https://qanda.ai/", label: "Photo wala doubt? QANDA try karo ↗" }],
  };
}

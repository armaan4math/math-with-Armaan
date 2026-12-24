import type { BankQuestion } from "@/lib/types";

const r = String.raw;

export const TAG_LABEL = {
  textbook: "📘 NCERT textbook",
  school: "🏫 Online 2025-26 annual paper",
  expected: "🎯 Expected (practice)",
} as const;

export const bank: BankQuestion[] = [
  // ───────── Chapter 7 ─────────
  { id: "b7-1", chapter: "7", marks: 1, type: "mcq", tag: "school", hot: true, q: "Triangle ki do sides 12 cm aur 8 cm hain. Third side kaunsi **nahi** ho sakti?", options: ["7 cm", "5 cm", "21 cm", "10 cm"], answer: 2, solution: [r`$12-8 < x < 12+8$, yaani $4 < x < 20$`, "21 cm range ke bahar."] },
  { id: "b7-2", chapter: "7", marks: 1, type: "mcq", tag: "expected", hot: true, q: "Kaunsa set triangle banata hai?", options: ["3, 4, 8", "2, 3, 6", "4, 6, 8", "1, 2, 3"], answer: 2, solution: ["4 + 6 = 10 > 8 ✅"] },
  { id: "b7-3", chapter: "7", marks: 1, type: "num", tag: "expected", hot: true, q: "Triangle ke do angles 65° aur 45° hain. Third angle? (sirf number)", answer: "70", solution: [r`$180 - (65+45) = 70^\circ$`], diagram: { type: "angles", A: 65, B: 45 } },
  { id: "b7-4", chapter: "7", marks: 1, type: "mcq", tag: "school", q: "Assertion: Exterior angle = do interior opposite angles ka sum. Reason: Triangle ke angles ka sum 180° hota hai.", options: ["Dono true, R sahi explanation hai", "Dono true, R explanation nahi", "A true, R false", "A false, R true"], answer: 0, solution: [r`$\angle ext = 180 - \angle C = \angle A + \angle B$ — angle sum se hi aata hai.`] },
  { id: "b7-5", chapter: "7", marks: 2, type: "num", tag: "school", hot: true, q: "Isosceles triangle ka vertex angle 120° hai. Har base angle kitna?", answer: "30", solution: [r`Base angles equal: $(180-120)\div2 = 30^\circ$`], diagram: { type: "angles", A: 30, B: 30 } },
  { id: "b7-6", chapter: "7", marks: 2, type: "num", tag: "expected", hot: true, q: "Exterior angle 115° hai, ek opposite interior angle 50°. Doosra opposite interior angle?", answer: "65", solution: [r`$115 - 50 = 65^\circ$`], diagram: { type: "exterior", A: 50, B: 65 } },
  { id: "b7-7", chapter: "7", marks: 2, type: "long", tag: "textbook", q: "Kya 10 cm, 15 cm, 30 cm ka triangle ban sakta hai? Reason do.", solution: ["Largest side 30 cm.", "10 + 15 = 25 < 30.", "Triangle inequality satisfy nahi → **triangle nahi banega**."], diagram: { type: "circles", sides: [30, 10, 15] } },
  { id: "b7-8", chapter: "7", marks: 3, type: "long", tag: "school", hot: true, q: "Case study: Mohan ke paas 4, 5, 11 cm ki sticks hain. (a) Triangle banega? (b) Konsi property? (c) 6, 8, 10 se?", solution: ["(a) 4 + 5 = 9 < 11 → **Nahi**.", "(b) **Triangle Inequality**: kisi bhi do sides ka sum teesri se bada.", "(c) 6+8=14>10, 8+10=18>6, 6+10=16>8 → **Haan**."], diagram: { type: "circles", sides: [11, 4, 5] } },
  { id: "b7-9", chapter: "7", marks: 3, type: "long", tag: "textbook", hot: true, q: "Prove karo ki triangle ke angles ka sum 180° hota hai.", solution: ["△ABC mein A se XY ∥ BC khincho.", r`$\angle XAB = \angle B$ (alternate angles, transversal AB)`, r`$\angle YAC = \angle C$ (alternate angles, transversal AC)`, r`$\angle XAB + \angle BAC + \angle YAC = 180^\circ$ (straight angle)`, r`∴ $\angle A + \angle B + \angle C = 180^\circ$. Hence proved ∎`], diagram: { type: "angles", A: 55, B: 65 } },
  { id: "b7-10", chapter: "7", marks: 4, type: "long", tag: "school", hot: true, q: "ASA se △ABC banao: AB = 7 cm, ∠ABC = 60°, ∠BAC = 50°. Steps likho.", solution: ["Rough sketch banao (marks milte hain!).", "Step 1: AB = 7 cm.", "Step 2: B par 60° ka ray.", "Step 3: A par 50° ka ray.", "Step 4: Intersection = C. △ABC ready.", r`Check: $\angle C = 70^\circ$`], diagram: { type: "angles", A: 50, B: 60 } },
  { id: "b7-11", chapter: "7", marks: 4, type: "long", tag: "expected", hot: true, q: "SSS se △ banao: 4 cm, 5 cm, 6 cm. Steps likho.", solution: ["AB = 4 cm base.", "A se 5 cm arc.", "B se 6 cm arc.", "Intersection C, AC & BC jodo.", "Arcs mat mitana!"], diagram: { type: "circles", sides: [4, 6, 5] } },
  { id: "b7-12", chapter: "7", marks: 1, type: "mcq", tag: "expected", q: "Obtuse triangle ki altitude…", options: ["Hamesha andar", "Bahar bhi gir sakti hai", "Hoti hi nahi", "Sirf 2 hoti hain"], answer: 1, solution: ["Base ko extend karna padta hai."], diagram: { type: "altitude", obtuse: true } },
  { id: "b7-13", chapter: "7", marks: 2, type: "num", tag: "expected", q: "△ke angles 2 : 3 : 4 ratio mein hain. Sabse bada angle?", answer: "80", solution: [r`$2x+3x+4x = 180 \Rightarrow x = 20$`, r`Largest $= 4x = 80^\circ$`], diagram: { type: "angles", A: 40, B: 60 } },

  // ───────── Chapter 8 ─────────
  { id: "b8-1", chapter: "8", marks: 1, type: "num", tag: "expected", hot: true, q: "3/4 × 2/5 = ? (lowest form)", answer: "3/10", solution: [r`$\frac{6}{20} = \frac3{10}$`], diagram: { type: "area", a: 3, b: 4, c: 2, d: 5 } },
  { id: "b8-2", chapter: "8", marks: 1, type: "mcq", tag: "expected", hot: true, q: "3/4 ÷ 1/2 = ?", options: ["3/8", "3/2", "1/4", "4/3"], answer: 1, solution: [r`KCF: $\frac34\times\frac21 = \frac32$`] },
  { id: "b8-3", chapter: "8", marks: 1, type: "mcq", tag: "expected", q: "5/7 ka reciprocal?", options: ["5/7", "7/5", "−5/7", "1"], answer: 1, solution: ["Ulta karo: 7/5."] },
  { id: "b8-4", chapter: "8", marks: 1, type: "num", tag: "textbook", hot: true, q: "12/7 × 5/24 = ?", answer: "5/14", solution: ["12 se cancel: 1/7 × 5/2 = 5/14"] },
  { id: "b8-5", chapter: "8", marks: 2, type: "num", tag: "textbook", hot: true, q: "3⅔ ÷ 1⅜ = ?", answer: "8/3", solution: [r`$\frac{11}{3}\div\frac{11}{8} = \frac{11}{3}\times\frac{8}{11} = \frac83$`] },
  { id: "b8-6", chapter: "8", marks: 2, type: "num", tag: "textbook", q: "Rectangle 3¾ ft × 9⅗ ft ka area (sq ft)?", answer: "36", solution: [r`$\frac{15}{4}\times\frac{48}{5} = 36$`] },
  { id: "b8-7", chapter: "8", marks: 2, type: "num", tag: "textbook", hot: true, q: "4 saplings line mein, beech mein 3/4 m. Pehle se aakhri ki doori (m)?", answer: "9/4", solution: ["3 gaps.", r`$3\times\frac34 = \frac94 = 2\tfrac14$`] },
  { id: "b8-8", chapter: "8", marks: 2, type: "num", tag: "expected", hot: true, q: "5 kg atte se 1/6 kg wale kitne loaves banenge?", answer: "30", solution: [r`$5\div\frac16 = 5\times6 = 30$`] },
  { id: "b8-9", chapter: "8", marks: 3, type: "long", tag: "textbook", hot: true, q: "Somu ki 1/6 zameen road mein gayi. Bachi hui ka 1/2 beti ko, 1/3 bete ko. Somu ke paas original ka kitna?", solution: [r`Bachi $= \frac56$`, r`Beti $=\frac5{12}$, Beta $=\frac5{18}$`, r`Somu $= \frac{30-15-10}{36} = \frac5{36}$`] },
  { id: "b8-10", chapter: "8", marks: 3, type: "long", tag: "textbook", hot: true, q: "Car 1 litre mein 16 km jaati hai. 2¾ litre mein? Aur 66 km ke liye kitna petrol?", solution: [r`$16\times\frac{11}4 = 44$ km`, r`$66\div16 = \frac{33}{8} = 4\tfrac18$ L`] },
  { id: "b8-11", chapter: "8", marks: 3, type: "long", tag: "textbook", q: "Cake ka 4/5 khatam hua, bacha 3 friends mein barabar. Har ek ko? Diagram se samjhao.", solution: [r`Bacha $=\frac15$`, r`$\frac15\div3 = \frac15\times\frac13 = \frac1{15}$`], diagram: { type: "area", a: 1, b: 3, c: 1, d: 5 } },
  { id: "b8-12", chapter: "8", marks: 4, type: "long", tag: "textbook", q: "4 fountains tank ko 1, 1/2, 1/4, 1/5 din mein bharte hain. Saath chalein to kitna time?", solution: ["Ek din mein: 1, 2, 4, 5 baar.", "Total 12 baar.", r`Time $= \frac1{12}$ din $= 2$ ghante`] },
  { id: "b8-13", chapter: "8", marks: 1, type: "mcq", tag: "textbook", q: "565/465 × 707/676 kaisa hoga?", options: ["1 se chhota", "1 se bada", "1 ke barabar", "565/465 se chhota"], answer: 1, solution: ["Dono fractions > 1."] },
  { id: "b8-14", chapter: "8", marks: 2, type: "num", tag: "expected", q: "2/3 of 3/4 of 80 = ?", answer: "40", solution: [r`$\frac23\times\frac34\times80 = \frac12\times80 = 40$`] },

  // ───────── Chapter 5 ─────────
  { id: "b5-1", chapter: "5", marks: 1, type: "mcq", tag: "expected", hot: true, q: "Kaunsa statistical question hai?", options: ["Aaj kitni tareekh hai?", "Tumhari class ke bachche kitna sote hain?", "Delhi kis desh mein hai?", "7 × 8?"], answer: 1, solution: ["Answers vary → data chahiye."] },
  { id: "b5-2", chapter: "5", marks: 1, type: "num", tag: "textbook", hot: true, q: "6, 2, 9, 5, 4, 6, 3, 5 ka mean?", answer: "5", solution: ["40 ÷ 8 = 5"] },
  { id: "b5-3", chapter: "5", marks: 1, type: "num", tag: "expected", hot: true, q: "15, 3, 9, 21, 12 ka median?", answer: "12", solution: ["Sorted: 3, 9, 12, 15, 21"], diagram: { type: "dots", data: [15, 3, 9, 21, 12] } },
  { id: "b5-4", chapter: "5", marks: 2, type: "num", tag: "textbook", q: "1555, 1670, 1750, 2013, 2040, 2126 ka mean?", answer: "1859", solution: ["11154 ÷ 6 = 1859"] },
  { id: "b5-5", chapter: "5", marks: 2, type: "num", tag: "expected", hot: true, q: "5 numbers ka mean 12 hai. Chaar numbers 10, 14, 9, 15 hain. Paanchva?", answer: "12", solution: ["Sum = 12 × 5 = 60", "60 − 48 = 12"] },
  { id: "b5-6", chapter: "5", marks: 2, type: "num", tag: "expected", hot: true, q: "8, 3, 10, 6, 2, 7 ka median?", answer: "13/2", solution: ["Sorted: 2,3,6,7,8,10", "(6+7)/2 = 6.5"] },
  { id: "b5-7", chapter: "5", marks: 1, type: "mcq", tag: "expected", q: "Data mein bada outlier ho to aam taur par…", options: ["mean < median", "mean > median", "median badal ke 0", "range ghat jaata hai"], answer: 1, solution: ["Mean outlier ki taraf khinchta hai."] },
  { id: "b5-8", chapter: "5", marks: 3, type: "long", tag: "textbook", hot: true, q: "Quiz marks — G1: 85,76,90,85,39,48,56,95,81,75 · G2: 68,59,73,86,47,79,90,93,86. Mean aur median se compare karo.", solution: ["G1 mean 73, median 78.5", "G2 mean 75.67, median 79", "Group 2 better."] },
  { id: "b5-9", chapter: "5", marks: 3, type: "long", tag: "textbook", q: "A: 14,16,10,10 · B: 0,8,6,4 · C: 8,11,—,13. Averages nikaalo. Best kaun?", solution: ["A = 12.5", "B = 4.5 (0 ginna hai)", "C = 32 ÷ 3 = 10.67 (— nahi ginna)", "**A** best."] },
  { id: "b5-10", chapter: "5", marks: 4, type: "long", tag: "textbook", hot: true, q: "Grade 5 vs Grade 9 superpower choice ka double bar graph banao. (G5: W6 A13 S2 N4 · G9: W6 A8 S9 N2) Do observations likho.", solution: ["Title, scale (1 unit = 2), axes, key.", "Grade 5 mein Air sabse popular.", "Grade 9 mein Space sabse popular."], diagram: { type: "bars", labels: ["Water", "Air", "Space", "None"], series: [{ name: "Grade 5", values: [6, 13, 2, 4] }, { name: "Grade 9", values: [6, 8, 9, 2] }] } },
  { id: "b5-11", chapter: "5", marks: 1, type: "num", tag: "textbook", q: "59, 24, 43, 30 ki range?", answer: "35", solution: ["59 − 24 = 35"] },
  { id: "b5-12", chapter: "5", marks: 3, type: "long", tag: "textbook", hot: true, q: "Poovizhi family: 170,173,165,118,175 cm. Mean, median nikaalo. Kaunsa better representative aur kyun?", solution: ["Mean = 801/5 = 160.2 cm", "Median = 170 cm", "**Median** better — 118 outlier mean ko neeche kheenchta hai."], diagram: { type: "dots", data: [170, 173, 165, 118, 175] } },
];

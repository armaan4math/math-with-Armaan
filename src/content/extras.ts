const r = String.raw;

export const cheats = [
  {
    chapter: "📐 Triangles",
    color: "border-indigo-300 bg-indigo-50",
    items: [
      ["Triangle banega?", r`Chhote do ka sum $>$ sabse bada`],
      ["Third side range", r`$a-b < x < a+b$`],
      ["Angle sum", r`$\angle A+\angle B+\angle C = 180^\circ$`],
      ["Exterior angle", "= do door wale interior angles ka sum"],
      ["ASA possible?", r`Do angles ka sum $<180^\circ$`],
      ["Equilateral", r`Har angle $60^\circ$`],
      ["Isosceles", "Equal sides ke saamne angles bhi equal"],
      ["Altitude", "Vertex se opposite side par 90° line"],
    ],
  },
  {
    chapter: "🍫 Fractions",
    color: "border-orange-300 bg-orange-50",
    items: [
      ["Multiply", r`$\frac ab\times\frac cd=\frac{ac}{bd}$`],
      ["Divide (KCF)", r`$\frac ab\div\frac cd=\frac ab\times\frac dc$`],
      ["Mixed → improper", r`$w\tfrac nd=\frac{wd+n}{d}$`],
      ["'of' / 'ka'", r`matlab $\times$`],
      ["Cancel", "Multiply se pehle upar–neeche kaato"],
      ["× by < 1", "answer chhota"],
      ["÷ by < 1", "answer bada"],
      ["Kitne pieces?", "Total ÷ ek piece"],
    ],
  },
  {
    chapter: "📊 Data",
    color: "border-emerald-300 bg-emerald-50",
    items: [
      ["Mean", r`$\frac{\text{sum}}{\text{count}}$`],
      ["Total", r`mean $\times$ count`],
      ["Median", "Sort → beech wala (even: do ka average)"],
      ["Range", "max − min"],
      ["Outlier", "Mean usi taraf khinchta hai"],
      ["0 vs —", "0 gino, '—' mat gino"],
      ["Bar graph marks", "Title · Scale · Axes · Key"],
      ["Statistical Q", "Jawab vary karta hai"],
    ],
  },
];

export const mistakes = [
  "3, 6, 9 se triangle banta hai ❌ — barabar sum = sirf seedhi line.",
  "Division mein pehle fraction ko flip karna ❌ — sirf doosra flip.",
  "Mixed fraction ko improper banaye bina multiply ❌",
  "Median nikalne se pehle sort na karna ❌",
  "4 ped = 4 gaps ❌ — 3 gaps hote hain.",
  "Construction arcs mitana ❌",
];

export type Task = { id: string; title: string; href: string; mins: number };

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Triangles: types + SSS construction",
    href: "/chapter/triangles#c7-basics",
    mins: 30,
  },
  {
    id: "t2",
    title: "3D Triangle Lab khelo",
    href: "/chapter/triangles?tab=lab",
    mins: 15,
  },
  {
    id: "t3",
    title: "Triangle Inequality + textbook Q",
    href: "/chapter/triangles#c7-inequality",
    mins: 30,
  },
  {
    id: "t4",
    title: "Fractions: whole × & fraction ×",
    href: "/chapter/fractions#c8-whole",
    mins: 30,
  },
  {
    id: "t5",
    title: "3D Fraction Lab (area model)",
    href: "/chapter/fractions?tab=lab",
    mins: 15,
  },
  {
    id: "t6",
    title: "Cancel karna + product bada/chhota",
    href: "/chapter/fractions#c8-cancel",
    mins: 25,
  },
  {
    id: "t7",
    title: "SAS, ASA constructions (copy mein banao!)",
    href: "/chapter/triangles#c7-sas-asa",
    mins: 30,
  },
  {
    id: "t8",
    title: "Angle sum proof + exterior angle",
    href: "/chapter/triangles#c7-anglesum",
    mins: 30,
  },
  {
    id: "t9",
    title: "Division of fractions (KCF)",
    href: "/chapter/fractions#c8-div",
    mins: 30,
  },
  {
    id: "t10",
    title: "Data: statistical Q + mean",
    href: "/chapter/data#c5-question",
    mins: 30,
  },
  {
    id: "t11",
    title: "Median + outliers",
    href: "/chapter/data#c5-median",
    mins: 30,
  },
  {
    id: "t12",
    title: "3D Data Lab: level karo, sort karo",
    href: "/chapter/data?tab=lab",
    mins: 15,
  },
  {
    id: "t13",
    title: "Fraction word problems",
    href: "/chapter/fractions#c8-word",
    mins: 35,
  },
  {
    id: "t14",
    title: "Altitudes + triangle types",
    href: "/chapter/triangles#c7-altitude",
    mins: 20,
  },
  {
    id: "t15",
    title: "Dot plot + double bar graph",
    href: "/chapter/data#c5-dotplot",
    mins: 30,
  },
  {
    id: "t16",
    title: "Ch 7 textbook Q&A + Quiz",
    href: "/chapter/triangles?tab=quiz",
    mins: 40,
  },
  {
    id: "t17",
    title: "Ch 8 textbook Q&A + Quiz",
    href: "/chapter/fractions?tab=quiz",
    mins: 40,
  },
  {
    id: "t18",
    title: "Ch 5 textbook Q&A + Quiz",
    href: "/chapter/data?tab=quiz",
    mins: 40,
  },
  {
    id: "t19",
    title: "Expected questions: 🔥 hot wale",
    href: "/bank",
    mins: 40,
  },
  {
    id: "t20",
    title: "Full Mock Test (timer ke saath)",
    href: "/mock",
    mins: 60,
  },
  {
    id: "t21",
    title: "Cheat codes + galtiyan revise",
    href: "/cheatsheet",
    mins: 20,
  },
];

export const resources = [
  {
    group: "📘 Official NCERT (sabse important)",
    items: [
      {
        label: "Ch 7 PDF — Three Intersecting Lines",
        href: "https://ncert.nic.in/textbook/pdf/gegp107.pdf",
      },
      {
        label: "Ch 8 PDF — Working with Fractions",
        href: "https://ncert.nic.in/textbook/pdf/gegp108.pdf",
      },
      {
        label: "Part 2 Ch 5 PDF — Connecting the Dots",
        href: "https://ncert.nic.in/textbook/pdf/gegp205.pdf",
      },
      { label: "DIKSHA (Govt. e-learning)", href: "https://diksha.gov.in/" },
    ],
  },
  {
    group: "🟢 Khan Academy",
    items: [
      {
        label: "Triangle inequality theorem (video)",
        href: "https://www.khanacademy.org/math/geometry-home/triangle-properties/triangle-inequality-theorem/v/triangle-inequality-theorem",
      },
      {
        label: "Fraction arithmetic",
        href: "https://www.khanacademy.org/math/arithmetic/fraction-arithmetic",
      },
      {
        label: "Dividing fractions",
        href: "https://www.khanacademy.org/math/arithmetic/fraction-arithmetic/arith-review-dividing-fractions",
      },
      {
        label: "Mean & median",
        href: "https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data",
      },
    ],
  },
  {
    group: "▶️ Video classes (Hindi/Hinglish)",
    items: [
      {
        label: "Physics Wallah — Triangles (YouTube search)",
        href: "https://www.youtube.com/results?search_query=physics+wallah+class+7+a+tale+of+three+intersecting+lines",
      },
      {
        label: "Physics Wallah — Working with Fractions (search)",
        href: "https://www.youtube.com/results?search_query=physics+wallah+class+7+working+with+fractions+ganita+prakash",
      },
      {
        label: "Physics Wallah — Connecting the Dots (search)",
        href: "https://www.youtube.com/results?search_query=physics+wallah+class+7+connecting+the+dots+ganita+prakash",
      },
      {
        label: "Magnet Brains — Ganita Prakash full course",
        href: "https://www.magnetbrains.com/course/class-7th-mathematics-ganita-prakash-part-1-book-ncert-full-video-course/",
      },
      { label: "PW website", href: "https://www.pw.live/" },
    ],
  },
  {
    group: "🛠️ Tools",
    items: [
      {
        label: "2025-26 annual exam paper, Set 2 (abhyas.co.in)",
        href: "https://abhyas.co.in/2026/02/20/class-7-math-question-paper-set-2/",
      },
      { label: "QANDA — photo se doubt solve (AI)", href: "https://qanda.ai/" },
      {
        label: "GeoGebra Geometry — online compass & ruler",
        href: "https://www.geogebra.org/geometry",
      },
      {
        label: "PhET — Mean: Share and Balance",
        href: "https://phet.colorado.edu/en/simulations/mean-share-and-balance",
      },
    ],
  },
];

export const pageNav = [
  { href: "/", emoji: "🏠", label: "Start Here" },
  { href: "/chapter/triangles", emoji: "📐", label: "Ch 7 · Triangles" },
  { href: "/chapter/fractions", emoji: "🍫", label: "Ch 8 · Fractions" },
  { href: "/chapter/data", emoji: "📊", label: "Ch 5 · Data" },
  { href: "/tutor", emoji: "🤖", label: "Ask Sir (Tutor)" },
  { href: "/bank", emoji: "🎯", label: "Expected Questions" },
  { href: "/mock", emoji: "📝", label: "Mock Test" },
  { href: "/cheatsheet", emoji: "⚡", label: "Cheat Codes" },
  { href: "/planner", emoji: "🗓️", label: "Study Plan" },
  { href: "/resources", emoji: "🌐", label: "Resources" },
  { href: "/download", emoji: "📲", label: "Download (Offline)" },
  { href: "/share", emoji: "📤", label: "Share with Students" },
];

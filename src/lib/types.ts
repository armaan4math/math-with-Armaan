export type DiagramSpec =
  | { type: "triangle"; sides: [number, number, number] }
  | { type: "circles"; sides: [number, number, number] }
  | { type: "angles"; A: number; B: number }
  | { type: "exterior"; A: number; B: number }
  | { type: "altitude"; obtuse?: boolean }
  | { type: "area"; a: number; b: number; c: number; d: number }
  | { type: "division"; whole: number; n: number; d: number }
  | { type: "dots"; data: number[]; label?: string }
  | { type: "bars"; labels: string[]; series: { name: string; values: number[] }[] };

export type ChapterId = "7" | "8" | "5";

export type Example = { q: string; steps: string[]; diagram?: DiagramSpec };

export type Concept = {
  id: string;
  emoji: string;
  title: string;
  ice: string;
  idea: string[];
  cheat: string;
  trap: string;
  diagram?: DiagramSpec;
  examples: Example[];
  check: { q: string; options: string[]; answer: number; why: string };
};

export type TextbookQA = {
  id: string;
  group: string;
  q: string;
  a: string[];
  diagram?: DiagramSpec;
};

export type Chapter = {
  id: ChapterId;
  slug: string;
  emoji: string;
  title: string;
  book: string;
  cover: string;
  intro: string;
  officialPdf: string;
  concepts: Concept[];
  qa: TextbookQA[];
};

export type SourceTag = "textbook" | "school" | "expected";

export type BankQuestion = {
  id: string;
  chapter: ChapterId;
  marks: 1 | 2 | 3 | 4;
  q: string;
  tag: SourceTag;
  hot?: boolean;
  diagram?: DiagramSpec;
  solution: string[];
} & (
  | { type: "mcq"; options: string[]; answer: number }
  | { type: "num"; answer: string }
  | { type: "long" }
);

export type TutorReply = {
  text: string[];
  steps?: { title: string; body: string }[];
  diagram?: DiagramSpec;
  links?: { href: string; label: string }[];
  quizId?: string;
};

export type ChatMessage =
  | { role: "user"; text: string }
  | { role: "sir"; reply: TutorReply };

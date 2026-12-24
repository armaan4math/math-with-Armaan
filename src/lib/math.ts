// Exact fraction arithmetic + a small parser that explains each step like a teacher.

export type Frac = { n: bigint; d: bigint };
export type Step = { title: string; body: string };

const abs = (x: bigint) => (x < 0n ? -x : x);
export function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

export function frac(n: bigint, d: bigint = 1n): Frac {
  if (d === 0n) throw new Error("Zero se divide nahi kar sakte (denominator 0 nahi ho sakta).");
  if (d < 0n) [n, d] = [-n, -d];
  return { n, d };
}

export function reduce(f: Frac): Frac {
  const g = gcd(f.n, f.d) || 1n;
  return { n: f.n / g, d: f.d / g };
}

export const equal = (a: Frac, b: Frac) => a.n * b.d === b.n * a.d;
export const toNumber = (f: Frac) => Number(f.n) / Number(f.d);

export function tex(f: Frac): string {
  if (f.d === 1n) return `${f.n}`;
  const sign = f.n < 0n ? "-" : "";
  return `${sign}\\frac{${abs(f.n)}}{${f.d}}`;
}

export function mixedTex(f: Frac): string | null {
  const r = reduce(f);
  if (r.d === 1n || abs(r.n) < r.d) return null;
  const sign = r.n < 0n ? "-" : "";
  return `${sign}${abs(r.n) / r.d}\\tfrac{${abs(r.n) % r.d}}{${r.d}}`;
}

type Node =
  | { kind: "num"; value: Frac; mixed?: { w: bigint; n: bigint; d: bigint } }
  | { kind: "op"; op: "+" | "-" | "*" | "/"; l: Node; r: Node };

const VULGAR: Record<string, string> = {
  "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4", "⅕": "1/5",
  "⅖": "2/5", "⅗": "3/5", "⅘": "4/5", "⅙": "1/6", "⅚": "5/6", "⅛": "1/8",
  "⅜": "3/8", "⅝": "5/8", "⅞": "7/8",
};

export function normalise(input: string): string {
  return input
    .replace(/(\d)?([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞])/g, (_m, w, v) => (w ? `${w} ${VULGAR[v]}` : VULGAR[v]))
    .replace(/[×∗·]/g, "*")
    .replace(/(?<=[\d)\s])[xX](?=[\s\d(])/g, "*")
    .replace(/÷/g, "~")
    .replace(/[−–]/g, "-");
}

type Token = { t: "num"; node: Node } | { t: "op"; v: string };

function decimalToFrac(s: string): Frac {
  const [i, dec = ""] = s.split(".");
  return reduce(frac(BigInt((i || "0") + dec), 10n ** BigInt(dec.length)));
}

function tokenize(src: string): Token[] {
  const s = normalise(src);
  const out: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    let m: RegExpExecArray | null;
    if ((m = /^\s+/.exec(rest))) {
      i += m[0].length;
      continue;
    }
    if ((m = /^(\d{1,9})\s+(\d{1,9})\s*\/\s*(\d{1,9})/.exec(rest))) {
      const w = BigInt(m[1]), n = BigInt(m[2]), d = BigInt(m[3]);
      out.push({ t: "num", node: { kind: "num", value: frac(w * d + n, d), mixed: { w, n, d } } });
    } else if ((m = /^(\d{1,9})\s*\/\s*(\d{1,9})/.exec(rest))) {
      out.push({ t: "num", node: { kind: "num", value: frac(BigInt(m[1]), BigInt(m[2])) } });
    } else if ((m = /^\d{1,9}(\.\d{1,6})?/.exec(rest))) {
      out.push({ t: "num", node: { kind: "num", value: decimalToFrac(m[0]) } });
    } else if ((m = /^[+\-*~/()]/.exec(rest))) {
      out.push({ t: "op", v: m[0] === "~" ? "/" : m[0] });
    } else {
      throw new Error(`Ye symbol samajh nahi aaya: "${s[i]}"`);
    }
    i += m[0].length;
    if (out.length > 40) throw new Error("Expression bahut lamba hai.");
  }
  return out;
}

export function parse(src: string): Node {
  const tokens = tokenize(src);
  let pos = 0;
  const peek = () => {
    const t = tokens[pos];
    return t && t.t === "op" ? t.v : undefined;
  };
  function primary(): Node {
    const t = tokens[pos++];
    if (!t) throw new Error("Expression adhoora hai.");
    if (t.t === "num") return t.node;
    if (t.v === "(") {
      const e = expr();
      if (peek() !== ")") throw new Error("Bracket band karna bhool gaye.");
      pos++;
      return e;
    }
    if (t.v === "-") return { kind: "op", op: "-", l: { kind: "num", value: frac(0n) }, r: primary() };
    throw new Error("Expression sahi format mein nahi hai.");
  }
  function term(): Node {
    let l = primary();
    while (peek() === "*" || peek() === "/") {
      const op = tokens[pos++] as { t: "op"; v: "*" | "/" };
      l = { kind: "op", op: op.v, l, r: primary() };
    }
    return l;
  }
  function expr(): Node {
    let l = term();
    while (peek() === "+" || peek() === "-") {
      const op = tokens[pos++] as { t: "op"; v: "+" | "-" };
      l = { kind: "op", op: op.v, l, r: term() };
    }
    return l;
  }
  const tree = expr();
  if (pos !== tokens.length) throw new Error("Expression sahi format mein nahi hai.");
  return tree;
}

/** Parse a single value such as "3/10", "1 1/2", "0.5", "-4" or "70°". Expressions are rejected. */
export function parseValue(src: string): Frac | null {
  const cleaned = normalise(src)
    .trim()
    .replace(/^₹\s*/, "")
    .replace(/(?<=\d)\s*[a-z°][a-z°.\s]*$/i, "");
  if (!/^-?\s*\d+(\.\d+)?(\s+\d+\s*\/\s*\d+|\s*\/\s*\d+)?$/.test(cleaned)) return null;
  try {
    return evaluate(parse(cleaned), []);
  } catch {
    return null;
  }
}

function multiplySteps(a: Frac, b: Frac, steps: Step[]): Frac {
  let { n: an, d: ad } = a;
  let { n: bn, d: bd } = b;
  const g1 = gcd(an, bd) || 1n;
  const g2 = gcd(bn, ad) || 1n;
  if (g1 > 1n || g2 > 1n) {
    const notes: string[] = [];
    if (g1 > 1n) notes.push(`$${abs(an)}$ aur $${bd}$ ko $${g1}$ se kaato`);
    if (g2 > 1n) notes.push(`$${abs(bn)}$ aur $${ad}$ ko $${g2}$ se kaato`);
    an /= g1; bd /= g1; bn /= g2; ad /= g2;
    steps.push({
      title: "✂️ Pehle cross-cancel (numbers chhote ho jayenge)",
      body: `${notes.join(", ")} → $${tex({ n: an, d: ad })} \\times ${tex({ n: bn, d: bd })}$`,
    });
  }
  const res = frac(an * bn, ad * bd);
  steps.push({
    title: "✖️ Upar × upar, neeche × neeche",
    body: `$\\dfrac{${an} \\times ${bn}}{${ad} \\times ${bd}} = ${tex(res)}$`,
  });
  return res;
}

export function evaluate(node: Node, steps: Step[]): Frac {
  if (node.kind === "num") {
    if (node.mixed) {
      const { w, n, d } = node.mixed;
      steps.push({
        title: "🔁 Mixed fraction ko improper banao",
        body: `$${w}\\tfrac{${n}}{${d}} = \\dfrac{${w}\\times${d}+${n}}{${d}} = ${tex(node.value)}$`,
      });
    }
    return node.value;
  }
  const a = evaluate(node.l, steps);
  const b = evaluate(node.r, steps);
  if (node.op === "*") return reduce(multiplySteps(a, b, steps));
  if (node.op === "/") {
    if (b.n === 0n) throw new Error("Zero se divide nahi kar sakte!");
    const rec = frac(b.d, b.n);
    steps.push({
      title: "🔄 KCF — Keep, Change, Flip",
      body: `Pehla same rakho, $\\div$ ko $\\times$ banao, doosre ko ulta karo (reciprocal): $${tex(a)} \\div ${tex(b)} = ${tex(a)} \\times ${tex(rec)}$`,
    });
    return reduce(multiplySteps(a, rec, steps));
  }
  const l = (a.d / gcd(a.d, b.d)) * b.d;
  const an = a.n * (l / a.d);
  const bn = b.n * (l / b.d);
  const sign = node.op;
  if (a.d !== b.d) {
    steps.push({
      title: `⚖️ Denominator same karo (LCM = ${l})`,
      body: `$${tex(a)} = \\dfrac{${an}}{${l}}$ aur $${tex(b)} = \\dfrac{${bn}}{${l}}$`,
    });
  }
  const sum = sign === "+" ? an + bn : an - bn;
  const res = frac(sum, l);
  steps.push({
    title: sign === "+" ? "➕ Numerators jodo" : "➖ Numerators ghatao",
    body: `$\\dfrac{${an} ${sign} ${bn}}{${l}} = ${tex(res)}$`,
  });
  return reduce(res);
}

export function exprTex(node: Node): string {
  if (node.kind === "num") {
    return node.mixed ? `${node.mixed.w}\\tfrac{${node.mixed.n}}{${node.mixed.d}}` : tex(node.value);
  }
  const wrap = (c: Node) => {
    const low = c.kind === "op" && (c.op === "+" || c.op === "-") && (node.op === "*" || node.op === "/");
    return low ? `\\left(${exprTex(c)}\\right)` : exprTex(c);
  };
  if (node.op === "-" && node.l.kind === "num" && node.l.value.n === 0n) return `-${wrap(node.r)}`;
  const sym = { "+": "+", "-": "-", "*": "\\times", "/": "\\div" }[node.op];
  return `${wrap(node.l)} ${sym} ${wrap(node.r)}`;
}

export function solve(src: string) {
  const tree = parse(src);
  const steps: Step[] = [];
  const value = reduce(evaluate(tree, steps));
  const mixed = mixedTex(value);
  return { question: exprTex(tree), steps, value, answer: mixed ? `${tex(value)} = ${mixed}` : tex(value) };
}

"use client";

import type { DiagramSpec } from "@/lib/types";

const W = 360;
const H = 220;
const rad = (d: number) => (d * Math.PI) / 180;
type P = [number, number];

/** Fit model-space points (y up) into the SVG box. */
function fitter(points: P[], pad = 30) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const s = Math.min((W - 2 * pad) / (maxX - minX || 1), (H - 2 * pad) / (maxY - minY || 1));
  const ox = (W - s * (maxX - minX)) / 2;
  const oy = (H - s * (maxY - minY)) / 2;
  return { s, map: ([x, y]: P): P => [ox + (x - minX) * s, H - oy - (y - minY) * s] };
}

const T = ({ p, children, c = "#1c1917", size = 13 }: { p: P; children: React.ReactNode; c?: string; size?: number }) => (
  <text x={p[0]} y={p[1]} fill={c} fontSize={size} fontWeight={600} textAnchor="middle" dominantBaseline="middle">
    {children}
  </text>
);

const L = ({ a, b, c = "#4338ca", w = 2.5, dash }: { a: P; b: P; c?: string; w?: number; dash?: string }) => (
  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
);

function Arc({ at, from, to, color, r = 24, label }: { at: P; from: number; to: number; color: string; r?: number; label?: string }) {
  const pt = (d: number, rr: number): P => [at[0] + rr * Math.cos(rad(d)), at[1] - rr * Math.sin(rad(d))];
  const s = pt(from, r), e = pt(to, r);
  return (
    <>
      <path d={`M${at} L${s} A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 0 ${e} Z`} fill={color} opacity={0.35} />
      {label && <T p={pt((from + to) / 2, r + 14)} size={11}>{label}</T>}
    </>
  );
}

function third(A: number, B: number, c = 10): P {
  const C = 180 - A - B;
  const b = (c * Math.sin(rad(B))) / Math.sin(rad(C));
  return [b * Math.cos(rad(A)), b * Math.sin(rad(A))];
}

function Body({ spec }: { spec: DiagramSpec }) {
  switch (spec.type) {
    case "triangle":
    case "circles": {
      const [c, b, a] = spec.sides; // AB = c, AC = b, BC = a
      const x = (b * b - a * a + c * c) / (2 * c);
      const h2 = b * b - x * x;
      const ok = h2 > 1e-6;
      const [small, mid, big] = [...spec.sides].sort((m, n) => m - n);
      const A: P = [0, 0], B: P = [c, 0], C: P = [x, Math.sqrt(Math.max(h2, 0))];
      const circles = spec.type === "circles";
      const pts: P[] = circles
        ? [[-b, 0], [b, 0], [c - a, 0], [c + a, 0], [0, Math.max(a, b)], [0, -Math.max(a, b)], A, B]
        : [A, B, C];
      const { map, s } = fitter(pts, circles ? 14 : 30);
      const [sa, sb, sc] = [map(A), map(B), map(C)];
      return (
        <>
          {circles && (
            <>
              <circle cx={sa[0]} cy={sa[1]} r={b * s} fill="none" stroke="#f97316" strokeWidth={1.5} strokeDasharray="5 4" />
              <circle cx={sb[0]} cy={sb[1]} r={a * s} fill="none" stroke="#10b981" strokeWidth={1.5} strokeDasharray="5 4" />
            </>
          )}
          {ok && <polygon points={`${sa} ${sb} ${sc}`} fill="#818cf833" />}
          <L a={sa} b={sb} />
          <T p={[(sa[0] + sb[0]) / 2, sa[1] + 13]}>{c}</T>
          <T p={[sa[0] - 8, sa[1] + 10]}>A</T>
          <T p={[sb[0] + 8, sb[1] + 10]}>B</T>
          {ok ? (
            <>
              <L a={sa} b={sc} c="#f97316" />
              <L a={sb} b={sc} c="#10b981" />
              <T p={[(sa[0] + sc[0]) / 2 - 12, (sa[1] + sc[1]) / 2]} c="#c2410c">{b}</T>
              <T p={[(sb[0] + sc[0]) / 2 + 12, (sb[1] + sc[1]) / 2]} c="#047857">{a}</T>
              <circle cx={sc[0]} cy={sc[1]} r={4} fill="#e11d48" />
              <T p={[sc[0], sc[1] - 12]}>C</T>
            </>
          ) : (
            <T p={[W / 2, H - 8]} c="#e11d48">✗ {small} + {mid} {small + mid === big ? "= " : "< "}{big} : no triangle</T>
          )}
        </>
      );
    }
    case "angles": {
      const { A, B } = spec;
      const C = 180 - A - B;
      const pc = third(A, B);
      const { map } = fitter([[0, 0], [10, 0], pc, [0, pc[1]]], 34);
      const a = map([0, 0]), b = map([10, 0]), c = map(pc);
      return (
        <>
          <L a={[20, c[1]]} b={[W - 20, c[1]]} c="#a8a29e" w={1.5} dash="6 4" />
          <T p={[30, c[1] - 9]} c="#78716c" size={11}>X</T>
          <T p={[W - 30, c[1] - 9]} c="#78716c" size={11}>Y ∥ AB</T>
          <polygon points={`${a} ${b} ${c}`} fill="#818cf822" stroke="#4338ca" strokeWidth={2.5} />
          <Arc at={a} from={0} to={A} color="#f97316" label={`${A}°`} />
          <Arc at={b} from={180 - B} to={180} color="#10b981" label={`${B}°`} />
          <Arc at={c} from={180 + A} to={360 - B} color="#e11d48" label={`${Math.round(C)}°`} />
          <Arc at={c} from={180} to={180 + A} color="#f97316" r={18} />
          <Arc at={c} from={360 - B} to={360} color="#10b981" r={18} />
          <T p={[a[0] - 10, a[1] + 8]}>A</T>
          <T p={[b[0] + 10, b[1] + 8]}>B</T>
          <T p={[c[0], c[1] - 10]}>C</T>
        </>
      );
    }
    case "exterior": {
      const { A, B } = spec;
      // Vertices: B at origin, C on the base, A on top; side BC is extended to D.
      const C = 180 - A - B;
      const pa = third(B, C);
      const { map } = fitter([[0, 0], [15, 0], pa], 34);
      const b = map([0, 0]), c = map([10, 0]), d = map([15, 0]), a = map(pa);
      return (
        <>
          <polygon points={`${a} ${b} ${c}`} fill="#818cf822" stroke="#4338ca" strokeWidth={2.5} />
          <L a={c} b={d} c="#e11d48" dash="6 4" />
          <Arc at={b} from={0} to={B} color="#10b981" label={`${B}°`} />
          <Arc at={a} from={180 + B} to={360 - C} color="#f97316" label={`${A}°`} />
          <Arc at={c} from={0} to={180 - C} color="#e11d48" label={`${Math.round(A + B)}°`} />
          <T p={[a[0], a[1] - 10]}>A</T>
          <T p={[b[0] - 10, b[1] + 8]}>B</T>
          <T p={[c[0], c[1] + 14]}>C</T>
          <T p={[d[0] + 8, d[1] + 8]}>D</T>
        </>
      );
    }
    case "altitude": {
      const apex = spec.obtuse ? -70 : 140;
      const a: P = [apex < 0 ? 60 : apex, 35];
      const foot: P = [a[0], 180];
      const b: P = spec.obtuse ? [150, 180] : [60, 180];
      const c: P = [300, 180];
      return (
        <>
          <polygon points={`${a} ${b} ${c}`} fill="#818cf822" stroke="#4338ca" strokeWidth={2.5} />
          {spec.obtuse && <L a={foot} b={b} c="#a8a29e" dash="5 4" />}
          <L a={a} b={foot} c="#e11d48" dash="6 4" />
          <rect x={foot[0]} y={foot[1] - 12} width={12} height={12} fill="none" stroke="#e11d48" strokeWidth={1.5} />
          <T p={[a[0], a[1] - 12]}>A</T>
          <T p={[b[0], b[1] + 14]}>B</T>
          <T p={[c[0] + 8, c[1] + 12]}>C</T>
          <T p={[foot[0], foot[1] + 14]} c="#e11d48">D</T>
          <T p={[a[0] + 30, 120]} c="#e11d48" size={11}>altitude</T>
        </>
      );
    }
    case "area": {
      const { a, b, c, d } = spec; // a/b rows × c/d columns
      const size = 170, x0 = 40, y0 = 25, cw = size / d, rh = size / b;
      return (
        <>
          {Array.from({ length: b * d }, (_, i) => {
            const row = Math.floor(i / d), col = i % d;
            const inR = row < a, inC = col < c;
            return (
              <rect key={i} x={x0 + col * cw} y={y0 + row * rh} width={cw} height={rh} stroke="#57534e"
                fill={inR && inC ? "#22c55e" : inR ? "#fde047" : inC ? "#93c5fd" : "#fff"} />
            );
          })}
          <T p={[x0 + size / 2, y0 - 11]} c="#1d4ed8">{c}/{d}</T>
          <T p={[x0 - 18, y0 + size / 2]} c="#a16207">{a}/{b}</T>
          <T p={[285, 80]} c="#15803d">green = {a * c} parts</T>
          <T p={[285, 105]}>total = {b * d} parts</T>
          <T p={[285, 140]} c="#15803d" size={20}>{a * c}/{b * d}</T>
        </>
      );
    }
    case "division": {
      const { whole, n, d } = spec;
      const parts = whole * d;
      const w = (W - 30) / parts;
      return (
        <>
          {Array.from({ length: parts }, (_, i) => (
            <rect key={i} x={15 + i * w} y={80} width={w} height={46} stroke="#57534e"
              fill={i < Math.floor(parts / n) * n ? (Math.floor(i / n) % 2 ? "#fdba74" : "#fb923c") : "#e7e5e4"} />
          ))}
          {Array.from({ length: whole + 1 }, (_, i) => (
            <g key={i}>
              <L a={[15 + i * d * w, 70]} b={[15 + i * d * w, 136]} c="#1c1917" w={3} />
              <T p={[15 + i * d * w, 152]}>{i}</T>
            </g>
          ))}
          <T p={[W / 2, 40]}>{whole} ÷ {n}/{d} : kitne {n}/{d} aate hain?</T>
          <T p={[W / 2, 190]} c="#c2410c" size={18}>{parts % n === 0 ? parts / n : `${parts}/${n}`} pieces</T>
        </>
      );
    }
    case "dots": {
      const data = spec.data;
      const min = Math.min(...data), max = Math.max(...data);
      const x = (v: number) => 25 + ((v - min) / (max - min || 1)) * (W - 50);
      const mean = data.reduce((s, v) => s + v, 0) / data.length;
      const sorted = [...data].sort((p, q) => p - q);
      const m = Math.floor(sorted.length / 2);
      const med = sorted.length % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
      const counts = new Map<number, number>();
      const maxStack = Math.max(...data.map((v) => data.filter((u) => u === v).length));
      const gap = Math.min(12, 130 / maxStack);
      return (
        <>
          <L a={[15, 175]} b={[W - 15, 175]} c="#57534e" w={1.5} />
          {sorted.map((v, i) => {
            const k = counts.get(v) ?? 0;
            counts.set(v, k + 1);
            return <circle key={i} cx={x(v)} cy={167 - k * gap} r={4.5} fill="#0d9488" />;
          })}
          {[...new Set([min, max, ...(data.length <= 8 ? data : [])])].map((v) => <T key={v} p={[x(v), 188]} size={10}>{v}</T>)}
          <L a={[x(mean), 30]} b={[x(mean), 175]} c="#e11d48" w={1.5} />
          <L a={[x(med), 30]} b={[x(med), 175]} c="#4338ca" w={1.5} dash="5 4" />
          <T p={[W / 2 - 80, 14]} c="#e11d48" size={12}>— mean {Math.round(mean * 100) / 100}</T>
          <T p={[W / 2 + 80, 14]} c="#4338ca" size={12}>- - median {med}</T>
          {spec.label && <T p={[W / 2, 208]} c="#78716c" size={11}>{spec.label}</T>}
        </>
      );
    }
    case "bars": {
      const { labels, series } = spec;
      const max = Math.max(...series.flatMap((s) => s.values));
      const gw = (W - 50) / labels.length;
      const bw = (gw * 0.8) / series.length;
      const colors = ["#0d9488", "#f97316"];
      return (
        <>
          {[0, 0.5, 1].map((f) => (
            <g key={f}>
              <L a={[40, 185 - f * 150]} b={[W - 8, 185 - f * 150]} c="#d6d3d1" w={1} />
              <T p={[20, 185 - f * 150]} size={9}>{max * f >= 1000 ? `${Math.round((max * f) / 100) / 10}k` : Math.round(max * f)}</T>
            </g>
          ))}
          {labels.map((l, i) => (
            <g key={i}>
              {series.map((s, j) => {
                const h = (s.values[i] / max) * 150;
                return <rect key={j} x={42 + i * gw + j * bw} y={185 - h} width={bw} height={h} fill={colors[j]} rx={1} />;
              })}
              <T p={[42 + i * gw + gw * 0.4, 197]} size={10}>{l}</T>
            </g>
          ))}
          {series.map((s, j) => (
            <g key={s.name}>
              <rect x={90 + j * 110} y={8} width={10} height={10} fill={colors[j]} />
              <T p={[138 + j * 110, 14]} size={11}>{s.name}</T>
            </g>
          ))}
        </>
      );
    }
  }
}

export function Diagram({ spec }: { spec: DiagramSpec }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="my-2 w-full max-w-md rounded-xl border border-stone-200 bg-white" role="img" aria-label={`${spec.type} diagram`}>
      <Body spec={spec} />
    </svg>
  );
}

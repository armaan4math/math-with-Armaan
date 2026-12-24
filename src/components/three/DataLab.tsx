"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";
import { median } from "@/lib/tutor";
import Scene, { Label, Toggle } from "./Scene";

const PALETTE = ["#f43f5e", "#fb923c", "#facc15", "#4ade80", "#2dd4bf", "#38bdf8", "#818cf8", "#c084fc", "#f472b6", "#a3e635"];

function Cube({ target, color }: { target: [number, number, number]; color: string }) {
  const ref = useRef<THREE.Mesh>(null);
  const start = useRef(target);
  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    m.position.x = THREE.MathUtils.damp(m.position.x, target[0], 4, dt);
    m.position.y = THREE.MathUtils.damp(m.position.y, target[1], 4, dt);
    m.position.z = THREE.MathUtils.damp(m.position.z, target[2], 4, dt);
  });
  return (
    <mesh ref={ref} position={start.current}>
      <boxGeometry args={[0.75, 0.44, 0.75]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

const Tag = ({ at, children }: { at: [number, number, number]; children: React.ReactNode }) => (
  <Label position={at}>
    <span className="whitespace-nowrap rounded bg-black/60 px-1.5 text-xs font-bold text-white">{children}</span>
  </Label>
);

function Towers({ data, view }: { data: number[]; view: "raw" | "level" | "sort" }) {
  const n = data.length;
  const spacing = Math.min(1.3, 12 / n);
  const x = (i: number) => (i - (n - 1) / 2) * spacing;
  const H = 0.48;
  const total = data.reduce((s, v) => s + v, 0);
  const mean = total / n;
  const base = Math.floor(mean);
  const order = data.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v);
  const rank = new Map(order.map((o, r) => [o.i, r]));
  const mid = n % 2 ? [(n - 1) / 2] : [n / 2 - 1, n / 2];

  // Each cube keeps its identity so it can fly from its tower to its fair-share slot.
  const cubes: { key: string; color: string; target: [number, number, number] }[] = [];
  let k = 0;
  data.forEach((v, i) => {
    for (let j = 0; j < v; j++, k++) {
      let target: [number, number, number];
      if (view === "level") {
        const full = base * n;
        target = k < full ? [x(k % n), Math.floor(k / n) * H + H / 2, 0] : [x(k - full), base * H + H / 2 + 0.7, 0];
      } else {
        const col = view === "sort" ? rank.get(i)! : i;
        target = [x(col), j * H + H / 2, 0];
      }
      const lit = view === "sort" && mid.includes(rank.get(i)!);
      cubes.push({ key: `${i}-${j}`, color: view === "sort" ? (lit ? "#facc15" : "#64748b") : PALETTE[i % PALETTE.length], target });
    }
  });

  return (
    <group position={[0, -3, 0]}>
      <gridHelper args={[16, 16, "#475569", "#334155"]} />
      {cubes.map((c) => (
        <Cube key={c.key} target={c.target} color={c.color} />
      ))}
      {data.map((v, i) => {
        const col = view === "sort" ? rank.get(i)! : i;
        return (
          <Tag key={i} at={[x(col), -0.45, 0.8]}>
            {view === "level" ? Math.round(mean * 100) / 100 : v}
          </Tag>
        );
      })}
      {view !== "sort" && (
        <>
          <mesh position={[0, mean * H, 0]}>
            <boxGeometry args={[n * spacing + 0.6, 0.04, 1.3]} />
            <meshStandardMaterial color="#ffffff" transparent opacity={0.45} />
          </mesh>
          <Tag at={[(n * spacing) / 2 + 1, mean * H, 0]}>mean {Math.round(mean * 100) / 100}</Tag>
        </>
      )}
    </group>
  );
}

const YAHAPUR = [25, 24, 26, 28, 30, 35, 39, 43, 49, 56, 59, 44];
const WAHAPUR = [19, 17, 23, 30, 38, 35, 42, 39, 53, 60, 52, 42];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function DoubleBar() {
  return (
    <group position={[0, -3, 0]}>
      <gridHelper args={[16, 16, "#475569", "#334155"]} />
      {MONTHS.map((m, i) => (
        <group key={m} position={[(i - 5.5) * 1.05, 0, 0]}>
          {[YAHAPUR[i], WAHAPUR[i]].map((v, j) => (
            <mesh key={j} position={[j * 0.4 - 0.2, v / 20, 0]}>
              <boxGeometry args={[0.36, v / 10, 0.6]} />
              <meshStandardMaterial color={j ? "#fb923c" : "#2dd4bf"} />
            </mesh>
          ))}
          <Tag at={[0, -0.4, 0.8]}>{m}</Tag>
        </group>
      ))}
    </group>
  );
}

export default function DataLab() {
  const [text, setText] = useState("3, 8, 10, 5, 4");
  const [view, setView] = useState<"raw" | "level" | "sort" | "double">("raw");
  const parsed = (text.match(/\d+/g) ?? []).map(Number).slice(0, 12).map((v) => Math.min(v, 20));
  const data = parsed.length ? parsed : [0];
  const sum = data.reduce((s, v) => s + v, 0);
  const sorted = [...data].sort((a, b) => a - b);

  return (
    <div className="space-y-3">
      <Toggle value={view} onChange={setView} options={[["raw", "🏗️ Data"], ["level", "⚖️ Level karo (Mean)"], ["sort", "🎯 Sort (Median)"], ["double", "🧅 Double bar (Onion)"]]} />
      <Scene camera={[0, 2, 13]}>{view === "double" ? <DoubleBar /> : <Towers data={data} view={view} />}</Scene>
      {view === "double" ? (
        <p className="rounded-xl bg-teal-50 p-3 text-teal-900">
          🟦 Teal = Yahapur · 🟧 Orange = Wahapur. 3D mein height = price (₹). Mean: Yahapur ₹38.17, Wahapur ₹37.50.
        </p>
      ) : (
        <>
          <label className="block text-sm font-medium">
            Apna data likho (max 12 numbers, har ek 0–20):
            <input value={text} onChange={(e) => setText(e.target.value)} inputMode="text" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" />
          </label>
          <div className="flex flex-wrap gap-2 text-sm">
            {[["Guavas", "3, 8, 10, 5, 4"], ["Bounces", "6, 2, 9, 5, 4, 6, 3, 5"], ["Outlier add", "5, 6, 6, 7, 20"]].map(([l, v]) => (
              <button key={l} type="button" onClick={() => setText(v)} className="rounded-full border border-stone-300 px-3 py-1 hover:bg-stone-100">{l}</button>
            ))}
          </div>
          <div className="rounded-xl bg-teal-50 p-4 text-teal-950">
            <b>Mean</b> = {sum} ÷ {data.length} = <b>{Math.round((sum / data.length) * 100) / 100}</b> · <b>Median</b> = <b>{median(data)}</b> · <b>Range</b> = {sorted[sorted.length - 1] - sorted[0]}
            <div className="text-sm">Sorted: {sorted.join(", ")}</div>
            {view === "level" && sum % data.length !== 0 && <div className="text-sm">Upar hawa mein {sum % data.length} cube bache — unhe kaat kar sab mein baanto, isliye mean decimal hai.</div>}
          </div>
        </>
      )}
    </div>
  );
}

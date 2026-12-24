"use client";

import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import Scene, { Label, Slider, Toggle } from "./Scene";

type V = [number, number, number];
const rad = (d: number) => (d * Math.PI) / 180;

function Tag({ at, children, color = "#fff" }: { at: V; children: React.ReactNode; color?: string }) {
  return (
    <Label position={at}>
      <span className="pointer-events-none whitespace-nowrap rounded-md bg-black/60 px-1.5 py-0.5 text-xs font-bold" style={{ color }}>
        {children}
      </span>
    </Label>
  );
}

const Dot = ({ at, color }: { at: V; color: string }) => (
  <mesh position={at}>
    <sphereGeometry args={[0.18, 24, 24]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} />
  </mesh>
);

const ring = (cx: number, r: number): V[] =>
  Array.from({ length: 97 }, (_, i) => {
    const t = (i / 96) * Math.PI * 2;
    return [cx + r * Math.cos(t), 0, r * Math.sin(t)];
  });

/* ── SSS: two circles ───────────────────────── */
function Circles({ a, b, c }: { a: number; b: number; c: number }) {
  const scale = 7 / Math.max(a, b, c);
  const [A_, B_, C_] = [a * scale, b * scale, c * scale];
  const x = (B_ * B_ - A_ * A_ + C_ * C_) / (2 * C_);
  const h2 = B_ * B_ - x * x;
  const ok = h2 > 1e-6;
  const A: V = [-C_ / 2, 0, 0];
  const B: V = [C_ / 2, 0, 0];
  const C: V = [-C_ / 2 + x, 0, -Math.sqrt(Math.max(h2, 0))];
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-C_ / 2, 0);
    s.lineTo(C_ / 2, 0);
    s.lineTo(-C_ / 2 + x, Math.sqrt(Math.max(h2, 0)));
    s.closePath();
    return s;
  }, [C_, x, h2]);
  return (
    <group>
      <gridHelper args={[24, 24, "#475569", "#334155"]} position={[0, -0.06, 0]} />
      <Line points={ring(A[0], B_)} color="#fb923c" lineWidth={2} />
      <Line points={ring(B[0], A_)} color="#34d399" lineWidth={2} />
      {ok && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <extrudeGeometry args={[shape, { depth: 0.45, bevelEnabled: false }]} />
          <meshStandardMaterial color="#818cf8" transparent opacity={0.85} />
        </mesh>
      )}
      <Line points={[A, B]} color="#ffffff" lineWidth={5} />
      <Dot at={A} color="#f97316" />
      <Dot at={B} color="#10b981" />
      <Tag at={[A[0], 0.2, 0.55]}>A</Tag>
      <Tag at={[B[0], 0.2, 0.55]}>B</Tag>
      <Tag at={[0, 0.1, 0.6]}>AB = {c}</Tag>
      {ok && (
        <>
          <Dot at={[C[0], 0.5, C[2]]} color="#f43f5e" />
          <Tag at={[C[0], 1.1, C[2]]}>C</Tag>
          <Tag at={[(A[0] + C[0]) / 2, 0.8, C[2] / 2]} color="#fdba74">AC = {b}</Tag>
          <Tag at={[(B[0] + C[0]) / 2, 0.8, C[2] / 2]} color="#6ee7b7">BC = {a}</Tag>
        </>
      )}
    </group>
  );
}

/* ── Angle sum: tear and join ───────────────── */
function Wedge({ from, to, start, length, rot, color, on }: { from: V; to: V; start: number; length: number; rot: number; color: string; on: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current = THREE.MathUtils.damp(t.current, on ? 1 : 0, 3, dt);
    const m = ref.current;
    if (!m) return;
    const k = t.current;
    m.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k, 0.05 + Math.sin(k * Math.PI) * 1.5);
    m.rotation.z = rot * k;
  });
  return (
    <mesh ref={ref} position={from}>
      <circleGeometry args={[1.1, 40, rad(start), rad(length)]} />
      <meshBasicMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
}

function AngleSum({ A, B, joined }: { A: number; B: number; joined: boolean }) {
  const C = 180 - A - B;
  const base = 7;
  const bLen = (base * Math.sin(rad(B))) / Math.sin(rad(C));
  let cx = bLen * Math.cos(rad(A));
  let cy = bLen * Math.sin(rad(A));
  const k = Math.min(1, 4.2 / cy, 9 / Math.max(base, Math.abs(cx)));
  cx *= k;
  cy *= k;
  const w = base * k;
  const pa: V = [-w / 2, 0, 0];
  const pb: V = [w / 2, 0, 0];
  const pc: V = [-w / 2 + cx, cy, 0];
  const meet: V = [0, -2.4, 0];
  return (
    <group position={[0, -0.4, 0]}>
      <Line points={[pa, pb, pc, pa]} color="#c7d2fe" lineWidth={3} />
      <Line points={[[-6, cy, 0], [6, cy, 0]]} color="#64748b" lineWidth={1} dashed dashSize={0.3} gapSize={0.2} />
      <Line points={[[-3, meet[1], 0], [3, meet[1], 0]]} color="#ffffff" lineWidth={2} />
      <Wedge from={pa} to={meet} start={0} length={A} rot={0} color="#fb923c" on={joined} />
      <Wedge from={pb} to={meet} start={180 - B} length={B} rot={0} color="#34d399" on={joined} />
      {/* rotating C's wedge by −180° turns it into the middle slice of a straight angle */}
      <Wedge from={pc} to={meet} start={180 + A} length={C} rot={-Math.PI} color="#f43f5e" on={joined} />
      <Tag at={[pa[0] - 0.4, pa[1] - 0.4, 0]} color="#fdba74">A {A}°</Tag>
      <Tag at={[pb[0] + 0.4, pb[1] - 0.4, 0]} color="#6ee7b7">B {B}°</Tag>
      <Tag at={[pc[0], pc[1] + 0.5, 0]} color="#fda4af">C {C}°</Tag>
      {joined && <Tag at={[0, meet[1] - 0.6, 0]}>{A}° + {C}° + {B}° = 180° (straight line!)</Tag>}
    </group>
  );
}

/* ── Altitude ───────────────────────────────── */
function Altitude({ x }: { x: number }) {
  const A: V = [x, 3, 0], B: V = [-3, -1, 0], C: V = [3, -1, 0], D: V = [x, -1, 0];
  const obtuse = x < -3 || x > 3;
  return (
    <group position={[0, -0.6, 0]}>
      <Line points={[A, B, C, A]} color="#c7d2fe" lineWidth={4} />
      {obtuse && <Line points={[x < 0 ? B : C, D]} color="#94a3b8" lineWidth={2} dashed dashSize={0.25} gapSize={0.2} />}
      <Line points={[A, D]} color="#f43f5e" lineWidth={4} />
      <Line points={[[x + 0.4, -1, 0], [x + 0.4, -0.6, 0], [x, -0.6, 0]]} color="#f43f5e" lineWidth={2} />
      <Dot at={A} color="#f59e0b" />
      <Tag at={[x, 3.5, 0]}>A</Tag>
      <Tag at={[-3.3, -1.4, 0]}>B</Tag>
      <Tag at={[3.3, -1.4, 0]}>C</Tag>
      <Tag at={[x, -1.5, 0]} color="#fda4af">D (90°)</Tag>
    </group>
  );
}

export default function TriangleLab() {
  const [mode, setMode] = useState<"sss" | "sum" | "alt">("sss");
  const [a, setA] = useState(6);
  const [b, setB] = useState(5);
  const [c, setC] = useState(8);
  const [A, setAngA] = useState(50);
  const [B, setAngB] = useState(70);
  const [joined, setJoined] = useState(false);
  const [x, setX] = useState(1);

  const small = [a, b, c].sort((p, q) => p - q);
  const sum = small[0] + small[1];
  const safeB = Math.min(B, 160 - A);

  return (
    <div className="space-y-3">
      <Toggle value={mode} onChange={setMode} options={[["sss", "⭕ Triangle banega?"], ["sum", "✂️ Angle Sum"], ["alt", "🗼 Altitude"]]} />
      {mode === "sss" && (
        <>
          <Scene camera={[0, 10, 9]}>
            <Circles a={a} b={b} c={c} />
          </Scene>
          <div className="flex flex-wrap gap-4">
            <Slider label="AB (c)" value={c} min={1} max={15} onChange={setC} />
            <Slider label="AC (b)" value={b} min={1} max={15} onChange={setB} />
            <Slider label="BC (a)" value={a} min={1} max={15} onChange={setA} />
          </div>
          <div className={`rounded-xl p-3 font-semibold ${sum > small[2] ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900"}`}>
            {small[0]} + {small[1]} = {sum} {sum > small[2] ? ">" : sum === small[2] ? "=" : "<"} {small[2]} →{" "}
            {sum > small[2] ? "✅ Circles kaatte hain, triangle ban gaya!" : sum === small[2] ? "❌ Circles sirf touch karte hain — seedhi line." : "❌ Circles milte hi nahi — triangle impossible."}
          </div>
        </>
      )}
      {mode === "sum" && (
        <>
          <Scene camera={[0, 0, 12]}>
            <AngleSum A={A} B={safeB} joined={joined} />
          </Scene>
          <div className="flex flex-wrap items-center gap-4">
            <Slider label="∠A" value={A} min={20} max={120} onChange={(v) => { setAngA(v); setJoined(false); }} />
            <Slider label="∠B" value={safeB} min={20} max={160 - A} onChange={(v) => { setAngB(v); setJoined(false); }} />
            <button type="button" onClick={() => setJoined((j) => !j)} className="rounded-xl bg-rose-600 px-4 py-2 font-bold text-white hover:bg-rose-500">
              {joined ? "↩️ Wapas lagao" : "✂️ Tear & Join corners"}
            </button>
          </div>
        </>
      )}
      {mode === "alt" && (
        <>
          <Scene camera={[0, 0, 12]}>
            <Altitude x={x} />
          </Scene>
          <Slider label="Vertex A ko sarkao" value={x} min={-6} max={6} onChange={setX} />
          <p className="rounded-xl bg-indigo-50 p-3 text-indigo-900">
            {x < -3 || x > 3 ? "🔶 Obtuse triangle: altitude bahar gir rahi hai — base ko aage badhana pada." : x === -3 || x === 3 ? "📐 Right triangle: ek side hi altitude ban gayi!" : "🔷 Altitude triangle ke andar hai."}
          </p>
        </>
      )}
      <p className="text-xs text-stone-500">👆 Drag karke 3D ghumao · scroll se zoom.</p>
    </div>
  );
}

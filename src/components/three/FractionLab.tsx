"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Rich } from "../Rich";
import { gcd, frac, mixedTex, reduce, tex } from "@/lib/math";
import Scene, { Label, Slider, Toggle } from "./Scene";

function Block({ position, size, color, lift = 0 }: { position: [number, number, number]; size: [number, number, number]; color: string; lift?: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, position[1] + lift, 5, dt);
  });
  return (
    <mesh ref={ref} position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.45} />
    </mesh>
  );
}

function Chocolate({ a, b, c, d }: { a: number; b: number; c: number; d: number }) {
  const side = 7;
  const cw = side / d, rh = side / b;
  return (
    <group>
      {Array.from({ length: b * d }, (_, i) => {
        const row = Math.floor(i / d), col = i % d;
        const inR = row < a, inC = col < c;
        const color = inR && inC ? "#22c55e" : inR ? "#facc15" : inC ? "#60a5fa" : "#92684f";
        return (
          <Block key={`${b}-${d}-${i}`} position={[-side / 2 + cw * (col + 0.5), 0, -side / 2 + rh * (row + 0.5)]}
            size={[cw * 0.92, 0.6, rh * 0.92]} color={color} lift={inR && inC ? 1 : 0} />
        );
      })}
      <Label position={[0, 0, side / 2 + 0.6]}>
        <span className="whitespace-nowrap rounded bg-black/60 px-2 py-1 text-xs font-bold text-blue-300">{c}/{d} columns →</span>
      </Label>
      <Label position={[-side / 2 - 0.9, 0, 0]}>
        <span className="whitespace-nowrap rounded bg-black/60 px-2 py-1 text-xs font-bold text-yellow-300">{a}/{b} rows</span>
      </Label>
    </group>
  );
}

function Bars({ whole, n, d, counted }: { whole: number; n: number; d: number; counted: number }) {
  const length = 11;
  const unit = length / whole;
  const w = unit / d;
  return (
    <group>
      {Array.from({ length: whole * d }, (_, i) => {
        const group = Math.floor(i / n);
        const complete = (group + 1) * n <= whole * d;
        const lit = complete && group < counted;
        return (
          <Block key={`${whole}-${d}-${i}`} position={[-length / 2 + w * (i + 0.5), 0, 0]} size={[w * 0.9, 1, 2]}
            color={lit ? (group % 2 ? "#fb923c" : "#f43f5e") : complete ? "#fde68a" : "#64748b"} lift={lit ? 0.5 + (group % 2) * 0.3 : 0} />
        );
      })}
      {Array.from({ length: whole + 1 }, (_, i) => (
        <group key={i} position={[-length / 2 + unit * i, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.07, 2, 2.4]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
          <Label position={[0, -1.6, 0]}>
            <span className="rounded bg-black/60 px-1.5 text-xs font-bold text-white">{i}</span>
          </Label>
        </group>
      ))}
      {counted > 0 && (
        <Label position={[0, 2.6, 0]}>
          <span className="whitespace-nowrap rounded-lg bg-white px-3 py-1 text-lg font-black text-rose-600">{counted} pieces</span>
        </Label>
      )}
    </group>
  );
}

export default function FractionLab() {
  const [mode, setMode] = useState<"mul" | "div">("mul");
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const [c, setC] = useState(2);
  const [d, setD] = useState(5);
  const [whole, setWhole] = useState(3);
  const [n, setN] = useState(1);
  const [den, setDen] = useState(4);
  const [counted, setCounted] = useState(0);

  const sa = Math.min(a, b), sc = Math.min(c, d), sn = Math.min(n, den);
  const total = Math.floor((whole * den) / sn);

  useEffect(() => setCounted(0), [whole, den, sn]);
  const [counting, setCounting] = useState(false);
  useEffect(() => {
    if (!counting) return;
    if (counted >= total) {
      setCounting(false);
      return;
    }
    const t = setTimeout(() => setCounted((v) => v + 1), 350);
    return () => clearTimeout(t);
  }, [counting, counted, total]);

  const product = reduce(frac(BigInt(sa * sc), BigInt(b * d)));
  const quotient = reduce(frac(BigInt(whole * den), BigInt(sn)));
  const g = Number(gcd(BigInt(sa * sc), BigInt(b * d)));

  return (
    <div className="space-y-3">
      <Toggle value={mode} onChange={setMode} options={[["mul", "🍫 Multiply (area)"], ["div", "➗ Divide (kitne pieces?)"]]} />
      {mode === "mul" ? (
        <>
          <Scene camera={[5, 8, 8]}>
            <Chocolate a={sa} b={b} c={sc} d={d} />
          </Scene>
          <div className="flex flex-wrap gap-4">
            <Slider label="a (rows lo)" value={sa} min={1} max={b} onChange={setA} />
            <Slider label="b (total rows)" value={b} min={1} max={8} onChange={setB} />
            <Slider label="c (columns lo)" value={sc} min={1} max={d} onChange={setC} />
            <Slider label="d (total columns)" value={d} min={1} max={8} onChange={setD} />
          </div>
          <div className="rounded-xl bg-emerald-50 p-4 text-lg text-emerald-950">
            <Rich>{`$\\frac{${sa}}{${b}}\\times\\frac{${sc}}{${d}} = \\frac{${sa * sc}}{${b * d}}${g > 1 ? ` = ${tex(product)}` : ""}$`}</Rich>
            <p className="mt-1 text-sm">🟩 Green (upar uthe) pieces = {sa * sc}, total pieces = {b * d}.</p>
          </div>
        </>
      ) : (
        <>
          <Scene camera={[0, 6, 11]}>
            <Bars whole={whole} n={sn} d={den} counted={counted} />
          </Scene>
          <div className="flex flex-wrap items-center gap-4">
            <Slider label="Kitni rotiyan" value={whole} min={1} max={5} onChange={setWhole} />
            <Slider label="Piece: upar" value={sn} min={1} max={den} onChange={setN} />
            <Slider label="Piece: neeche" value={den} min={1} max={8} onChange={setDen} />
            <button type="button" onClick={() => { setCounted(0); setCounting(true); }} className="rounded-xl bg-orange-600 px-4 py-2 font-bold text-white hover:bg-orange-500">
              ▶ Gino!
            </button>
          </div>
          <div className="rounded-xl bg-orange-50 p-4 text-lg text-orange-950">
            <Rich>{`$${whole}\\div\\frac{${sn}}{${den}} = ${whole}\\times\\frac{${den}}{${sn}} = ${tex(quotient)}${mixedTex(quotient) ? ` = ${mixedTex(quotient)}` : ""}$`}</Rich>
            <p className="mt-1 text-sm">Grey tukde = bacha hua hissa, jo ek poora piece nahi banata.</p>
          </div>
        </>
      )}
    </div>
  );
}

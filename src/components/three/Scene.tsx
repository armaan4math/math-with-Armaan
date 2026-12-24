"use client";

import { Html, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Component, createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

// drei's <Html> re-mounts its first label when R3F connects events, which blanks it.
// A fixed portal target that exists before the canvas avoids that.
const PortalContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

export function Label({ position, children }: { position: [number, number, number]; children: ReactNode }) {
  const portal = useContext(PortalContext);
  return (
    <Html position={position} center zIndexRange={[10, 0]} portal={portal as RefObject<HTMLElement>}>
      {children}
    </Html>
  );
}

class Boundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function Scene({
  children,
  camera = [0, 6, 10],
  height = 420,
  orbit = true,
  autoRotate = false,
}: {
  children: ReactNode;
  camera?: [number, number, number];
  height?: number;
  orbit?: boolean;
  autoRotate?: boolean;
}) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = document.createElement("canvas");
    setSupported(Boolean(c.getContext("webgl2") || c.getContext("webgl")));
  }, []);

  const fallback = (
    <div className="grid h-full place-items-center p-6 text-center text-sm text-slate-300">
      Is device/browser mein 3D (WebGL) available nahi hai. Controls aur explanation phir bhi kaam karenge — diagrams lesson tab mein hain.
    </div>
  );

  return (
    <div
      ref={host}
      className="relative w-full touch-none overflow-hidden rounded-2xl bg-gradient-to-b from-slate-900 via-slate-800 to-indigo-950"
      style={{ height }}
    >
      {supported === false && fallback}
      {supported && (
        <Boundary fallback={fallback}>
          <PortalContext.Provider value={host}>
          <Canvas camera={{ position: camera, fov: 45 }} dpr={[1, 2]}>
            <ambientLight intensity={0.8} />
            <directionalLight position={[6, 10, 6]} intensity={1.6} />
            <pointLight position={[-8, 4, -4]} intensity={60} color="#a78bfa" />
            {children}
            {orbit && <OrbitControls makeDefault enablePan={false} autoRotate={autoRotate} minDistance={4} maxDistance={32} />}
          </Canvas>
          </PortalContext.Provider>
        </Boundary>
      )}
    </div>
  );
}

export function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <label className="flex min-w-40 flex-1 flex-col text-sm font-medium text-stone-700">
      <span>
        {label}: <b className="text-indigo-700">{value}</b>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="accent-indigo-600" />
    </label>
  );
}

export function Toggle<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={`rounded-full px-3 py-1.5 text-sm font-semibold transition ${value === v ? "bg-indigo-600 text-white shadow" : "bg-stone-100 text-stone-700 hover:bg-stone-200"}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

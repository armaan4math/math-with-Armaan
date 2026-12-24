"use client";

import { Float } from "@react-three/drei";
import Scene, { Label } from "./Scene";

export default function Hero3D() {
  return (
    <Scene height={260} camera={[0, 1.5, 9]} orbit={false}>
      {/* triangle prism */}
      <Float speed={2} rotationIntensity={1.2}>
        <mesh position={[-3.6, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[1.3, 1.3, 0.6, 3]} />
          <meshStandardMaterial color="#818cf8" roughness={0.3} />
        </mesh>
      </Float>
      {/* chocolate fraction grid */}
      <Float speed={1.6} rotationIntensity={0.8}>
        <group rotation={[0.6, 0.6, 0]}>
          {Array.from({ length: 12 }, (_, i) => (
            <mesh key={i} position={[(i % 4) * 0.55 - 0.82, i % 4 < 3 && i < 8 ? 0.2 : 0, Math.floor(i / 4) * 0.55 - 0.55]}>
              <boxGeometry args={[0.5, 0.3, 0.5]} />
              <meshStandardMaterial color={i % 4 < 3 && i < 8 ? "#fb923c" : "#a16207"} />
            </mesh>
          ))}
        </group>
      </Float>
      {/* bar chart */}
      <Float speed={2.4} rotationIntensity={0.6}>
        <group position={[3.6, -0.8, 0]} rotation={[0, -0.5, 0]}>
          {[1, 2.2, 1.5, 2.8].map((h, i) => (
            <mesh key={i} position={[i * 0.5 - 0.75, h / 2, 0]}>
              <boxGeometry args={[0.38, h, 0.38]} />
              <meshStandardMaterial color={["#2dd4bf", "#38bdf8", "#f472b6", "#facc15"][i]} />
            </mesh>
          ))}
        </group>
      </Float>
      <Label position={[0, -1.9, 0]}>
        <span className="pointer-events-none whitespace-nowrap text-sm font-bold text-white/90">△ Triangles · ½ Fractions · 📊 Data</span>
      </Label>
    </Scene>
  );
}

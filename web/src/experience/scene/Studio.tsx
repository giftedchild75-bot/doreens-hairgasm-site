"use client";
/**
 * Shot 3: the studio pavilion. A ring of fluted columns under a gold architrave, a plinth with a
 * glowing ring, and a mirror-dark floor (real reflections on capable devices). Built from
 * primitives + physical materials so there's no heavy download.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { journey, STUDIO_CENTER } from "../journey";

const COLUMNS = 14;
const RADIUS = 10.5;

export function Studio({ reflections }: { reflections: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);
  const columns = useMemo(
    () => Array.from({ length: COLUMNS }, (_, i) => {
      const a = ((i + 0.5) / COLUMNS) * Math.PI * 2;
      return [Math.sin(a) * RADIUS, Math.cos(a) * RADIUS] as const;
    }),
    [],
  );
  const marble = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#5a2a30", roughness: 0.35, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.3 }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c08a4a", roughness: 0.28, metalness: 1, emissive: "#3a1f08", emissiveIntensity: 0.4 }), []);

  const root = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (root.current) root.current.visible = journey.warmup || journey.smooth > 0.34;
    const near = THREE.MathUtils.clamp((journey.smooth - 0.55) * 6, 0, 1);
    if (ring.current) ring.current.rotation.z += dt * 0.15;
    if (halo.current) halo.current.opacity = 0.35 + 0.25 * Math.sin(state.clock.elapsedTime * 1.3) * near + near * 0.2;
  });

  return (
    <group ref={root} position={STUDIO_CENTER}>
      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[22, 96]} />
        {reflections ? (
          <MeshReflectorMaterial resolution={512} blur={[300, 80]} mixBlur={0.8} mixStrength={18} mirror={0.6} roughness={0.85} depthScale={0.6} minDepthThreshold={0.4} maxDepthThreshold={1.2} color="#2a0f14" metalness={0.5} />
        ) : (
          <meshStandardMaterial color="#2a0f14" roughness={0.3} metalness={0.5} />
        )}
      </mesh>
      {/* inlaid gold rings on the floor */}
      {[3.2, 6.8, RADIUS + 0.9].map((r) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} material={gold}>
          <ringGeometry args={[r, r + 0.05, 128]} />
        </mesh>
      ))}
      {/* columns */}
      {columns.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 3.6, 0]} material={marble}>
            <cylinderGeometry args={[0.32, 0.38, 7.2, 20, 1]} />
          </mesh>
          <mesh position={[0, 0.15, 0]} material={gold}><cylinderGeometry args={[0.55, 0.6, 0.3, 24]} /></mesh>
          <mesh position={[0, 7.3, 0]} material={gold}><cylinderGeometry args={[0.6, 0.42, 0.25, 24]} /></mesh>
        </group>
      ))}
      {/* architrave */}
      <mesh position={[0, 7.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
        <torusGeometry args={[RADIUS, 0.22, 16, 160]} />
      </mesh>
      {/* plinth + halo */}
      <mesh position={[0, 0.3, 0]} material={marble}><cylinderGeometry args={[1.6, 1.8, 0.6, 64]} /></mesh>
      <mesh ref={ring} position={[0, 0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.25, 1.4, 96]} />
        <meshBasicMaterial ref={halo} color="#ffcf8a" transparent opacity={0.5} toneMapped={false} />
      </mesh>
    </group>
  );
}

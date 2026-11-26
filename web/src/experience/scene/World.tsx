"use client";
/**
 * The world: one continuous scene the camera travels through, assembled per quality tier.
 *   tier 0 (phones / weak GPUs): fewer strands & motes, no reflections, bloom + vignette only
 *   tier 1: full counts, no reflections
 *   tier 2: full counts, real floor reflections, chromatic aberration
 * PerformanceMonitor steps the tier down live if frame rate drops.
 */
import { Suspense, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, AdaptiveDpr } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration, ToneMapping } from "@react-three/postprocessing";
import { ToneMappingMode, BlendFunction } from "postprocessing";
import * as THREE from "three";
import { HairVeil } from "./HairVeil";
import { Lighting, Dust, LightShaft, GalleryFloor } from "./Atmosphere";
import { Portraits, galleryPlacements, studioPlacements } from "./Portraits";
import { Studio } from "./Studio";
import { CrownParticles, Plaques } from "./Crown";
import { CameraRig } from "./CameraRig";
import { Arrival } from "./Arrival";
import { journey, STUDIO_CENTER } from "../journey";
import { portraitsFor } from "../assets";

const COUNTS = [
  { strands: 1100, dust: 1400, crown: 4200 },
  { strands: 2600, dust: 3200, crown: 5200 },
  { strands: 3400, dust: 4200, crown: 7000 },
] as const;

function Effects({ tier }: { tier: 0 | 1 | 2 }) {
  const ca = useMemo(() => new THREE.Vector2(0.0007, 0.0005), []);
  if (tier === 0) {
    return (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.8} luminanceThreshold={0.55} luminanceSmoothing={0.2} mipmapBlur />
        <Vignette darkness={0.75} offset={0.25} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={tier === 2 ? 4 : 0}>
      <Bloom intensity={1.05} luminanceThreshold={0.5} luminanceSmoothing={0.25} mipmapBlur />
      {tier === 2 ? <ChromaticAberration offset={ca} radialModulation modulationOffset={0.4} /> : <></>}
      <Noise opacity={0.05} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette darkness={0.78} offset={0.22} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export default function World({ initialTier, whatsappHref, onReady }: { initialTier: 0 | 1 | 2; whatsappHref: string; onReady: () => void }) {
  const [tier, setTier] = useState<0 | 1 | 2>(initialTier);
  const counts = COUNTS[tier];
  const list = useMemo(() => portraitsFor(tier), [tier]);
  const gallery = useMemo(() => galleryPlacements(list), [list]);
  const studio = useMemo(() => studioPlacements(list, STUDIO_CENTER), [list]);

  return (
    <Canvas
      className="cr-canvas"
      dpr={tier === 0 ? [1, 1.5] : [1, 2]}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false }}
      camera={{ fov: 62, near: 0.1, far: 900, position: [0, 9, 150] }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.NoToneMapping; gl.outputColorSpace = THREE.SRGBColorSpace; }}
      onPointerMove={(e) => { journey.pointer.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); }}
    >
      <PerformanceMonitor flipflops={2} onDecline={() => setTier((t) => (t > 0 ? ((t - 1) as 0 | 1) : t))} onFallback={() => setTier(0)} />
      <AdaptiveDpr pixelated={false} />
      <CameraRig />
      <Lighting />
      <Arrival />
      <Dust count={counts.dust} />
      <HairVeil count={counts.strands} />
      {/* shafts: one through the veil, one down each side of the gallery, one onto the plinth */}
      <LightShaft position={[4.2, 5.2, 4]} radius={2.2} height={10} color="#ffb3c8" strength={0.14} tilt={0.18} from={0.17} to={0.4} />
      <LightShaft position={[-3.5, 4.4, -14]} radius={1.8} height={9} color="#c9a8ff" strength={0.12} tilt={-0.1} from={0.3} to={0.62} />
      <LightShaft position={[3.2, 4.4, -26]} radius={1.8} height={9} color="#ffd6a0" strength={0.12} tilt={0.1} from={0.3} to={0.66} />
      <LightShaft position={[STUDIO_CENTER.x, 7, STUDIO_CENTER.z]} radius={3.2} height={14} color="#ffd59a" strength={0.11} from={0.45} to={1.01} />
      <Suspense fallback={null}>
        <Portraits placements={gallery} />
        <Portraits placements={studio} />
        <Ready onReady={onReady} />
      </Suspense>
      <GalleryFloor />
      <Studio reflections={tier === 2} />
      <CrownParticles count={counts.crown} />
      <Plaques whatsappHref={whatsappHref} />
      <Effects tier={tier} />
    </Canvas>
  );
}

/** Mounts once every Suspense asset above has loaded. */
function Ready({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const done = useRef(false);
  // Keep every object visible for a few frames and pre-compile all programs, so the visitor
  // never sees a black frame or a hitch when a new shot's materials first appear.
  useFrame(() => {
    if (done.current) return;
    frames.current++;
    if (frames.current === 2) void gl.compileAsync(scene, camera).catch(() => {});
    if (frames.current > 45) { done.current = true; journey.warmup = false; onReady(); }
  });
  return null;
}

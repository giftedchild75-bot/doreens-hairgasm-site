"use client";
/**
 * Portraits: the owner's real photos as objects in the world, not cards on a page. Each one
 * dissolves in (noise threshold with a gold burning edge) as the camera approaches, tilts toward
 * the pointer, lifts and glows on hover, and opens its product or service when tapped.
 */
import { useMemo, useRef, useState } from "react";
import { useFrame, useLoader, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, FOG_UNIFORMS, applyFog } from "./shaders";
import { journey } from "../journey";
import type { Portrait } from "../assets";

const vert = /* glsl */ `
varying vec2 vUv; varying float vDepth;
void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vDepth = -mv.z; gl_Position = projectionMatrix * mv; }`;

const frag = /* glsl */ `
${NOISE}
${FOG_UNIFORMS}
uniform sampler2D uMap; uniform float uReveal; uniform float uHover; uniform float uTime; uniform vec2 uCover;
varying vec2 vUv; varying float vDepth;
void main(){
  // object-fit: cover inside the frame
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  vec3 col = texture2D(uMap, uv).rgb;
  // gentle grade: lift shadows toward burgundy, warm highlights
  col = mix(col, col * vec3(1.06, 0.97, 0.92) + vec3(0.03, 0.0, 0.01), 0.6);
  float n = noise(vec3(vUv * 6.0, uTime * 0.15)) * 0.7 + noise(vec3(vUv * 22.0, 1.0)) * 0.3;
  float threshold = uReveal * 1.25 - 0.12;
  float shown = smoothstep(threshold - 0.02, threshold + 0.02, 1.0 - n);
  float edge = smoothstep(0.09, 0.0, abs((1.0 - n) - threshold)) * (1.0 - step(0.999, uReveal));
  col += vec3(1.0, 0.72, 0.38) * edge * 2.2;
  // hover: soft sheen sweeping across
  float sweep = smoothstep(0.12, 0.0, abs(vUv.x + vUv.y * 0.4 - fract(uTime * 0.35) * 1.8 + 0.2));
  col += uHover * (0.12 + sweep * 0.25);
  ${applyFog("col")}
  float a = max(shown, edge);
  if (a < 0.01) discard;
  gl_FragColor = vec4(col, a);
}`;

const frameFrag = /* glsl */ `
${FOG_UNIFORMS}
uniform float uReveal; uniform float uHover; uniform vec3 uGold;
varying vec2 vUv; varying float vDepth;
void main(){
  vec2 d = abs(vUv - 0.5) * 2.0;
  float border = smoothstep(0.90, 0.93, max(d.x, d.y));
  vec3 col = mix(vec3(0.05, 0.01, 0.025), uGold * (0.6 + uHover * 0.9), border);
  ${applyFog("col")}
  gl_FragColor = vec4(col, uReveal * (0.55 + border * 0.45));
}`;

export interface Placement {
  portrait: Portrait;
  position: [number, number, number];
  rotationY: number;
  height?: number;
}

function Frame({ placement, texture }: { placement: Placement; texture: THREE.Texture }) {
  const group = useRef<THREE.Group>(null);
  const [hover, setHover] = useState(false);
  const h = placement.height ?? 2.6;
  const img = texture.image as { width: number; height: number };
  const aspect = img.width / img.height; // portraits ≈ 0.56
  const w = h * 0.68; // frame aspect ~2:3, photo covers it
  const coverX = Math.min(1, (w / h) / aspect);
  const coverY = Math.min(1, aspect / (w / h));
  const uniforms = useMemo(
    () => ({ uMap: { value: texture }, uReveal: { value: 0 }, uHover: { value: 0 }, uTime: { value: 0 }, uCover: { value: new THREE.Vector2(coverX, coverY) }, uFogColor: { value: new THREE.Color() }, uFogNear: { value: 2 }, uFogFar: { value: 30 }, uGold: { value: new THREE.Color("#d9a35b") } }),
    [texture, coverX, coverY],
  );
  const base = useMemo(() => new THREE.Vector3(...placement.position), [placement.position]);
  const seed = useMemo(() => Math.random() * 10, []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const dist = state.camera.position.distanceTo(base);
    // appears from ~24m, fully shown by ~12m; fades away as the camera rises to the crown so no frame cuts into that shot
    const target = THREE.MathUtils.smoothstep(24 - dist, 0, 12) * (1 - THREE.MathUtils.smoothstep(journey.smooth, 0.82, 0.9));
    uniforms.uReveal.value = THREE.MathUtils.damp(uniforms.uReveal.value, target, 3, dt);
    uniforms.uHover.value = THREE.MathUtils.damp(uniforms.uHover.value, hover ? 1 : 0, 6, dt);
    uniforms.uTime.value += dt;
    const fog = state.scene.fog as THREE.Fog;
    uniforms.uFogColor.value.copy(fog.color); uniforms.uFogNear.value = fog.near; uniforms.uFogFar.value = fog.far;
    const t = state.clock.elapsedTime + seed;
    g.position.set(base.x, base.y + Math.sin(t * 0.6) * 0.08 + uniforms.uHover.value * 0.15, base.z);
    g.rotation.y = placement.rotationY + journey.pointer.x * 0.12 + Math.sin(t * 0.3) * 0.03;
    g.rotation.x = -journey.pointer.y * 0.06;
    g.scale.setScalar(1 + uniforms.uHover.value * 0.05);
    g.visible = journey.warmup || uniforms.uReveal.value > 0.005;
  });

  const over = (e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHover(true); journey.hovered = placement.portrait.label; document.body.style.cursor = "pointer"; };
  const out = () => { setHover(false); if (journey.hovered === placement.portrait.label) journey.hovered = null; document.body.style.cursor = ""; };
  const click = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); if (uniforms.uReveal.value > 0.6) window.location.href = placement.portrait.href; };

  return (
    <group ref={group}>
      <mesh position={[0, 0, -0.02]}>
        <planeGeometry args={[w * 1.08, h * 1.06]} />
        <shaderMaterial vertexShader={vert} fragmentShader={frameFrag} uniforms={uniforms} transparent depthWrite={false} />
      </mesh>
      <mesh onPointerOver={over} onPointerOut={out} onClick={click}>
        <planeGeometry args={[w, h]} />
        <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent />
      </mesh>
    </group>
  );
}

export function Portraits({ placements }: { placements: Placement[] }) {
  const textures = useLoader(THREE.TextureLoader, placements.map((p) => p.portrait.src));
  useMemo(() => textures.forEach((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }), [textures]);
  return (
    <>
      {placements.map((p, i) => <Frame key={p.portrait.src + i} placement={p} texture={textures[i]} />)}
    </>
  );
}

/** Gallery layout: alternating sides down the corridor, angled toward the camera path. */
export function galleryPlacements(list: Portrait[]): Placement[] {
  return list.slice(0, 6).map((portrait, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -4.5 - i * 5;
    return { portrait, position: [side * 3.1, 2.0, z], rotationY: side * -0.55 };
  });
}

/** Studio layout: a ring around the plinth, facing outward toward the orbiting camera. */
export function studioPlacements(list: Portrait[], center: THREE.Vector3): Placement[] {
  const ring = list.slice(6).length ? list.slice(6) : list.slice(0, 6);
  return ring.map((portrait, i) => {
    const a = (i / ring.length) * Math.PI * 2 + 0.3;
    const r = 4.3;
    return { portrait, position: [center.x + Math.sin(a) * r, 1.9, center.z + Math.cos(a) * r], rotationY: a, height: 2.3 };
  });
}

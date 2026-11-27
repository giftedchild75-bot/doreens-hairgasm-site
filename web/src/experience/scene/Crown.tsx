"use client";
/**
 * Shot 4: thousands of gold motes drifting around the studio gather into the brand's crown.
 * A two-state particle morph (scattered → crown) driven by the shot's progress, with a slow
 * turn the visitor can push by dragging. The closing title card (DOM) leads to the shop.
 */
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { CROWN_CENTER, journey, shotAt } from "../journey";

const vert = /* glsl */ `
attribute vec3 aCrown; attribute float aSeed;
uniform float uMorph; uniform float uTime; uniform float uPixel;
varying float vGlow;
void main(){
  float m = smoothstep(aSeed * 0.35, aSeed * 0.35 + 0.65, uMorph);   // staggered arrival
  vec3 scattered = position + vec3(sin(uTime * 0.4 + aSeed * 30.0), cos(uTime * 0.3 + aSeed * 20.0), sin(uTime * 0.35 + aSeed * 50.0)) * 0.6;
  vec3 p = mix(scattered, aCrown, m);
  p += normalize(aCrown + 0.001) * sin(uTime * 2.0 + aSeed * 40.0) * 0.03 * m;   // breathing shimmer
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vGlow = (0.35 + 0.65 * m) * (1.0 - smoothstep(0.75, 1.0, uMorph) * 0.8);
  gl_PointSize = uPixel * (14.0 + aSeed * 18.0) / max(-mv.z, 0.5);
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */ `
uniform vec3 uColor; varying float vGlow;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(uColor * (0.9 + vGlow * 0.8), a * vGlow * 0.8);
}`;

/** Points on a crown: a band (circle swept up) plus five peaks, each a triangle face. */
function crownPoint(): THREE.Vector3 {
  const r = 2.3;
  if (Math.random() < 0.45) {
    const a = Math.random() * Math.PI * 2;
    return new THREE.Vector3(Math.sin(a) * r, THREE.MathUtils.randFloat(-0.9, -0.2), Math.cos(a) * r);
  }
  const k = Math.floor(Math.random() * 5);
  const a0 = (k / 5) * Math.PI * 2, a1 = ((k + 1) / 5) * Math.PI * 2, am = (a0 + a1) / 2;
  // random point in triangle (base a0..a1 at y=-0.2, apex am at y=1.6)
  let u = Math.random(), v = Math.random();
  if (u + v > 1) { u = 1 - u; v = 1 - v; }
  const A = new THREE.Vector3(Math.sin(a0) * r, -0.2, Math.cos(a0) * r);
  const B = new THREE.Vector3(Math.sin(a1) * r, -0.2, Math.cos(a1) * r);
  const C = new THREE.Vector3(Math.sin(am) * r * 0.92, 1.6, Math.cos(am) * r * 0.92);
  return A.multiplyScalar(1 - u - v).add(B.multiplyScalar(u)).add(C.multiplyScalar(v));
}

export function CrownParticles({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3), crown = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s = new THREE.Vector3().randomDirection().multiplyScalar(THREE.MathUtils.randFloat(4, 15));
      pos.set([s.x, s.y * 0.6, s.z], i * 3);
      const c = crownPoint();
      crown.set([c.x, c.y, c.z], i * 3);
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aCrown", new THREE.BufferAttribute(crown, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uMorph: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color("#ffc46b") } }), []);

  useFrame((state, dt) => {
    const { shot, t } = shotAt(journey.smooth);
    const target = shot.id === "crown" ? THREE.MathUtils.smoothstep(t, 0.05, 0.6) : 0;
    uniforms.uMorph.value = THREE.MathUtils.damp(uniforms.uMorph.value, target, 2.5, dt);
    uniforms.uTime.value += dt;
    uniforms.uPixel.value = state.gl.getPixelRatio();
    if (group.current) {
      group.current.rotation.y += dt * (0.12 + Math.abs(journey.drag.x) * 0.0) + journey.drag.x * 0.002;
      group.current.visible = journey.warmup || journey.smooth > 0.55;
    }
  });

  return (
    <group ref={group} position={CROWN_CENTER} scale={1.35}>
      <SolidCrown morph={uniforms.uMorph} />
      <points geometry={geo} frustumCulled={false}>
        <shaderMaterial vertexShader={vert} fragmentShader={frag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  );
}

/** Champagne-gold filigree crown: a fine double rim, a slim band set with small garnet stones,
 * and ten slender pointed arches (tall and short alternating) drawn as thin tubes, so it reads
 * as jewellery, not a toy. A studio environment map gives the metal real reflections. */
function SolidCrown({ morph }: { morph: { value: number } }) {
  const group = useRef<THREE.Group>(null);
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const tex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return tex;
  }, [gl]);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9b27c", metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: 1.0, emissive: "#2b1405", emissiveIntensity: 0.15, transparent: true, opacity: 0 }), [env]);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a0a1f", metalness: 0.3, roughness: 0.08, envMap: env, envMapIntensity: 2, emissive: "#3a0412", emissiveIntensity: 0.6, transparent: true, opacity: 0 }), [env]);
  const pearl = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4e6d4", metalness: 0.1, roughness: 0.18, envMap: env, envMapIntensity: 1.4, transparent: true, opacity: 0 }), [env]);
  const r = 2.3;
  const N = 10;
  const arches = useMemo(() => Array.from({ length: N }, (_, k) => {
    const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2, am = (a0 + a1) / 2;
    const tall = k % 2 === 0;
    const h = tall ? 1.55 : 0.85;
    const at = (a: number, y: number, rr = r) => new THREE.Vector3(Math.sin(a) * rr, y, Math.cos(a) * rr);
    // a gothic point: shoulders swell outward a touch, then sweep in to a fine apex
    const curve = new THREE.CatmullRomCurve3([
      at(a0, 0), at(a0 + (am - a0) * 0.35, h * 0.42, r * 1.02), at(am - (am - a0) * 0.12, h * 0.86, r * 0.99), at(am, h, r * 0.97),
      at(am + (a1 - am) * 0.12, h * 0.86, r * 0.99), at(am + (a1 - am) * 0.65, h * 0.42, r * 1.02), at(a1, 0),
    ], false, "centripetal");
    return { geo: new THREE.TubeGeometry(curve, 64, tall ? 0.034 : 0.026, 8, false), apex: at(am, h + 0.07, r * 0.97), tall, am };
  }), []);
  useFrame(() => {
    const o = THREE.MathUtils.smoothstep(morph.value, 0.5, 0.95);
    gold.opacity = o; stone.opacity = o; pearl.opacity = o;
    if (group.current) group.current.visible = journey.warmup || o > 0.01;
  });
  return (
    <group ref={group} position={[0, -0.35, 0]}>
      {/* band: a slim sleeve between two fine rims */}
      <mesh material={gold} position={[0, -0.27, 0]}><cylinderGeometry args={[r, r, 0.42, 128, 1, true]} /></mesh>
      <mesh material={gold} position={[0, -0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.045, 12, 160]} /></mesh>
      <mesh material={gold} position={[0, -0.04, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.035, 12, 160]} /></mesh>
      {arches.map((a, i) => (
        <group key={i}>
          <mesh material={gold} geometry={a.geo} />
          {a.tall
            ? <mesh material={pearl} position={a.apex}><sphereGeometry args={[0.07, 20, 14]} /></mesh>
            : <mesh material={gold} position={a.apex}><sphereGeometry args={[0.04, 12, 10]} /></mesh>}
          {/* a small cut stone set in the band under every tall arch */}
          {a.tall && (
            <mesh material={stone} position={[Math.sin(a.am) * (r + 0.02), -0.27, Math.cos(a.am) * (r + 0.02)]} rotation={[0, a.am, Math.PI / 4]} scale={[1, 1, 0.55]}>
              <octahedronGeometry args={[0.11, 0]} />
            </mesh>
          )}
        </group>
      ))}
      <pointLight color="#ffe2b8" intensity={6} distance={9} decay={1.6} position={[0, 0.8, 3]} />
    </group>
  );
}

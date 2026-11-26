"use client";
/**
 * Shot 0, the arrival: the visitor opens onto another dimension. A dusk sky with drifting cloud
 * banks and stars, endless rose-gold dunes, floating rock islands with waterfalls of hair-like
 * light, and on the horizon an enormous crown-shaped gate whose portal swirls like silk. The
 * camera glides over the dunes and flies through the portal into the studio's world.
 * All procedural (shaders + primitives): nothing to download.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, FOG_UNIFORMS, applyFog } from "./shaders";
import { GATE_CENTER, journey } from "../journey";

// ---------------------------------------------------------------- sky
const skyVert = /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const skyFrag = /* glsl */ `
${NOISE}
uniform float uTime; uniform float uFade; varying vec3 vDir;
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 zenith = vec3(0.06, 0.03, 0.12), mid = vec3(0.42, 0.13, 0.30), horizon = vec3(1.0, 0.58, 0.40);
  vec3 col = mix(horizon, mid, smoothstep(0.0, 0.22, h));
  col = mix(col, zenith, smoothstep(0.18, 0.75, h));
  // low sun behind the gate
  vec3 sunDir = normalize(vec3(0.0, 0.06, -1.0));
  float sun = max(dot(d, sunDir), 0.0);
  col += vec3(1.0, 0.62, 0.38) * pow(sun, 18.0) * 1.4 + vec3(1.0, 0.45, 0.5) * pow(sun, 3.0) * 0.25;
  // cloud banks
  vec2 uv = d.xz / max(h + 0.25, 0.08);
  float c = fbm(vec3(uv * 0.35 + vec2(uTime * 0.008, 0.0), uTime * 0.01));
  float cloud = smoothstep(0.48, 0.78, c) * smoothstep(-0.02, 0.25, h);
  col = mix(col, mix(vec3(0.55, 0.22, 0.32), vec3(1.0, 0.72, 0.6), pow(sun, 2.0)), cloud * 0.75);
  // stars where the sky darkens
  float st = step(0.9975, hash(floor(d * 420.0))) * smoothstep(0.25, 0.6, h);
  col += st * 0.9;
  gl_FragColor = vec4(col * uFade, 1.0);
}`;

function Sky() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uFade: { value: 1 } }), []);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    // the sky belongs to the arrival; it dims away once we're through the gate
    uniforms.uFade.value = THREE.MathUtils.clamp(1 - (journey.smooth - 0.19) * 25, 0, 1);
    if (mesh.current) { mesh.current.position.copy(state.camera.position); mesh.current.visible = journey.warmup || uniforms.uFade.value > 0.01; }
  });
  return (
    <mesh ref={mesh} renderOrder={-1}>
      <sphereGeometry args={[400, 48, 24]} />
      <shaderMaterial vertexShader={skyVert} fragmentShader={skyFrag} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
}

// ---------------------------------------------------------------- dunes
const duneVert = /* glsl */ `
${NOISE}
varying float vH; varying float vDepth; varying vec3 vWorld;
void main(){
  vec3 p = position;
  vec2 q = (modelMatrix * vec4(p, 1.0)).xz;
  float h = noise(vec3(q * 0.035, 0.0)) * 5.0 + noise(vec3(q * 0.11, 3.0)) * 1.3 + sin(q.x * 0.08 + q.y * 0.05) * 0.8;
  float lane = smoothstep(4.0, 18.0, abs(q.x));            // keep a valley open for the flight
  p.z += h * (0.25 + 0.75 * lane);                          // plane is rotated, local z = world up
  vec4 w = modelMatrix * vec4(p, 1.0); vWorld = w.xyz; vH = h;
  vec4 mv = viewMatrix * w; vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const duneFrag = /* glsl */ `
${NOISE}
${FOG_UNIFORMS}
uniform float uFade; varying float vH; varying float vDepth; varying vec3 vWorld;
void main(){
  vec3 low = vec3(0.16, 0.05, 0.08), high = vec3(0.85, 0.45, 0.36);
  vec3 col = mix(low, high, smoothstep(0.0, 6.0, vH));
  float ripple = sin(vWorld.x * 2.2 + noise(vWorld * 0.4) * 6.0) * 0.5 + 0.5;
  col *= 0.85 + ripple * 0.15;
  float glint = step(0.996, hash(floor(vWorld * 6.0))) * 1.5;   // sparkle in the sand
  col += vec3(1.0, 0.8, 0.6) * glint;
  ${applyFog("col")}
  gl_FragColor = vec4(col * uFade, 1.0);
}`;

function Dunes() {
  const uniforms = useMemo(() => ({ uFade: { value: 1 }, uFogColor: { value: new THREE.Color() }, uFogNear: { value: 20 }, uFogFar: { value: 150 } }), []);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    const fog = state.scene.fog as THREE.Fog;
    uniforms.uFogColor.value.copy(fog.color); uniforms.uFogNear.value = fog.near; uniforms.uFogFar.value = fog.far;
    uniforms.uFade.value = THREE.MathUtils.clamp(1 - (journey.smooth - 0.19) * 25, 0, 1);
    if (mesh.current) mesh.current.visible = journey.warmup || uniforms.uFade.value > 0.01;
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.2, 90]}>
      <planeGeometry args={[420, 220, 220, 120]} />
      <shaderMaterial vertexShader={duneVert} fragmentShader={duneFrag} uniforms={uniforms} />
    </mesh>
  );
}

// ---------------------------------------------------------------- floating islands
const ISLANDS: { p: [number, number, number]; s: number }[] = [
  { p: [-46, 20, 62], s: 6 }, { p: [38, 26, 48], s: 8 }, { p: [-26, 34, 22], s: 4.5 }, { p: [58, 16, 96], s: 5 }, { p: [-64, 30, 112], s: 7 }, { p: [22, 40, 4], s: 3.5 },
];

function Islands() {
  const group = useRef<THREE.Group>(null);
  const rock = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a3c3e", roughness: 0.85, flatShading: true, emissive: "#2a0c14", emissiveIntensity: 0.6 }), []);
  const moss = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d58a6a", roughness: 0.7, emissive: "#4a1420", emissiveIntensity: 0.5, flatShading: true }), []);
  const fall = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffc8a0", transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  const geos = useMemo(() => ISLANDS.map((_, i) => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k);
      const n = Math.sin(k * 12.9898 + i) * 0.5 + 0.5;
      pos.setY(k, y < 0 ? y * (1.8 + n * 0.8) : y * 0.35); // inverted-cone island
      pos.setX(k, pos.getX(k) * (0.9 + n * 0.3));
    }
    g.computeVertexNormals();
    return g;
  }), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    group.current?.children.forEach((c, i) => { c.position.y = ISLANDS[i].p[1] + Math.sin(t * 0.25 + i) * 0.8; c.rotation.y = t * 0.02 * (i % 2 ? 1 : -1); });
    if (group.current) group.current.visible = journey.warmup || journey.smooth < 0.22;
  });
  return (
    <group ref={group}>
      {ISLANDS.map((isl, i) => (
        <group key={i} position={isl.p} scale={isl.s}>
          <mesh geometry={geos[i]} material={rock} />
          <mesh position={[0, 0.36, 0]} material={moss}><cylinderGeometry args={[0.95, 1.0, 0.08, 9]} /></mesh>
          <mesh position={[0.5, -2.6, 0.2]} material={fall}><planeGeometry args={[0.25, 5]} /></mesh>
        </group>
      ))}
    </group>
  );
}

// ---------------------------------------------------------------- the crown gate + portal
const portalFrag = /* glsl */ `
${NOISE}
uniform float uTime; uniform float uOpen; varying vec2 vUv;
void main(){
  vec2 c = vUv - 0.5; float r = length(c) * 2.0; float a = atan(c.y, c.x);
  float swirl = noise(vec3(cos(a) * 2.0 + r * 3.0 - uTime * 0.6, sin(a) * 2.0 - r * 2.0, uTime * 0.2));
  float strands = sin(a * 26.0 + r * 14.0 - uTime * 1.4 + swirl * 6.0) * 0.5 + 0.5;
  vec3 col = mix(vec3(0.55, 0.08, 0.22), vec3(1.0, 0.78, 0.5), strands * swirl);
  col += vec3(1.0, 0.9, 0.75) * smoothstep(0.35, 0.0, r) * 1.6;           // bright core
  float alpha = smoothstep(1.0, 0.85, r) * uOpen;
  gl_FragColor = vec4(col * (1.2 + uOpen), alpha);
}`;
const portalVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function Gate() {
  const group = useRef<THREE.Group>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uOpen: { value: 0.6 } }), []);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d39a52", metalness: 1, roughness: 0.25, emissive: "#5a2a0c", emissiveIntensity: 0.6 }), []);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b1016", roughness: 0.8 }), []);
  const R = 9; // portal radius: the camera flies through the centre
  const spikes = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const a = Math.PI * (0.12 + (i / 6) * 0.76);
    return { x: Math.cos(a) * (R + 1.2), y: Math.sin(a) * (R + 1.2), rot: a - Math.PI / 2, tall: i === 3 ? 7 : i % 2 ? 4.2 : 5.4 };
  }), []);
  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    const near = THREE.MathUtils.clamp(1 - (state.camera.position.z - GATE_CENTER.z) / 70, 0, 1);
    uniforms.uOpen.value = 0.5 + near * 0.8;
    if (group.current) group.current.visible = journey.warmup || journey.smooth < 0.24;
  });
  return (
    <group ref={group} position={[GATE_CENTER.x, GATE_CENTER.y + 1.5, GATE_CENTER.z]}>
      <mesh material={gold}><torusGeometry args={[R, 0.7, 24, 128]} /></mesh>
      <mesh material={gold} position={[0, 0, -0.6]}><torusGeometry args={[R + 1.3, 0.25, 12, 128]} /></mesh>
      {spikes.map((s, i) => (
        <group key={i} position={[s.x, s.y, 0]} rotation={[0, 0, s.rot]}>
          <mesh material={gold} position={[0, s.tall / 2, 0]}><coneGeometry args={[0.9, s.tall, 6]} /></mesh>
          <mesh position={[0, s.tall + 0.5, 0]}><sphereGeometry args={[0.5, 16, 12]} /><meshBasicMaterial color="#ffb3c8" toneMapped={false} /></mesh>
        </group>
      ))}
      {/* two pillars anchoring the ring into the dunes */}
      {[-1, 1].map((k) => <mesh key={k} material={stone} position={[k * (R + 0.4), -R / 2 - 2, 0]}><cylinderGeometry args={[1.1, 1.6, R + 2, 8]} /></mesh>)}
      <mesh position={[0, 0, 0.05]}>
        <circleGeometry args={[R - 0.4, 96]} />
        <shaderMaterial vertexShader={portalVert} fragmentShader={portalFrag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </mesh>
      <pointLight color="#ffb48a" intensity={120} distance={80} decay={1.5} position={[0, 0, 4]} />
    </group>
  );
}

export function Arrival() {
  return (
    <>
      <Sky />
      <Dunes />
      <Islands />
      <Gate />
    </>
  );
}

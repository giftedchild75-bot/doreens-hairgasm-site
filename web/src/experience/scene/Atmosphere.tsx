"use client";
/**
 * Atmosphere: fog, background, drifting dust and volumetric light shafts. Lighting is graded
 * per shot and blended across shot boundaries, so the light "evolves" through the journey.
 */
import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, FOG_UNIFORMS, applyFog } from "./shaders";
import { journey, SHOTS, shotAt, STUDIO_CENTER } from "../journey";

const palettes = SHOTS.map((s) => ({ fog: new THREE.Color(s.fog), key: new THREE.Color(s.key), rim: new THREE.Color(s.rim), near: s.fogNear, far: s.fogFar }));

/** Blend this shot's palette into the next across the last 30% of the shot. */
function blended(p: number, out: { fog: THREE.Color; key: THREE.Color; rim: THREE.Color; near: number; far: number }) {
  const { index, t } = shotAt(p);
  const a = palettes[index], b = palettes[Math.min(index + 1, palettes.length - 1)];
  const k = THREE.MathUtils.smoothstep(t, 0.7, 1);
  out.fog.copy(a.fog).lerp(b.fog, k); out.key.copy(a.key).lerp(b.key, k); out.rim.copy(a.rim).lerp(b.rim, k);
  out.near = THREE.MathUtils.lerp(a.near, b.near, k); out.far = THREE.MathUtils.lerp(a.far, b.far, k);
  return out;
}

export function Lighting() {
  const { scene } = useThree();
  const key = useRef<THREE.PointLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const studio = useRef<THREE.SpotLight>(null);
  const cur = useMemo(() => ({ fog: new THREE.Color(), key: new THREE.Color(), rim: new THREE.Color(), near: 2, far: 20 }), []);
  const fog = useMemo(() => new THREE.Fog("#12030a", 2, 22), []);
  useMemo(() => { scene.fog = fog; scene.background = new THREE.Color("#12030a"); }, [scene, fog]);

  useFrame((state) => {
    blended(journey.smooth, cur);
    fog.color.copy(cur.fog); fog.near = cur.near; fog.far = cur.far;
    (scene.background as THREE.Color).copy(cur.fog);
    const cam = state.camera.position;
    if (key.current) { key.current.color.copy(cur.key); key.current.position.set(cam.x + 2, cam.y + 3, cam.z - 4); }
    if (rim.current) { rim.current.color.copy(cur.rim); rim.current.position.set(cam.x - 3, cam.y + 1, cam.z - 9); }
    if (studio.current) {
      const s = shotAt(journey.smooth);
      const on = s.shot.id === "studio" || s.shot.id === "crown" ? 1 : Math.max(0, (journey.smooth - 0.52) * 10);
      studio.current.intensity = 420 * Math.min(1, on);
      studio.current.color.copy(cur.key);
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <pointLight ref={key} intensity={40} distance={30} decay={1.6} />
      <pointLight ref={rim} intensity={30} distance={28} decay={1.6} />
      <spotLight ref={studio} position={[STUDIO_CENTER.x, 14, STUDIO_CENTER.z]} angle={0.55} penumbra={0.9} distance={40} decay={1.4} target-position={[STUDIO_CENTER.x, 0, STUDIO_CENTER.z]} />
    </>
  );
}

// ---------------------------------------------------------------- dust
const dustVert = /* glsl */ `
attribute float aSeed; uniform float uTime; uniform float uPixel;
varying float vTw; varying float vDepth;
void main(){
  vec3 p = position;
  p.y += mod(uTime * (0.08 + aSeed * 0.12) + aSeed * 10.0, 10.0) - 5.0;
  p.x += sin(uTime * 0.3 + aSeed * 40.0) * 0.4;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z;
  vTw = 0.55 + 0.45 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 60.0);
  gl_PointSize = uPixel * (22.0 + aSeed * 34.0) / max(vDepth, 0.5);
  gl_Position = projectionMatrix * mv;
}`;
const dustFrag = /* glsl */ `
${FOG_UNIFORMS}
uniform vec3 uColor; varying float vTw; varying float vDepth;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.0, d) * vTw;
  vec3 col = uColor;
  float fogF = smoothstep(uFogNear, uFogFar * 1.4, vDepth);
  gl_FragColor = vec4(col, a * (1.0 - fogF) * 0.85);
}`;

export function Dust({ count }: { count: number }) {
  const { gl } = useThree();
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = THREE.MathUtils.randFloatSpread(26);
      pos[i * 3 + 1] = THREE.MathUtils.randFloat(-0.5, 11);
      pos[i * 3 + 2] = THREE.MathUtils.randFloat(-72, 150);
      seed[i] = Math.random();
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color("#ffcf8a") }, uFogColor: { value: new THREE.Color() }, uFogNear: { value: 2 }, uFogFar: { value: 22 } }), []);
  useFrame((state, dt) => {
    uniforms.uTime.value += dt;
    uniforms.uPixel.value = gl.getPixelRatio();
    const fog = state.scene.fog as THREE.Fog;
    uniforms.uFogNear.value = fog.near; uniforms.uFogFar.value = fog.far;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <shaderMaterial vertexShader={dustVert} fragmentShader={dustFrag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

// ---------------------------------------------------------------- light shafts
const shaftVert = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vView; varying float vDepth;
void main(){
  vUv = uv; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0); vView = normalize(-mv.xyz); vDepth = -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const shaftFrag = /* glsl */ `
${NOISE}
uniform float uTime; uniform vec3 uColor; uniform float uStrength;
varying vec2 vUv; varying vec3 vN; varying vec3 vView; varying float vDepth;
void main(){
  float facing = pow(abs(dot(vN, vView)), 1.6);          // soft edges like a lit volume
  float fall = pow(vUv.y, 1.4);                            // brightest at the source (top)
  float n = noise(vec3(vUv.x * 9.0, vUv.y * 3.0 - uTime * 0.25, uTime * 0.1));
  float a = facing * fall * (0.55 + 0.45 * n) * uStrength * smoothstep(0.5, 3.0, vDepth);
  gl_FragColor = vec4(uColor, a);
}`;

export function LightShaft({ position, radius = 1.6, height = 9, color = "#ffd6a0", strength = 0.22, tilt = 0, from = 0, to = 1.01 }: { position: [number, number, number]; radius?: number; height?: number; color?: string; strength?: number; tilt?: number; from?: number; to?: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => ({ uTime: { value: Math.random() * 10 }, uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } }), [color, strength]);
  useFrame((_, dt) => {
    uniforms.uTime.value += dt;
    if (mesh.current) mesh.current.visible = journey.warmup || (journey.smooth >= from && journey.smooth <= to);
  });
  return (
    <mesh ref={mesh} position={position} rotation={[0, 0, tilt]}>
      <cylinderGeometry args={[radius * 0.25, radius, height, 40, 1, true]} />
      <shaderMaterial vertexShader={shaftVert} fragmentShader={shaftFrag} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ---------------------------------------------------------------- gallery corridor
/** A glossy runway with two gold guide lines, so the gallery reads as a place, not a void. */
export function GalleryFloor() {
  const group = useRef<THREE.Group>(null);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c0810", roughness: 0.28, metalness: 0.7 }), []);
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffc46b", toneMapped: false, transparent: true, opacity: 0.85 }), []);
  useFrame((state) => {
    if (group.current) group.current.visible = journey.warmup || (journey.smooth > 0.3 && journey.smooth < 0.66);
    line.opacity = 0.55 + Math.sin(state.clock.elapsedTime * 1.2) * 0.25;
  });
  return (
    <group ref={group}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]} material={floor}><planeGeometry args={[16, 48]} /></mesh>
      {[-2.2, 2.2].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, -20]} material={line}><planeGeometry args={[0.04, 48]} /></mesh>
      ))}
    </group>
  );
}

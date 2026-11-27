"use client";
/**
 * Shot 4: thousands of gold motes drifting around the studio gather into the brand's crown.
 * A two-state particle morph (scattered → crown) driven by the shot's progress, with a slow
 * turn the visitor can push by dragging. In-world plaques (not page buttons) lead to the shop.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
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
  vGlow = 0.45 + 0.55 * m;
  gl_PointSize = uPixel * (60.0 + aSeed * 70.0) * (0.7 + m * 0.5) / max(-mv.z, 0.5);
  gl_Position = projectionMatrix * mv;
}`;
const frag = /* glsl */ `
uniform vec3 uColor; varying float vGlow;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.05, d);
  gl_FragColor = vec4(uColor * (1.2 + vGlow * 1.4), a * vGlow);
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

/** The gold crown itself, revealed as the motes arrive: band, five peaks and pink jewels. */
function SolidCrown({ morph }: { morph: { value: number } }) {
  const group = useRef<THREE.Group>(null);
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0a85a", metalness: 1, roughness: 0.22, emissive: "#6a3410", emissiveIntensity: 0.7, transparent: true, opacity: 0 }), []);
  const jewel = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ff9fbd", transparent: true, opacity: 0, toneMapped: false }), []);
  const r = 2.3;
  const peaks = useMemo(() => Array.from({ length: 5 }, (_, k) => {
    const am = ((k + 0.5) / 5) * Math.PI * 2;
    return { x: Math.sin(am) * r * 0.96, z: Math.cos(am) * r * 0.96, a: am };
  }), []);
  useFrame(() => {
    const o = THREE.MathUtils.smoothstep(morph.value, 0.55, 0.95);
    gold.opacity = o; jewel.opacity = o;
    if (group.current) group.current.visible = journey.warmup || o > 0.01;
  });
  return (
    <group ref={group}>
      <mesh material={gold} position={[0, -0.55, 0]}><cylinderGeometry args={[r, r, 0.7, 96, 1, true]} /></mesh>
      <mesh material={gold} position={[0, -0.9, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.08, 12, 96]} /></mesh>
      <mesh material={gold} position={[0, -0.2, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.06, 12, 96]} /></mesh>
      {peaks.map((pk, i) => (
        <group key={i} position={[pk.x, 0.6, pk.z]} rotation={[0, pk.a, 0]}>
          <mesh material={gold}><coneGeometry args={[0.62, 1.7, 4, 1, true]} /></mesh>
          <mesh material={jewel} position={[0, 1.0, 0]}><sphereGeometry args={[0.17, 16, 12]} /></mesh>
        </group>
      ))}
      <pointLight color="#ffcf8a" intensity={18} distance={9} decay={1.6} position={[0, 0.5, 2.5]} />
    </group>
  );
}

// ---------------------------------------------------------------- in-world plaques
function plaqueTexture(title: string, sub: string) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 384;
  const g = c.getContext("2d")!;
  const grd = g.createLinearGradient(0, 0, 1024, 384);
  grd.addColorStop(0, "rgba(67,10,26,0.92)"); grd.addColorStop(1, "rgba(30,4,12,0.92)");
  g.fillStyle = grd; g.fillRect(0, 0, 1024, 384);
  g.strokeStyle = "#d9a35b"; g.lineWidth = 6; g.strokeRect(14, 14, 996, 356);
  g.strokeStyle = "rgba(217,163,91,0.45)"; g.lineWidth = 2; g.strokeRect(30, 30, 964, 324);
  g.fillStyle = "#f7ede1"; g.textAlign = "center";
  g.font = "600 104px 'Playfair Display', Georgia, serif"; g.fillText(title, 512, 200);
  g.fillStyle = "#f3c9d3"; g.font = "500 38px Montserrat, Arial, sans-serif"; g.fillText(sub.toUpperCase(), 512, 290);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function Plaque({ title, sub, href, position, rotationY, external }: { title: string; sub: string; href: string; position: [number, number, number]; rotationY: number; external?: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    let alive = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => { if (alive) setTex(plaqueTexture(title, sub)); });
    return () => { alive = false; };
  }, [title, sub]);
  useFrame((state, dt) => {
    const { shot, t } = shotAt(journey.smooth);
    const show = shot.id === "crown" ? THREE.MathUtils.smoothstep(t, 0.45, 0.8) : 0;
    if (mat.current) mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, show, 4, dt);
    if (mesh.current) {
      mesh.current.visible = journey.warmup || (mat.current?.opacity ?? 0) > 0.02;
      const s = 1 + (hover ? 0.08 : 0);
      mesh.current.scale.lerp(new THREE.Vector3(s, s, s), 0.15);
      mesh.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.06;
    }
  });
  const go = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if ((mat.current?.opacity ?? 0) < 0.5) return;
    if (external) window.open(href, "_blank", "noopener"); else window.location.href = href;
  };
  if (!tex) return null;
  return (
    <mesh ref={mesh} position={position} rotation={[0, rotationY, 0]} onClick={go}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}>
      <planeGeometry args={[2.4, 0.9]} />
      <meshBasicMaterial ref={mat} map={tex} transparent opacity={0} toneMapped={false} depthWrite={false} />
    </mesh>
  );
}

export function Plaques({ whatsappHref }: { whatsappHref: string }) {
  const c = CROWN_CENTER;
  const narrow = useThree((st) => st.size.width / st.size.height < 0.9);
  // On tall phone screens the three plaques stack in one centred column under the crown,
  // so none is clipped at the screen edge or hidden behind another.
  if (narrow) {
    const z = c.z + 6.5;
    const x = c.x - 0.5; // the final camera sits a little left of the crown's axis
    return (
      <>
        <Plaque title="Shop wigs" sub="Every price on the page" href="/shop?category=wigs" position={[x, c.y - 1.15, z]} rotationY={0} />
        <Plaque title="Book styling" sub="Installs · curls · straightening" href="/services" position={[x, c.y - 2.2, z]} rotationY={0} />
        <Plaque title="WhatsApp" sub="Talk to Doreen" href={whatsappHref} external position={[x, c.y - 3.25, z]} rotationY={0} />
      </>
    );
  }
  const side = 3.1;
  const lift = -1.35;
  return (
    <>
      <Plaque title="Shop wigs" sub="Every price on the page" href="/shop?category=wigs" position={[c.x - side, c.y + lift, c.z + 5.5]} rotationY={0.35} />
      <Plaque title="Book styling" sub="Installs · curls · straightening" href="/services" position={[c.x + side, c.y + lift, c.z + 5.5]} rotationY={-0.35} />
      <Plaque title="WhatsApp" sub="Talk to Doreen" href={whatsappHref} external position={[c.x, c.y - 2.3, c.z + 5]} rotationY={0} />
    </>
  );
}

"use client";
/**
 * Shot 1, the signature element: a curtain of thousands of hair strands hanging in the dark.
 * Instanced ribbons swayed by noise in the vertex shader; strands near the camera part to
 * let it through, like walking through a bead curtain of silk. Root-to-tip colour runs from
 * deep burgundy to honey, with a travelling sheen band standing in for anisotropic highlights.
 */
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE, FOG_UNIFORMS, applyFog } from "./shaders";
import { journey } from "../journey";

const vertex = /* glsl */ `
${NOISE}
attribute vec3 aRoot; attribute float aLength; attribute float aPhase; attribute float aWidth; attribute float aTint;
uniform float uTime; uniform vec3 uCam; uniform vec2 uPointer;
varying float vS; varying float vX; varying float vTint; varying float vPhase; varying float vDepth;
void main(){
  float s = 1.0 - uv.y;                       // 0 at the root, 1 at the tip
  vec3 p = aRoot;
  p.y -= s * aLength;
  p.x += position.x * aWidth * (1.0 - 0.7 * s); // ribbons taper toward the tip
  float sway = s * s;
  float n = noise(vec3(aRoot.xz * 0.35, uTime * 0.25 + aPhase));
  p.x += (sin(uTime * 0.6 + aPhase + s * 2.6) * 0.28 + (n - 0.5) * 0.9 + uPointer.x * 0.35) * sway;
  p.z += (cos(uTime * 0.45 + aPhase * 1.7 + s * 2.0) * 0.22) * sway;
  // part around the camera: strands within reach are pushed sideways, more toward the tips
  float dz = abs(p.z - uCam.z);
  float dx = p.x - uCam.x;
  float reach = smoothstep(3.2, 0.0, dz) * smoothstep(2.4, 0.0, abs(dx));
  p.x += sign(dx + 0.0001) * reach * (1.9 - abs(dx)) * (0.35 + 0.65 * sqrt(s));
  p.y += reach * 0.25 * s;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vDepth = -mv.z; vS = s; vX = uv.x; vTint = aTint; vPhase = aPhase;
  gl_Position = projectionMatrix * mv;
}`;

const fragment = /* glsl */ `
${FOG_UNIFORMS}
uniform float uTime; uniform vec3 uRoot; uniform vec3 uTip; uniform vec3 uSheen; uniform float uFade;
varying float vS; varying float vX; varying float vTint; varying float vPhase; varying float vDepth;
void main(){
  vec3 col = mix(uRoot, uTip, smoothstep(0.0, 1.0, vS * (0.6 + vTint * 0.6)));
  float band = exp(-pow((vS - fract(vPhase * 0.137 + uTime * 0.045)) * 7.0, 2.0));
  float edge = 1.0 - abs(vX - 0.5) * 2.0;
  col += uSheen * band * 0.9 * edge;
  float alpha = smoothstep(0.0, 0.35, edge) * (1.0 - smoothstep(0.82, 1.0, vS)) * uFade;
  ${applyFog("col")}
  gl_FragColor = vec4(col, alpha * (0.55 + 0.45 * (1.0 - smoothstep(0.0, 18.0, vDepth))));
}`;

export function HairVeil({ count }: { count: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const base = new THREE.PlaneGeometry(1, 1, 1, 22);
    base.translate(0, -0.5, 0);
    const g = new THREE.InstancedBufferGeometry();
    g.index = base.index;
    g.setAttribute("position", base.getAttribute("position"));
    g.setAttribute("uv", base.getAttribute("uv"));
    const root = new Float32Array(count * 3), len = new Float32Array(count), phase = new Float32Array(count), width = new Float32Array(count), tint = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const z = THREE.MathUtils.randFloat(-2.5, 10.5);
      root[i * 3] = THREE.MathUtils.randFloatSpread(15);
      root[i * 3 + 1] = THREE.MathUtils.randFloat(6.2, 7.6);
      root[i * 3 + 2] = z;
      len[i] = THREE.MathUtils.randFloat(4.6, 7.4);
      phase[i] = Math.random() * 100;
      width[i] = THREE.MathUtils.randFloat(0.012, 0.035);
      tint[i] = Math.random();
    }
    g.setAttribute("aRoot", new THREE.InstancedBufferAttribute(root, 3));
    g.setAttribute("aLength", new THREE.InstancedBufferAttribute(len, 1));
    g.setAttribute("aPhase", new THREE.InstancedBufferAttribute(phase, 1));
    g.setAttribute("aWidth", new THREE.InstancedBufferAttribute(width, 1));
    g.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 1));
    g.instanceCount = count;
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uPointer: { value: new THREE.Vector2() },
      uRoot: { value: new THREE.Color("#3a0614") }, uTip: { value: new THREE.Color("#c27a45") }, uSheen: { value: new THREE.Color("#ffd2a6") },
      uFade: { value: 1 }, uFogColor: { value: new THREE.Color("#12030a") }, uFogNear: { value: 2 }, uFogFar: { value: 22 },
    }),
    [],
  );

  useFrame((state, dt) => {
    const u = uniforms;
    u.uTime.value += dt;
    u.uCam.value.copy(state.camera.position);
    u.uPointer.value.lerp(journey.pointer, 0.05);
    // fade once the camera is well past the veil (keeps the gallery clean, saves fill-rate)
    u.uFade.value = THREE.MathUtils.clamp(Math.min((journey.smooth - 0.15) * 12, 1 - (journey.smooth - 0.4) * 7), 0, 1);
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) { u.uFogColor.value.copy(fog.color); u.uFogNear.value = fog.near; u.uFogFar.value = fog.far; }
    if (mat.current) mat.current.visible = journey.warmup || u.uFade.value > 0.01;
  });

  return (
    <mesh geometry={geometry} frustumCulled={false}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

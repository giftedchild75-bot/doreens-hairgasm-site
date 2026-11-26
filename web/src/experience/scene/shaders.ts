/** Shared GLSL: hashing noise and a manual fog (custom ShaderMaterials don't get three's fog chunk). */
export const NOISE = /* glsl */ `
float hash(vec3 p){ p = fract(p * 0.3183099 + .1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

export const FOG_UNIFORMS = /* glsl */ `
uniform vec3 uFogColor; uniform float uFogNear; uniform float uFogFar;
`;

export const applyFog = (colorVar: string) => /* glsl */ `
  float fogF = smoothstep(uFogNear, uFogFar, vDepth);
  ${colorVar} = mix(${colorVar}, uFogColor, fogF);
`;

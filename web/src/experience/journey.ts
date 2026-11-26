/**
 * The Crown Room: shot list, camera choreography and the shared journey state.
 *
 * One scroll value (0 → 1) drives everything. Lenis + GSAP ScrollTrigger write it;
 * the R3F scene reads it every frame (no React re-renders on scroll). Each shot owns a
 * slice of the journey, a camera path segment and a lighting palette; the scene blends
 * between palettes so lighting evolves like a graded film rather than switching.
 */
import * as THREE from "three";

export type ShotId = "arrival" | "veil" | "gallery" | "studio" | "crown";

export interface Shot {
  id: ShotId;
  start: number;
  end: number;
  eyebrow: string;
  title: string;
  line: string;
  fog: string; // fog / background colour
  key: string; // key light colour
  rim: string; // rim / accent light colour
  fogNear: number;
  fogFar: number;
}

export const SHOTS: Shot[] = [
  { id: "arrival", start: 0, end: 0.2, eyebrow: "Owerri · Since 2021", title: "Doreen's Hairgasm", line: "Scroll to travel toward the gate.", fog: "#2a0d1f", key: "#ffb48a", rim: "#7a5cff", fogNear: 20, fogFar: 150 },
  { id: "veil", start: 0.2, end: 0.36, eyebrow: "Through the gate", title: "The veil", line: "Every strand, hand-finished.", fog: "#12030a", key: "#ff9ab5", rim: "#d4a04f", fogNear: 2, fogFar: 22 },
  { id: "gallery", start: 0.36, end: 0.58, eyebrow: "The gallery", title: "Every unit, styled by hand", line: "Tap a portrait to see the piece.", fog: "#1a0714", key: "#ffc9d6", rim: "#8a5cff", fogNear: 3, fogFar: 26 },
  { id: "studio", start: 0.58, end: 0.8, eyebrow: "The studio", title: "Where the crown is made", line: "Drag to look around.", fog: "#1e0c0a", key: "#ffd59a", rim: "#ff6f91", fogNear: 4, fogFar: 34 },
  { id: "crown", start: 0.8, end: 1, eyebrow: "Your hair, your crown", title: "Choose your crown", line: "Shop wigs, or book a styling on WhatsApp.", fog: "#0d0306", key: "#ffe2a8", rim: "#ff8fb0", fogNear: 6, fogFar: 40 },
];

export function shotAt(p: number): { shot: Shot; t: number; index: number } {
  const index = Math.max(0, SHOTS.findIndex((s) => p >= s.start && p <= s.end));
  const shot = SHOTS[index];
  return { shot, index, t: THREE.MathUtils.clamp((p - shot.start) / (shot.end - shot.start), 0, 1) };
}

/** Mutable, frame-read state. Written by scroll/pointer handlers, read in useFrame. */
export const journey = {
  progress: 0, // raw scroll progress 0..1
  smooth: 0, // eased progress the camera actually follows
  pointer: new THREE.Vector2(), // -1..1
  drag: new THREE.Vector2(), // accumulated look offset from dragging (studio/crown)
  hovered: null as string | null,
  quality: 1 as 0 | 1 | 2, // 0 low (phones), 1 medium, 2 high
  warmup: true, // while true every object stays visible so all shaders compile behind the loader
};

// ---------------------------------------------------------------- camera choreography
// Positions and look targets as two curves sampled by the same eased progress. The world
// runs down -Z: arrival over dunes (z 150..24) → gate at z 22 → veil (z 10..0) → gallery (z -4..-36) → studio ring at z -52 → crown above it.
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export const STUDIO_CENTER = v(0, 0, -52);
export const GATE_CENTER = v(0, 0, 22); // the crown gateway the arrival flies through
export const CROWN_CENTER = v(0, 6.2, -52);

export const CAMERA_PATH = new THREE.CatmullRomCurve3(
  [
    v(0, 9, 150), v(-6, 6.5, 115), v(4, 4.5, 80), v(-2, 3.2, 50), v(0, 2.4, 30), // arrival: glide over the dunes to the gate
    v(0, 1.8, 19), v(0.3, 1.6, 9), v(-0.2, 1.7, 3), v(0, 1.8, -2), // veil: push through the strands
    v(1.6, 1.9, -9), v(-1.4, 1.7, -17), v(1.3, 1.8, -25), v(0, 2.0, -33), // gallery: weave past frames
    v(0, 2.4, -41), v(6.5, 2.2, -47), v(7.5, 2.4, -55), v(1, 2.8, -61), v(-6.8, 3.2, -55), // studio orbit
    v(-4, 6.0, -44), v(0, 6.3, -38.5), // crown: rise and face the crown
  ],
  false,
  "centripetal",
);

export const LOOK_PATH = new THREE.CatmullRomCurve3(
  [
    v(0, 12, 22), v(0, 11, 22), v(0, 9, 22), v(0, 6, 22), v(0, 3, 10),
    v(0, 1.8, 0), v(0, 1.6, -4), v(0, 1.8, -8), v(0, 1.8, -12),
    v(-1, 1.8, -15), v(1, 1.8, -22), v(-1, 1.8, -30), v(0, 1.8, -40),
    v(0, 1.4, -52), v(0, 1.4, -52), v(0, 1.4, -52), v(0, 1.6, -52), v(0, 2.2, -52),
    v(0, 5.6, -52), v(0, 6.0, -52),
  ],
  false,
  "centripetal",
);

/** Which control points of the camera curves each shot travels between (start, end index). */
const PATH_RANGE: Record<ShotId, [number, number]> = { arrival: [0, 5], veil: [5, 8], gallery: [8, 13], studio: [13, 17], crown: [17, 19] };

/**
 * Journey progress → curve parameter. Each shot owns its own stretch of the camera path, eased
 * so the camera settles into the shot's framing instead of moving at constant speed.
 */
export function easeJourney(p: number) {
  const { shot, t } = shotAt(p);
  const s = t * t * (3 - 2 * t);
  const local = THREE.MathUtils.lerp(t, s, 0.45);
  const [a, b] = PATH_RANGE[shot.id];
  return (a + local * (b - a)) / (CAMERA_PATH.points.length - 1);
}

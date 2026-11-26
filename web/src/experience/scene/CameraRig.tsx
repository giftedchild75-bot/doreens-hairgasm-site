"use client";
/**
 * Camera choreography. Follows the eased journey along the position and look-at curves, adds
 * hand-held breathing, pointer parallax and (in the studio and crown shots) a drag-to-look
 * offset that springs back. Focal length tightens shot by shot like a lens change.
 */
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CAMERA_PATH, LOOK_PATH, easeJourney, journey, shotAt } from "../journey";

const FOV = { arrival: 62, veil: 56, gallery: 50, studio: 46, crown: 42 } as const;

export function CameraRig() {
  const look = useMemo(() => new THREE.Vector3(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    journey.smooth = THREE.MathUtils.damp(journey.smooth, journey.progress, 3.2, Math.min(dt, 0.05));
    const p = THREE.MathUtils.clamp(easeJourney(journey.smooth), 0, 1);
    CAMERA_PATH.getPoint(p, pos);
    LOOK_PATH.getPoint(p, look);

    const t = state.clock.elapsedTime;
    pos.x += Math.sin(t * 0.5) * 0.05 + journey.pointer.x * 0.35;
    pos.y += Math.sin(t * 0.7) * 0.04 + journey.pointer.y * 0.18;

    // drag-to-look only where exploring makes sense; it eases back to the director's framing
    const { shot } = shotAt(journey.smooth);
    const explorable = shot.id === "studio" || shot.id === "crown";
    if (!explorable) journey.drag.multiplyScalar(0.9);
    journey.drag.multiplyScalar(Math.pow(0.35, dt));
    right.subVectors(look, pos).cross(up).normalize();
    look.addScaledVector(right, journey.drag.x * 0.01).addScaledVector(up, -journey.drag.y * 0.006);

    cam.position.copy(pos);
    cam.lookAt(look);
    // keep the desktop's horizontal field of view on tall screens (phones), capped at 82°
    const base = FOV[shot.id];
    const hHalf = Math.atan(Math.tan(THREE.MathUtils.degToRad(base) / 2) * (16 / 9));
    const want = cam.aspect < 16 / 9 ? Math.min(82, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(hHalf) / cam.aspect))) : base;
    const fov = THREE.MathUtils.damp(cam.fov, want, 1.5, dt);
    if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  });

  return null;
}

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Phase, View } from "./constants";

type V3 = [number, number, number];

const SHOTS: Record<Phase, { pos: V3; look: V3 }> = {
  order: { pos: [0.4, 1.95, 4.4], look: [-0.3, 1.55, 0] },
  pouring: { pos: [-0.65, 1.62, 1.55], look: [-1.3, 1.32, -0.3] },
  art: { pos: [-1.05, 1.95, 0.55], look: [-1.3, 1.18, -0.28] },
  writing: { pos: [-0.95, 1.38, 0.8], look: [-1.3, 1.16, -0.28] },
  sliding: { pos: [0, 1.6, 2.0], look: [-0.2, 1.15, 0.2] },
  served: { pos: [0, 1.66, 1.9], look: [0, 1.0, 0.35] },
};

const BOARD_SHOTS: Record<"wide" | "tall", { pos: V3; look: V3 }> = {
  wide: { pos: [4.35, 2.2, 0.84], look: [4.35, 2.2, -2.6] },
  tall: { pos: [4.35, 2.22, 2.64], look: [4.35, 2.22, -2.6] },
};

const CameraRig = ({ phase, view }: { phase: Phase; view: View }) => {
  const look = useRef(new THREE.Vector3(0, 1.7, 0));
  const pos = useRef(new THREE.Vector3());
  const tgtLook = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const onBoard = view === "board";
    const portrait = state.size.width < state.size.height;
    const shot = onBoard ? BOARD_SHOTS[portrait ? "tall" : "wide"] : SHOTS[phase];
    pos.current.set(...shot.pos);
    tgtLook.current.set(...shot.look);
    if (portrait && !onBoard) {
      const away = pos.current.clone().sub(tgtLook.current).multiplyScalar(0.75);
      pos.current.add(away);
      tgtLook.current.y -= phase === "served" ? 0.2 : 0.1;
    }
    const sway = onBoard ? 0.4 : 1;
    pos.current.x += state.pointer.x * 0.12 * sway;
    pos.current.y += state.pointer.y * 0.06 * sway;

    const lambda = onBoard ? 1.8 : phase === "order" ? 0.9 : 2.2;
    const cam = state.camera.position;
    cam.set(
      THREE.MathUtils.damp(cam.x, pos.current.x, lambda, dt),
      THREE.MathUtils.damp(cam.y, pos.current.y, lambda, dt),
      THREE.MathUtils.damp(cam.z, pos.current.z, lambda, dt),
    );
    look.current.set(
      THREE.MathUtils.damp(look.current.x, tgtLook.current.x, lambda * 1.2, dt),
      THREE.MathUtils.damp(look.current.y, tgtLook.current.y, lambda * 1.2, dt),
      THREE.MathUtils.damp(look.current.z, tgtLook.current.z, lambda * 1.2, dt),
    );
    state.camera.lookAt(look.current);
  });

  return null;
};

export default CameraRig;

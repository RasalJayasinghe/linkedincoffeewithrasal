import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD_LAYOUTS, BOARD_SPOT, Phase, View } from "./constants";

type V3 = [number, number, number];

const SHOTS: Record<Phase, { pos: V3; look: V3 }> = {
  order: { pos: [0.4, 1.95, 4.4], look: [-0.3, 1.55, 0] },
  pouring: { pos: [-0.65, 1.62, 1.55], look: [-1.3, 1.32, -0.3] },
  art: { pos: [-1.05, 1.95, 0.55], look: [-1.3, 1.18, -0.28] },
  writing: { pos: [-0.95, 1.38, 0.8], look: [-1.3, 1.16, -0.28] },
  sliding: { pos: [0, 1.6, 2.0], look: [-0.2, 1.15, 0.2] },
  served: { pos: [0, 1.66, 1.9], look: [0, 1.0, 0.35] },
};

const HEADER_PX = 72;
const FRAME_PAD = 0.2;
// Fog in CafeScene starts at 7, so stay well inside it even on very short screens.
const MAX_BOARD_DIST = 6.5;

// Frame the board inside the band left between the header and the board panel.
function boardShot(width: number, height: number, fov: number): { pos: V3; look: V3 } {
  const tall = width < height;
  const short = !tall && height < 500;
  const [bw, bh] = BOARD_LAYOUTS[tall ? "tall" : "wide"].size;
  const panelPx = short ? 110 : tall ? 210 : 170;
  const top = HEADER_PX / height;
  const band = Math.max(0.35, 1 - top - panelPx / height);
  const aspect = width / height;
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const fitH = Math.max((bh + FRAME_PAD) / band, (bw + FRAME_PAD) / (aspect * 0.92));
  const dist = Math.min(MAX_BOARD_DIST, fitH / (2 * tanHalf));
  const viewH = 2 * dist * tanHalf;
  const y = BOARD_SPOT.y + (top + band / 2 - 0.5) * viewH;
  return { pos: [BOARD_SPOT.x, y, BOARD_SPOT.z + dist], look: [BOARD_SPOT.x, y, BOARD_SPOT.z] };
}

const CameraRig = ({ phase, view }: { phase: Phase; view: View }) => {
  const look = useRef(new THREE.Vector3(0, 1.7, 0));
  const pos = useRef(new THREE.Vector3());
  const tgtLook = useRef(new THREE.Vector3());

  useFrame((state, dt) => {
    const onBoard = view === "board";
    const portrait = state.size.width < state.size.height;
    const fov = (state.camera as THREE.PerspectiveCamera).fov;
    const shot = onBoard ? boardShot(state.size.width, state.size.height, fov) : SHOTS[phase];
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

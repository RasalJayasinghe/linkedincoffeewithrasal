import * as THREE from "three";

export type Phase = "order" | "pouring" | "art" | "writing" | "sliding" | "served";

export const COUNTER_Y = 1.03;
export const MACHINE_SPOT = new THREE.Vector3(-1.3, COUNTER_Y, -0.28);
export const SERVE_SPOT = new THREE.Vector3(0, COUNTER_Y, 0.35);
export const SPOUT_Y = COUNTER_Y + 0.62;

export const PHASE_DURATIONS: Partial<Record<Phase, number>> = {
  pouring: 2600,
  art: 1700,
  writing: 1500,
  sliding: 1300,
};

export const CUP = {
  bottom: 0.15,
  top: 0.19,
  height: 0.26,
  wall: 0.014,
  minLevel: 0.03,
  fullLevel: 0.225,
};

export const innerRadiusAt = (h: number) =>
  CUP.bottom - CUP.wall + ((CUP.top - CUP.bottom) * h) / CUP.height;

export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export const INTRO_CAMERA: [number, number, number] = [0, 2.5, 10];

export type View = "cafe" | "board";
export const BOARD_SPOT = new THREE.Vector3(4.35, 2.45, -2.56);

export interface BoardLayout {
  tall: boolean;
  cols: number;
  rows: number;
  size: [number, number];
  px: [number, number];
}

export const BOARD_LAYOUTS: Record<"wide" | "tall", BoardLayout> = {
  wide: { tall: false, cols: 4, rows: 10, size: [2.8, 1.7], px: [2048, 1244] },
  tall: { tall: true, cols: 2, rows: 16, size: [1.15, 2.4], px: [1024, 2138] },
};

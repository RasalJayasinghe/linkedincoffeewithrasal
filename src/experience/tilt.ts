export const deviceTilt = { x: 0, y: 0, active: false };

type PermissionCtor = { requestPermission?: () => Promise<"granted" | "denied"> };

export const tiltNeedsPermission = () =>
  typeof DeviceOrientationEvent !== "undefined" &&
  typeof (DeviceOrientationEvent as unknown as PermissionCtor).requestPermission === "function";

const onOrientation = (e: DeviceOrientationEvent) => {
  if (e.gamma == null || e.beta == null) return;
  deviceTilt.active = true;
  deviceTilt.x = Math.max(-1, Math.min(1, e.gamma / 45));
  deviceTilt.y = Math.max(-1, Math.min(1, (e.beta - 45) / 45));
};

let listening = false;

export function startTilt() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("deviceorientation", onOrientation);
}

export async function requestTilt(): Promise<boolean> {
  if (tiltNeedsPermission()) {
    try {
      const res = await (DeviceOrientationEvent as unknown as Required<PermissionCtor>).requestPermission();
      if (res !== "granted") return false;
    } catch {
      return false;
    }
  }
  startTilt();
  return true;
}

export const isTouchDevice = () =>
  typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;

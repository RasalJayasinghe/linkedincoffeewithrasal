import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COUNTER_Y, CUP, SERVE_SPOT } from "./constants";
import { takeCaptureJob } from "./snapshot";

const CROP_FOV = 30;
const DIST = 1.12;
const RISE = 0.42;

// Renders the served cup from the front of its name sleeve and copies a square crop of the
// drawing buffer in the same frame, before the regular render overwrites it.
const CupCamera = () => {
  const cam = useMemo(() => new THREE.PerspectiveCamera(CROP_FOV, 1, 0.05, 30), []);

  useFrame(({ gl, scene, size }) => {
    const job = takeCaptureJob();
    if (!job) return;
    try {
      const yaw = scene.getObjectByName("served-cup")?.rotation.y ?? 0;
      const target = new THREE.Vector3(SERVE_SPOT.x, COUNTER_Y + CUP.height * 0.5, SERVE_SPOT.z);
      cam.position.set(target.x + Math.sin(yaw) * DIST, target.y + RISE, target.z + Math.cos(yaw) * DIST);
      cam.lookAt(target);
      const aspect = size.width / size.height;
      const half = THREE.MathUtils.degToRad(CROP_FOV / 2);
      cam.aspect = aspect;
      cam.fov = aspect >= 1 ? CROP_FOV : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(half) / aspect));
      cam.updateProjectionMatrix();
      gl.render(scene, cam);

      const src = gl.domElement;
      const side = Math.min(src.width, src.height);
      const out = document.createElement("canvas");
      out.width = out.height = side;
      out.getContext("2d")!.drawImage(src, (src.width - side) / 2, (src.height - side) / 2, side, side, 0, 0, side, side);
      job.resolve(out);
    } catch (e) {
      job.reject(e as Error);
    }
  });

  return null;
};

export default CupCamera;

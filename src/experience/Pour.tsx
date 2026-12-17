import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { COUNTER_Y, CUP, MACHINE_SPOT, PHASE_DURATIONS, Phase, SPOUT_Y } from "./constants";

const fragmentShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    float s = sin(vUv.y * 40.0 + uTime * 18.0 + sin(vUv.x * 12.0) * 2.0) * 0.5 + 0.5;
    vec3 col = mix(vec3(0.16, 0.07, 0.02), vec3(0.42, 0.22, 0.08), s * 0.6);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;

const Pour = ({ phase }: { phase: Phase }) => {
  const mesh = useRef<THREE.Mesh>(null);
  const start = useRef(0);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const bottom = COUNTER_Y + 0.012 + CUP.minLevel;
  const height = SPOUT_Y - bottom;

  useEffect(() => {
    start.current = performance.now();
  }, [phase]);

  useFrame((state, dt) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    if (!mesh.current) return;
    const t = (performance.now() - start.current) / (PHASE_DURATIONS.pouring ?? 1);
    const on = phase === "pouring" && t < 0.9;
    const s = THREE.MathUtils.damp(mesh.current.scale.x, on ? 1 : 0, 10, dt);
    mesh.current.scale.set(s, 1, s);
    mesh.current.visible = s > 0.02;
  });

  return (
    <mesh ref={mesh} position={[MACHINE_SPOT.x, bottom + height / 2, MACHINE_SPOT.z]} visible={false}>
      <cylinderGeometry args={[0.011, 0.014, height, 12, 1, true]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />
    </mesh>
  );
};

export default Pour;

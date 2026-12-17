import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float t = uTime * 0.6 + uSeed;
    float x = vUv.x - 0.5 + sin(vUv.y * 4.0 - t + uSeed) * 0.12 * vUv.y;
    float w1 = sin(vUv.y * 6.0 - t * 2.5 + uSeed) * 0.5 + 0.5;
    float w2 = sin(vUv.y * 11.0 - t * 3.7 + x * 8.0 + uSeed * 2.0) * 0.5 + 0.5;
    float n = w1 * 0.6 + w2 * 0.4;
    float column = smoothstep(0.16, 0.0, abs(x));
    float a = column * n * smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.35, vUv.y);
    gl_FragColor = vec4(vec3(1.0), a * uOpacity);
  }
`;

const Wisp = ({ seed, x, visible }: { seed: number; x: number; visible: boolean }) => {
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uSeed: { value: seed }, uOpacity: { value: 0 } }),
    [seed],
  );
  useFrame((state, dt) => {
    uniforms.uTime.value = state.clock.elapsedTime;
    uniforms.uOpacity.value = THREE.MathUtils.damp(uniforms.uOpacity.value, visible ? 0.35 : 0, 2, dt);
  });
  return (
    <mesh position={[x, 0.25, 0]}>
      <planeGeometry args={[0.24, 0.5]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
};

const Steam = ({ visible }: { visible: boolean }) => {
  const group = useRef<THREE.Group>(null);
  return (
    <Billboard lockX lockZ>
      <group ref={group}>
        <Wisp seed={1.3} x={-0.05} visible={visible} />
        <Wisp seed={4.7} x={0.04} visible={visible} />
        <Wisp seed={8.1} x={0} visible={visible} />
      </group>
    </Billboard>
  );
};

export default Steam;

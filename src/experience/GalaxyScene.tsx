import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, ThreeEvent, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import * as THREE from "three";
import type { Recipient } from "./recipients";

const hash = (s: string, salt = 0) => {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
};

const ARMS = 3;

export const galaxyPosition = (r: Recipient, index: number) => {
  const radius = 0.9 + Math.sqrt(index) * 0.42 + hash(r.id, 1) * 0.35;
  const arm = index % ARMS;
  const angle = (arm / ARMS) * Math.PI * 2 + radius * 0.85 + (hash(r.id, 2) - 0.5) * 0.5;
  const y = (hash(r.id, 3) - 0.5) * (0.9 / (1 + radius * 0.15));
  return new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
};

const PALETTE = ["#ffcf8a", "#ffb35c", "#ffe7c2", "#f6a96b", "#ffd9a8"].map((c) => new THREE.Color(c));
const HIGHLIGHT = new THREE.Color("#9fe8ff");
const FLY_MS = 1800;

interface GalaxyProps {
  recipients: Recipient[];
  highlightId?: string | null;
  query: string;
}

const Supporters = ({ recipients, highlightId, query }: GalaxyProps) => {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const spawn = useRef(new Map<string, number>());
  const known = useRef<Set<string> | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const ordered = useMemo(() => [...recipients].reverse(), [recipients]);
  const positions = useMemo(() => ordered.map((r, i) => galaxyPosition(r, i)), [ordered]);
  const q = query.trim().toLowerCase();
  const matches = useMemo(
    () => (q ? ordered.map((r, i) => (r.name.toLowerCase().includes(q) ? i : -1)).filter((i) => i >= 0) : []),
    [ordered, q],
  );
  const capacity = Math.max(64, Math.ceil((ordered.length + 1) / 64) * 64);

  useEffect(() => {
    if (!known.current) {
      known.current = new Set(ordered.map((r) => r.id));
      return;
    }
    ordered.forEach((r) => {
      if (!known.current!.has(r.id)) {
        known.current!.add(r.id);
        spawn.current.set(r.id, performance.now());
      }
    });
  }, [ordered]);

  useFrame((state) => {
    if (!mesh.current) return;
    const now = performance.now();
    const t = state.clock.elapsedTime;
    const matchSet = new Set(matches);
    ordered.forEach((r, i) => {
      const p = positions[i];
      const born = spawn.current.get(r.id);
      const k = born ? Math.min(1, (now - born) / FLY_MS) : 1;
      const e = 1 - Math.pow(1 - k, 3);
      dummy.position.set(p.x * e, p.y * e + Math.sin(k * Math.PI) * 1.2 + Math.sin(t + i) * 0.03, p.z * e);
      const special = r.id === highlightId || matchSet.has(i) || hovered === i;
      const s = (special ? 0.11 : 0.06) * (born ? 0.5 + e * 0.5 : 1) * (1 + Math.sin(t * 2 + i) * 0.08);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
      mesh.current!.setColorAt(i, special ? HIGHLIGHT : PALETTE[i % PALETTE.length]);
    });
    mesh.current.count = ordered.length;
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });

  const labelled = useMemo(() => {
    const set = new Set<number>(matches.slice(0, 12));
    const hi = ordered.findIndex((r) => r.id === highlightId);
    if (hi >= 0) set.add(hi);
    if (hovered !== null) set.add(hovered);
    return [...set];
  }, [matches, ordered, highlightId, hovered]);

  return (
    <group>
      <instancedMesh
        key={capacity}
        ref={mesh}
        args={[undefined, undefined, capacity]}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(e.instanceId ?? null);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHovered(null);
          document.body.style.cursor = "";
        }}
      >
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      {labelled.map((i) => (
        <Html key={ordered[i].id} position={positions[i]} center distanceFactor={9} zIndexRange={[20, 0]}>
          <div className="pointer-events-none -translate-y-5 whitespace-nowrap rounded-full border border-amber-200/30 bg-black/60 px-3 py-1 text-xs font-medium text-amber-50 backdrop-blur">
            ☕ {ordered[i].name}
          </div>
        </Html>
      ))}
    </group>
  );
};

const Core = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => ref.current && ref.current.scale.setScalar(0.32 + Math.sin(s.clock.elapsedTime * 1.5) * 0.02));
  return (
    <group>
      <mesh ref={ref}>
        <sphereGeometry args={[1, 32, 24]} />
        <meshBasicMaterial color={[2.2, 1.3, 0.6]} toneMapped={false} />
      </mesh>
      <Html position={[0, 0.55, 0]} center distanceFactor={9}>
        <div className="pointer-events-none whitespace-nowrap font-display text-sm text-amber-100/80">Rasal's café</div>
      </Html>
    </group>
  );
};

const Spin = ({ children }: { children: React.ReactNode }) => {
  const g = useRef<THREE.Group>(null);
  useFrame((_, dt) => g.current && (g.current.rotation.y += dt * 0.04));
  return <group ref={g}>{children}</group>;
};

const GalaxyScene = (props: GalaxyProps) => (
  <Canvas camera={{ position: [0, 5.5, 9], fov: 50 }} dpr={[1, 1.75]}>
    <color attach="background" args={["#07040a"]} />
    <Stars radius={60} depth={30} count={2500} factor={3} fade speed={0.6} />
    <Sparkles count={120} scale={[14, 2, 14]} size={2} speed={0.2} color="#ffcf8a" opacity={0.5} />
    <Spin>
      <Core />
      <Supporters {...props} />
    </Spin>
    <OrbitControls enablePan={false} minDistance={3} maxDistance={22} enableDamping />
    <EffectComposer>
      <Bloom mipmapBlur intensity={1.2} luminanceThreshold={0.6} />
    </EffectComposer>
  </Canvas>
);

export default GalaxyScene;

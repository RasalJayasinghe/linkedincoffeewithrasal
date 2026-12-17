import { useMemo } from "react";
import * as THREE from "three";
import { COUNTER_Y, MACHINE_SPOT, SPOUT_Y } from "./constants";
import { makeMenuTexture, makeWoodTexture } from "./textures";

const chrome = { color: "#e8e6e3", metalness: 0.65, roughness: 0.28 };
const brass = { color: "#b08440", metalness: 0.9, roughness: 0.35 };

const Pendant = ({ x }: { x: number }) => (
  <group position={[x, 2.75, 0.05]}>
    <mesh position={[0, 0.75, 0]}>
      <cylinderGeometry args={[0.006, 0.006, 1.5, 6]} />
      <meshStandardMaterial color="#111" />
    </mesh>
    <mesh>
      <cylinderGeometry args={[0.06, 0.26, 0.26, 32, 1, true]} />
      <meshStandardMaterial {...brass} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, -0.1, 0]}>
      <sphereGeometry args={[0.07, 24, 16]} />
      <meshStandardMaterial color="#ffd7a0" emissive="#ffb35c" emissiveIntensity={6} toneMapped={false} />
    </mesh>
    <pointLight position={[0, -0.2, 0]} color="#ffb36b" intensity={3.2} distance={6} decay={2} />
  </group>
);

const Stool = ({ x }: { x: number }) => (
  <group position={[x, 0, 1.25]}>
    <mesh position={[0, 0.78, 0]} castShadow>
      <cylinderGeometry args={[0.22, 0.2, 0.07, 32]} />
      <meshStandardMaterial color="#3a2418" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.39, 0]}>
      <cylinderGeometry args={[0.03, 0.03, 0.78, 12]} />
      <meshStandardMaterial {...brass} />
    </mesh>
    <mesh position={[0, 0.02, 0]}>
      <cylinderGeometry args={[0.2, 0.22, 0.04, 32]} />
      <meshStandardMaterial {...brass} />
    </mesh>
  </group>
);

const Jar = ({ position, color, h = 0.3 }: { position: [number, number, number]; color: string; h?: number }) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.09, 0.09, h, 24]} />
      <meshPhysicalMaterial color="#ffffff" transmission={0.6} roughness={0.1} thickness={0.02} transparent opacity={0.5} />
    </mesh>
    <mesh position={[0, h * 0.35, 0]}>
      <cylinderGeometry args={[0.08, 0.08, h * 0.7, 24]} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
    <mesh position={[0, h + 0.02, 0]}>
      <cylinderGeometry args={[0.095, 0.095, 0.04, 24]} />
      <meshStandardMaterial {...brass} />
    </mesh>
  </group>
);

const Shelf = ({ x, y }: { x: number; y: number }) => (
  <group position={[x, y, -2.42]}>
    <mesh castShadow receiveShadow>
      <boxGeometry args={[2.2, 0.05, 0.3]} />
      <meshStandardMaterial color="#6b4329" roughness={0.7} />
    </mesh>
    {[-0.8, -0.4, 0, 0.4, 0.8].map((dx, i) => (
      <Jar key={dx} position={[dx, 0.025, 0]} color={["#3b1f10", "#6b4226", "#2a160b", "#8a5a33", "#4a2a16"][i]} h={0.22 + (i % 3) * 0.06} />
    ))}
  </group>
);

const EspressoMachine = () => {
  const { x, z } = MACHINE_SPOT;
  return (
    <group>
      <mesh position={[x, COUNTER_Y + 0.42, z - 0.4]} castShadow receiveShadow>
        <boxGeometry args={[0.95, 0.84, 0.42]} />
        <meshStandardMaterial {...chrome} />
      </mesh>
      <mesh position={[x, COUNTER_Y + 0.5, z - 0.185]}>
        <boxGeometry args={[0.8, 0.3, 0.01]} />
        <meshStandardMaterial color="#8c1f1a" roughness={0.35} metalness={0.3} />
      </mesh>
      <mesh position={[x - 0.28, COUNTER_Y + 0.72, z - 0.18]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 32]} />
        <meshStandardMaterial color="#fff4dc" emissive="#ffcf8a" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[x, SPOUT_Y + 0.17, z - 0.2]} castShadow>
        <boxGeometry args={[0.22, 0.1, 0.42]} />
        <meshStandardMaterial {...chrome} />
      </mesh>
      <mesh position={[x, SPOUT_Y + 0.07, z]} castShadow>
        <cylinderGeometry args={[0.075, 0.06, 0.12, 32]} />
        <meshStandardMaterial {...chrome} />
      </mesh>
      <mesh position={[x, SPOUT_Y + 0.04, z + 0.17]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.022, 0.24, 12]} />
        <meshStandardMaterial color="#141414" roughness={0.5} />
      </mesh>
      <mesh position={[x + 0.4, COUNTER_Y + 0.4, z - 0.05]} rotation={[0.35, 0, -0.15]}>
        <cylinderGeometry args={[0.01, 0.01, 0.45, 8]} />
        <meshStandardMaterial {...chrome} />
      </mesh>
      <mesh position={[x, COUNTER_Y + 0.004, z]} receiveShadow>
        <boxGeometry args={[0.6, 0.008, 0.42]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.8} roughness={0.4} />
      </mesh>
    </group>
  );
};

const Room = ({ fontsReady }: { fontsReady: boolean }) => {
  const counterTop = useMemo(() => makeWoodTexture("#8a5a36", "#4b2c18", [5, 1]), []);
  const counterBody = useMemo(() => makeWoodTexture("#3d2416", "#1e110a", [8, 1]), []);
  const floor = useMemo(() => {
    const t = makeWoodTexture("#2e1c12", "#140b06", [3, 18]);
    t.rotation = Math.PI / 2;
    return t;
  }, []);
  const menu = useMemo(() => (fontsReady ? makeMenuTexture() : null), [fontsReady]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 16]} />
        <meshStandardMaterial map={floor} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.2, -2.6]} receiveShadow>
        <planeGeometry args={[14, 4.4]} />
        <meshStandardMaterial color="#4a2f22" roughness={0.95} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 7, 2.2, 3]} rotation={[0, -s * (Math.PI / 2), 0]} receiveShadow>
          <planeGeometry args={[12, 4.4]} />
          <meshStandardMaterial color="#3a241a" roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, 4.4, 3]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 12]} />
        <meshStandardMaterial color="#1c120d" />
      </mesh>

      <mesh position={[0, (COUNTER_Y - 0.06) / 2, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[8, COUNTER_Y - 0.06, 1.2]} />
        <meshStandardMaterial map={counterBody} roughness={0.75} />
      </mesh>
      <mesh position={[0, COUNTER_Y - 0.03, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[8.3, 0.06, 1.45]} />
        <meshStandardMaterial map={counterTop} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.12, 0.68]}>
        <boxGeometry args={[8, 0.03, 0.03]} />
        <meshStandardMaterial {...brass} />
      </mesh>

      <EspressoMachine />
      {[-3, -1.15, 1.15, 3].map((x) => (
        <Pendant key={x} x={x} />
      ))}
      {[-2.6, -1.3, 1.3, 2.6].map((x) => (
        <Stool key={x} x={x} />
      ))}
      <Shelf x={-3.6} y={2.0} />
      <Shelf x={-3.6} y={2.7} />
      <Shelf x={3.6} y={2.0} />
      <Shelf x={3.6} y={2.7} />

      {menu && (
        <group position={[0, 2.75, -2.57]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[2.7, 1.75, 0.04]} />
            <meshStandardMaterial color="#5a3a22" />
          </mesh>
          <mesh position={[0, 0, 0.012]}>
            <planeGeometry args={[2.6, 1.625]} />
            <meshStandardMaterial map={menu} emissiveMap={menu} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.9} />
          </mesh>
        </group>
      )}

      <mesh position={[-5.2, 2.3, -2.58]}>
        <planeGeometry args={[1.4, 2]} />
        <meshStandardMaterial color="#2b3a55" emissive="#ffb070" emissiveIntensity={0.25} />
      </mesh>
    </group>
  );
};

export default Room;

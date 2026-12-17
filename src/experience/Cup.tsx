import { useEffect, useMemo, useReducer, useRef } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  CUP,
  MACHINE_SPOT,
  PHASE_DURATIONS,
  Phase,
  SERVE_SPOT,
  clamp01,
  easeInOut,
  innerRadiusAt,
} from "./constants";
import { makeLatteTexture, makeNameTexture } from "./textures";
import { deviceTilt } from "./tilt";
import { playSip } from "./audio";
import Steam from "./Steam";

interface CupProps {
  phase: Phase;
  name: string;
  cheersKey: number;
}

const MACHINE_YAW = 0.37;
const SAUCER_H = 0.012;

const cupGeometry = () =>
  new THREE.LatheGeometry(
    [
      [0, 0],
      [CUP.bottom - 0.012, 0],
      [CUP.bottom, 0.012],
      [CUP.top, CUP.height],
      [CUP.top - CUP.wall / 2, CUP.height + 0.005],
      [CUP.top - CUP.wall, CUP.height],
      [CUP.bottom - CUP.wall, CUP.wall + 0.006],
      [0, CUP.wall + 0.006],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    72,
  );

const saucerGeometry = () =>
  new THREE.LatheGeometry(
    [
      [0, 0],
      [0.2, 0],
      [0.29, 0.012],
      [0.31, 0.026],
      [0.3, 0.03],
      [0.21, 0.014],
      [0, SAUCER_H],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    72,
  );

const radiusAt = (y: number) => CUP.bottom + ((CUP.top - CUP.bottom) * y) / CUP.height + 0.0015;

const Cup = ({ phase, name, cheersKey }: CupProps) => {
  const root = useRef<THREE.Group>(null);
  const mug = useRef<THREE.Group>(null);
  const liquid = useRef<THREE.Group>(null);
  const phaseStart = useRef(performance.now());
  const level = useRef(CUP.minLevel);
  const levelTarget = useRef(CUP.fullLevel);
  const spin = useRef(0);
  const spinVel = useRef(0);
  const slosh = useRef(new THREE.Vector2());
  const sloshVel = useRef(new THREE.Vector2());
  const sipT = useRef(1);
  const jiggleT = useRef(1);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const steamOn = useRef(false);

  const geometries = useMemo(() => ({ cup: cupGeometry(), saucer: saucerGeometry() }), []);
  const nameTex = useMemo(() => makeNameTexture(name || " "), [name]);
  const latteTex = useMemo(() => makeLatteTexture((name || " ").charAt(0).toUpperCase()), [name]);

  useEffect(() => () => nameTex.texture.dispose(), [nameTex]);
  useEffect(() => () => latteTex.texture.dispose(), [latteTex]);

  useEffect(() => {
    phaseStart.current = performance.now();
    if (phase === "order") {
      level.current = CUP.minLevel;
      levelTarget.current = CUP.fullLevel;
      spin.current = 0;
    }
  }, [phase]);

  useEffect(() => {
    if (cheersKey > 0) jiggleT.current = 0;
  }, [cheersKey]);

  const bandY0 = 0.07;
  const bandY1 = 0.205;

  useFrame((state, dt) => {
    if (!root.current || !mug.current || !liquid.current) return;
    const dur = PHASE_DURATIONS[phase] ?? 1;
    const t = clamp01((performance.now() - phaseStart.current) / dur);
    const interactive = phase === "served";

    if (phase === "sliding") {
      const e = easeInOut(t);
      root.current.position.lerpVectors(MACHINE_SPOT, SERVE_SPOT, e);
      root.current.rotation.y = MACHINE_YAW * (1 - e);
    } else if (interactive) {
      root.current.position.copy(SERVE_SPOT);
      if (!drag.current) {
        spinVel.current *= Math.pow(0.04, dt);
        spin.current += spinVel.current * dt;
      }
      root.current.rotation.y = spin.current;
    } else {
      root.current.position.copy(MACHINE_SPOT);
      root.current.rotation.y = MACHINE_YAW;
    }

    if (phase === "order") level.current = CUP.minLevel;
    else if (phase === "pouring") level.current = CUP.minLevel + (CUP.fullLevel - CUP.minLevel) * (1 - Math.pow(1 - t, 2));
    else level.current = THREE.MathUtils.damp(level.current, levelTarget.current, 3, dt);

    const lv = level.current;
    liquid.current.position.y = lv;
    const r = innerRadiusAt(lv);
    liquid.current.scale.set(r, r, r);
    liquid.current.visible = lv > CUP.minLevel + 0.002;

    latteTex.draw(phase === "art" ? t : phase === "order" || phase === "pouring" ? 0 : 1);
    nameTex.draw(phase === "writing" ? t : phase === "sliding" || phase === "served" ? 1 : 0);

    const slideAccel = phase === "sliding" ? Math.sin(t * Math.PI * 2) * 0.6 : 0;
    const target = new THREE.Vector2(
      deviceTilt.active ? deviceTilt.x * 0.3 : 0,
      (deviceTilt.active ? deviceTilt.y * 0.2 : 0) + slideAccel * 0.3,
    );
    target.x += THREE.MathUtils.clamp(spinVel.current * 0.03, -0.3, 0.3);
    sloshVel.current.add(target.clone().sub(slosh.current).multiplyScalar(dt * 40));
    sloshVel.current.multiplyScalar(Math.pow(0.15, dt));
    slosh.current.add(sloshVel.current.clone().multiplyScalar(dt));
    liquid.current.rotation.set(-Math.PI / 2 + slosh.current.y * 0.25, 0, slosh.current.x * 0.25);

    sipT.current = Math.min(1, sipT.current + dt / 0.9);
    jiggleT.current = Math.min(1, jiggleT.current + dt / 1.2);
    const sip = Math.sin(sipT.current * Math.PI);
    const jig = Math.sin(jiggleT.current * Math.PI * 6) * (1 - jiggleT.current);
    const tiltX = deviceTilt.active && interactive ? deviceTilt.y * 0.12 : 0;
    const tiltZ = deviceTilt.active && interactive ? -deviceTilt.x * 0.12 : 0;
    mug.current.rotation.set(sip * 0.45 + tiltX, 0, jig * 0.12 + tiltZ);
    mug.current.position.y = SAUCER_H + sip * 0.12 + Math.abs(jig) * 0.02;
    mug.current.position.z = sip * 0.06;

    steamOn.current = lv > 0.08 && phase !== "order" && phase !== "pouring";
  });

  const sip = () => {
    if (sipT.current < 1) return;
    sipT.current = 0;
    playSip();
    levelTarget.current = Math.max(0.05, levelTarget.current - 0.04);
    if (levelTarget.current <= 0.05) {
      setTimeout(() => {
        levelTarget.current = CUP.fullLevel;
      }, 1600);
    }
  };

  const onDown = (e: ThreeEvent<PointerEvent>) => {
    if (phase !== "served") return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, moved: false };
    spinVel.current = 0;
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    drag.current.x = e.clientX;
    if (Math.abs(dx) > 1) drag.current.moved = true;
    spin.current += dx * 0.012;
    spinVel.current = dx * 0.6;
  };
  const onUp = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
    if (!drag.current.moved) sip();
    drag.current = null;
  };

  return (
    <group
      ref={root}
      name="served-cup"
      position={MACHINE_SPOT}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerOver={() => phase === "served" && (document.body.style.cursor = "grab")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      <mesh geometry={geometries.saucer} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f4efe8" roughness={0.25} clearcoat={1} clearcoatRoughness={0.1} side={THREE.DoubleSide} />
      </mesh>
      <group ref={mug} position={[0, SAUCER_H, 0]}>
        <mesh geometry={geometries.cup} castShadow receiveShadow>
          <meshPhysicalMaterial color="#f7f3ee" roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.17, 0.135, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
          <torusGeometry args={[0.07, 0.017, 16, 32, Math.PI]} />
          <meshPhysicalMaterial color="#f7f3ee" roughness={0.22} clearcoat={1} clearcoatRoughness={0.08} />
        </mesh>
        <mesh position={[0, (bandY0 + bandY1) / 2, 0]}>
          <cylinderGeometry args={[radiusAt(bandY1), radiusAt(bandY0), bandY1 - bandY0, 48, 1, true, -1.15, 2.3]} />
          <meshStandardMaterial
            map={nameTex.texture}
            transparent
            roughness={0.5}
            polygonOffset
            polygonOffsetFactor={-2}
            depthWrite={false}
          />
        </mesh>
        <group ref={liquid} rotation={[-Math.PI / 2, 0, 0]}>
          <mesh>
            <circleGeometry args={[1, 64]} />
            <meshPhysicalMaterial map={latteTex.texture} roughness={0.35} clearcoat={0.4} />
          </mesh>
        </group>
        <group position={[0, CUP.height + 0.02, 0]}>
          <SteamSwitch on={steamOn} />
        </group>
      </group>
    </group>
  );
};

const SteamSwitch = ({ on }: { on: React.MutableRefObject<boolean> }) => {
  const visible = useRef(false);
  const [, force] = useStateTick();
  useFrame(() => {
    if (visible.current !== on.current) {
      visible.current = on.current;
      force();
    }
  });
  return <Steam visible={visible.current} />;
};

const useStateTick = () => useReducer((x: number) => x + 1, 0);

export default Cup;

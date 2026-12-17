import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  PerformanceMonitor,
} from "@react-three/drei";
import { CuboidCollider, CylinderCollider, Physics } from "@react-three/rapier";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { BoardLayout, COUNTER_Y, CUP, Phase, SERVE_SPOT, View } from "./constants";
import type { Recipient } from "./recipients";
import Board from "./Board";
import { ensureFonts } from "./textures";
import Room from "./Room";
import Cup from "./Cup";
import Pour from "./Pour";
import Beans from "./Beans";
import CameraRig from "./CameraRig";
import CupCamera from "./CupCamera";
import { INTRO_CAMERA } from "./constants";

interface CafeSceneProps {
  phase: Phase;
  name: string;
  cheersKey: number;
  burstKey: number;
  view: View;
  recipients: Recipient[];
  boardLayout: BoardLayout;
  boardPage: number;
  boardPageCount: number;
  meId: string | null;
  query: string;
}

const isSmallScreen = () =>
  typeof window !== "undefined" &&
  Math.min(window.innerWidth, window.innerHeight) < 600;

const CafeScene = ({
  phase,
  name,
  cheersKey,
  burstKey,
  view,
  recipients,
  boardLayout,
  boardPage,
  boardPageCount,
  meId,
  query,
}: CafeSceneProps) => {
  const [fontsReady, setFontsReady] = useState(false);
  const [small] = useState(isSmallScreen);
  const [low, setLow] = useState(false);

  useEffect(() => {
    ensureFonts().then(() => setFontsReady(true));
  }, []);

  return (
    <Canvas
      shadows
      dpr={low ? 1 : [1, small ? 1.5 : 1.75]}
      camera={{ position: INTRO_CAMERA, fov: 40, near: 0.05, far: 60 }}
      gl={{ antialias: true }}
    >
      <PerformanceMonitor onDecline={() => setLow(true)} flipflops={1} />
      <color attach="background" args={["#120a06"]} />
      <fog attach="fog" args={["#120a06", 7, 20]} />

      <ambientLight intensity={0.12} />
      <hemisphereLight args={["#ffd9b0", "#20140c", 0.35]} />
      <spotLight
        position={[0.6, 3.8, 2.6]}
        angle={0.55}
        penumbra={0.7}
        intensity={28}
        color="#ffe2bf"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      <Suspense fallback={null}>
        <Environment resolution={128}>
          <Lightformer
            form="rect"
            intensity={2.2}
            color="#ffd6a0"
            position={[0, 3, 3]}
            scale={[6, 1.5, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.2}
            color="#ffb070"
            position={[-4, 2, 0]}
            rotation-y={Math.PI / 2}
            scale={[4, 2, 1]}
          />
          <Lightformer
            form="ring"
            intensity={1.5}
            color="#fff2dc"
            position={[3, 3, -1]}
            scale={1.5}
          />
        </Environment>

        <Physics gravity={[0, -9.81, 0]}>
          <Room fontsReady={fontsReady} />
          <CuboidCollider
            args={[4.15, 0.03, 0.72]}
            position={[0, COUNTER_Y - 0.03, 0.05]}
          />
          <CuboidCollider args={[7, 0.05, 8]} position={[0, -0.05, 3]} />
          <CylinderCollider
            args={[CUP.height / 2, CUP.top]}
            position={[SERVE_SPOT.x, COUNTER_Y + CUP.height / 2, SERVE_SPOT.z]}
          />
          <Beans burstKey={burstKey} count={small ? 28 : 48} />
        </Physics>

        <Cup phase={phase} name={name} cheersKey={cheersKey} />
        <Pour phase={phase} />
        <Board
          layout={boardLayout}
          recipients={recipients}
          page={boardPage}
          pageCount={boardPageCount}
          meId={meId}
          query={query}
          active={view === "board"}
          fontsReady={fontsReady}
        />
      </Suspense>

      <CameraRig phase={phase} view={view} />
      <CupCamera />

      {!low && (
        <EffectComposer multisampling={small ? 0 : 4}>
          <Bloom
            mipmapBlur
            intensity={0.8}
            luminanceThreshold={0.9}
            luminanceSmoothing={0.2}
          />
          <Vignette offset={0.25} darkness={0.75} />
        </EffectComposer>
      )}
    </Canvas>
  );
};

export default CafeScene;

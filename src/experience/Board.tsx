import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BOARD_SPOT, BoardLayout, clamp01 } from "./constants";
import { createBoardTexture } from "./boardTexture";
import type { Recipient } from "./recipients";

interface BoardProps {
  layout: BoardLayout;
  recipients: Recipient[];
  page: number;
  pageCount: number;
  meId: string | null;
  query: string;
  active: boolean;
  fontsReady: boolean;
}

const WRITE_MS = 900;
const STAGGER_MS = 45;
const HEADER_MS = 1100;
const ARRIVAL_DELAY_MS = 500;

const Board = ({ layout, recipients, page, pageCount, meId, query, active, fontsReady }: BoardProps) => {
  const board = useMemo(() => createBoardTexture(layout), [layout]);
  const perPage = layout.cols * layout.rows;
  const ordered = useMemo(
    () => [...recipients].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    [recipients],
  );
  const slice = useMemo(
    () => ordered.slice(page * perPage, (page + 1) * perPage),
    [ordered, page, perPage],
  );

  const born = useRef(new Map<string, number>());
  const shownAt = useRef<number | null>(null);
  const dirty = useRef(true);
  const settled = useRef(false);

  useEffect(() => {
    const now = performance.now();
    const fresh = born.current.size === 0;
    for (const r of ordered) if (!born.current.has(r.id)) born.current.set(r.id, fresh ? 0 : now + ARRIVAL_DELAY_MS);
    dirty.current = true;
  }, [ordered]);

  useEffect(() => {
    if (active) {
      shownAt.current = performance.now() + ARRIVAL_DELAY_MS;
      settled.current = false;
    }
  }, [active, page]);

  useEffect(() => {
    dirty.current = true;
  }, [meId, query, fontsReady, pageCount, board]);

  useEffect(() => () => board.texture.dispose(), [board]);

  useFrame(() => {
    if (!fontsReady) return;
    const now = performance.now();
    const start = shownAt.current;
    let animating = false;
    const progressOf = (t: number, dur: number) => {
      const p = clamp01((now - t) / dur);
      if (p < 1) animating = true;
      return p;
    };
    const entries = slice.map((r, i) => {
      const pageT = start === null ? -Infinity : start + HEADER_MS * 0.6 + i * STAGGER_MS;
      const t = Math.max(pageT, born.current.get(r.id) ?? 0);
      return { id: r.id, name: r.name, progress: start === null ? 0 : progressOf(t, WRITE_MS) };
    });
    const headerProgress = start === null ? 0 : progressOf(start, HEADER_MS);
    if (!animating && !dirty.current && settled.current) return;
    settled.current = !animating;
    dirty.current = false;
    board.render({ entries, total: ordered.length, page, pageCount, meId, query, headerProgress });
  });

  const [w, h] = layout.size;
  return (
    <group position={BOARD_SPOT}>
      <mesh position={[0, 0, -0.01]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.16, h + 0.16, 0.05]} />
        <meshStandardMaterial color="#3b2415" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.017]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          map={board.texture}
          emissiveMap={board.texture}
          emissive="#ffffff"
          emissiveIntensity={0.42}
          roughness={0.95}
        />
      </mesh>
      <mesh position={[0, -h / 2 - 0.07, 0.06]} castShadow>
        <boxGeometry args={[w * 0.9, 0.035, 0.09]} />
        <meshStandardMaterial color="#4a2d1a" roughness={0.7} />
      </mesh>
      <mesh position={[0.7, -h / 2 - 0.04, 0.07]} rotation={[0, 0, Math.PI / 2 - 0.15]}>
        <cylinderGeometry args={[0.011, 0.011, 0.12, 10]} />
        <meshStandardMaterial color="#f4efe4" roughness={1} />
      </mesh>
      <mesh position={[-0.9, -h / 2 - 0.04, 0.07]} rotation={[0, 0, Math.PI / 2 + 0.1]}>
        <cylinderGeometry args={[0.011, 0.011, 0.08, 10]} />
        <meshStandardMaterial color="#ffd98a" roughness={1} />
      </mesh>
    </group>
  );
};

export default Board;

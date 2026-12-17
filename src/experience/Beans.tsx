import { useEffect, useMemo, useRef } from "react";
import { BallCollider, InstancedRigidBodies, RapierRigidBody, InstancedRigidBodyProps } from "@react-three/rapier";
import * as THREE from "three";
import { SERVE_SPOT } from "./constants";

const BeanBurst = ({ count }: { count: number }) => {
  const bodies = useRef<RapierRigidBody[]>(null);
  const geometry = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 14, 10);
    g.scale(0.017, 0.012, 0.024);
    return g;
  }, []);

  const instances = useMemo<InstancedRigidBodyProps[]>(
    () =>
      Array.from({ length: count }, (_, i) => ({
        key: `bean-${i}`,
        position: [
          SERVE_SPOT.x + (Math.random() - 0.5) * 0.15,
          SERVE_SPOT.y + 0.4 + Math.random() * 0.1,
          SERVE_SPOT.z + (Math.random() - 0.5) * 0.15,
        ],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
      })),
    [count],
  );

  useEffect(() => {
    bodies.current?.forEach((body) => {
      const a = Math.random() * Math.PI * 2;
      const speed = 0.8 + Math.random() * 1.6;
      body.setLinvel({ x: Math.cos(a) * speed, y: 2.2 + Math.random() * 1.8, z: Math.sin(a) * speed * 0.7 + 0.3 }, true);
      body.setAngvel({ x: Math.random() * 20 - 10, y: Math.random() * 20 - 10, z: Math.random() * 20 - 10 }, true);
    });
  }, []);

  return (
    <InstancedRigidBodies
      ref={bodies}
      instances={instances}
      colliders={false}
      colliderNodes={[<BallCollider key="bean" args={[0.014]} />]}
      restitution={0.45}
      friction={0.8}
    >
      <instancedMesh args={[geometry, undefined, count]} castShadow>
        <meshStandardMaterial color="#3b1f10" roughness={0.35} metalness={0.05} />
      </instancedMesh>
    </InstancedRigidBodies>
  );
};

const Beans = ({ burstKey, count }: { burstKey: number; count: number }) =>
  burstKey > 0 ? <BeanBurst key={burstKey} count={count} /> : null;

export default Beans;

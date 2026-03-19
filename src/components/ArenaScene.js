import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── Holographic ring on the ground ─── */
function ArenaRing({ radius, y, speed, opacity }) {
  const ref = useRef();
  useFrame((_, delta) => {
    ref.current.rotation.y += delta * speed;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={y}>
      <ringGeometry args={[radius - 0.05, radius + 0.05, 128]} />
      <meshBasicMaterial
        color="#5dcaa5"
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ─── Floating particles ─── */
function Particles({ count = 200 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 1] = Math.random() * 8 - 1;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    return pos;
  }, [count]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const arr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += Math.sin(time + i) * 0.002;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#9fe1cb"
        size={0.04}
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

/* ─── Scan line that sweeps across arena ─── */
function ScanLine() {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    ref.current.position.z = Math.sin(t * 0.5) * 4;
    ref.current.material.opacity = 0.08 + Math.sin(t * 2) * 0.04;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={-0.48}>
      <planeGeometry args={[12, 0.05]} />
      <meshBasicMaterial color="#5dcaa5" transparent opacity={0.1} />
    </mesh>
  );
}

/* ─── Vertical holographic beam for robot position ─── */
function HoloBeam({ x }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    ref.current.material.opacity = 0.04 + Math.sin(t * 1.5 + x) * 0.02;
  });
  return (
    <mesh ref={ref} position={[x, 2, 0]}>
      <cylinderGeometry args={[0.3, 0.6, 5, 32, 1, true]} />
      <meshBasicMaterial
        color="#1d9e75"
        transparent
        opacity={0.05}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ─── Small orbiting energy nodes ─── */
function EnergyNode({ radius, speed, yOffset, size }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * speed;
    ref.current.position.x = Math.cos(t) * radius;
    ref.current.position.z = Math.sin(t) * radius;
    ref.current.position.y = yOffset + Math.sin(t * 2) * 0.3;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 8, 8]} />
      <meshBasicMaterial color="#9fe1cb" transparent opacity={0.7} />
    </mesh>
  );
}

/* ─── Main exported scene ─── */
export default function ArenaScene() {
  return (
    <Canvas
      camera={{ position: [0, 3.5, 7], fov: 50 }}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
      }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#080c18']} />
      <fog attach="fog" args={['#080c18', 8, 20]} />

      {/* Arena rings */}
      <ArenaRing radius={3} y={-0.5} speed={0.15} opacity={0.35} />
      <ArenaRing radius={3.8} y={-0.5} speed={-0.1} opacity={0.2} />
      <ArenaRing radius={4.6} y={-0.5} speed={0.05} opacity={0.1} />
      <ArenaRing radius={2.2} y={-0.5} speed={-0.2} opacity={0.15} />

      {/* Ground glow */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.5}>
        <circleGeometry args={[5, 64]} />
        <meshBasicMaterial color="#1d9e75" transparent opacity={0.03} />
      </mesh>

      {/* Robot position beams */}
      <HoloBeam x={-2} />
      <HoloBeam x={2} />

      {/* Scan line */}
      <ScanLine />

      {/* Particles */}
      <Particles count={300} />

      {/* Orbiting energy nodes */}
      <EnergyNode radius={3.3} speed={0.4} yOffset={0.5} size={0.06} />
      <EnergyNode radius={2.8} speed={-0.6} yOffset={1.2} size={0.04} />
      <EnergyNode radius={4} speed={0.3} yOffset={0.2} size={0.05} />
      <EnergyNode radius={3.5} speed={-0.5} yOffset={1.8} size={0.03} />

      {/* Subtle ambient light */}
      <ambientLight intensity={0.3} />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#5dcaa5" />
    </Canvas>
  );
}

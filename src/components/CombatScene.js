import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ProceduralRobot from './ProceduralRobot';

/* ─── Arena floor ring ─── */
function ArenaFloor() {
  const ref = useRef();
  useFrame((_, delta) => { ref.current.rotation.y += delta * 0.1; });
  return (
    <group ref={ref}>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <ringGeometry args={[2.5, 2.55, 64]} />
        <meshBasicMaterial color="#5dcaa5" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <ringGeometry args={[3.2, 3.23, 64]} />
        <meshBasicMaterial color="#1d9e75" transparent opacity={0.15} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05}>
        <circleGeometry args={[3.5, 64]} />
        <meshBasicMaterial color="#1d9e75" transparent opacity={0.03} />
      </mesh>
    </group>
  );
}

/* ─── Spark particles during combat ─── */
function CombatSparks({ active }) {
  const ref = useRef();
  const count = 60;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 3;
      pos[i * 3 + 1] = Math.random() * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!active || !ref.current) return;
    const arr = ref.current.geometry.attributes.position.array;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      arr[i * 3] += Math.sin(t * 10 + i) * 0.02;
      arr[i * 3 + 1] += Math.cos(t * 8 + i * 0.5) * 0.015;
      if (Math.abs(arr[i * 3]) > 3) arr[i * 3] = (Math.random() - 0.5) * 0.5;
      if (arr[i * 3 + 1] > 3) arr[i * 3 + 1] = 0;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#f59e0b" size={0.06} transparent opacity={0.8} sizeAttenuation />
    </points>
  );
}

/* ─── Main exported combat scene ─── */
export default function CombatScene({ fighting = false, result = null }) {
  const leftState = fighting ? 'attack' : result === 'left' ? 'victory' : result === 'right' ? 'defeat' : 'idle';
  const rightState = fighting ? 'attack' : result === 'right' ? 'victory' : result === 'left' ? 'defeat' : 'idle';

  return (
    <Canvas
      camera={{ position: [0, 1.8, 5.5], fov: 45 }}
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '12px',
      }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#0e1525']} />
      <fog attach="fog" args={['#0e1525', 8, 16]} />

      <ambientLight intensity={0.6} />
      <pointLight position={[-3, 4, 2]} intensity={1.0} color="#5dcaa5" />
      <pointLight position={[3, 4, 2]} intensity={1.0} color="#e8593c" />
      <pointLight position={[0, 3, 4]} intensity={0.5} color="#ffffff" />
      <pointLight position={[0, 0, 3]} intensity={0.3} color="#9fe1cb" />

      <ArenaFloor />

      {/* Left robot (teal - you) */}
      <ProceduralRobot
        color="#5dcaa5"
        side={1}
        animState={leftState}
        position={[-1.5, 0, 0]}
      />

      {/* Right robot (coral - opponent) */}
      <ProceduralRobot
        color="#e8593c"
        side={-1}
        animState={rightState}
        position={[1.5, 0, 0]}
      />

      <CombatSparks active={fighting} />
    </Canvas>
  );
}

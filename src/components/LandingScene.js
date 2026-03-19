import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import ProceduralRobot from './ProceduralRobot';

function Particles({ count = 150 }) {
  const ref = useRef();
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = Math.random() * 10 - 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
    }
    return pos;
  }, [count]);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const arr = ref.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) arr[i * 3 + 1] += Math.sin(t * 0.5 + i) * 0.001;
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#9fe1cb" size={0.04} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

function ArenaRing({ radius, y, speed, opacity }) {
  const ref = useRef();
  useFrame((_, delta) => { ref.current.rotation.y += delta * speed; });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={y}>
      <ringGeometry args={[radius - 0.04, radius + 0.04, 96]} />
      <meshBasicMaterial color="#5dcaa5" transparent opacity={opacity} side={THREE.DoubleSide} />
    </mesh>
  );
}

export default function LandingScene() {
  return (
    <Canvas
      camera={{ position: [1.5, 3.2, 4.2], fov: 35 }}
      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={['#080c18']} />
      <fog attach="fog" args={['#080c18', 10, 22]} />
      <ambientLight intensity={0.5} />
      <pointLight position={[0, 5, 4]} intensity={1.0} color="#ffffff" />
      <pointLight position={[-3, 2, 5]} intensity={0.4} color="#9fe1cb" />
      <pointLight position={[3, 2, 5]} intensity={0.4} color="#5dcaa5" />

      <ArenaRing radius={3} y={-0.5} speed={0.12} opacity={0.2} />
      <ArenaRing radius={3.8} y={-0.5} speed={-0.08} opacity={0.12} />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.5}>
        <circleGeometry args={[4.5, 64]} />
        <meshBasicMaterial color="#1d9e75" transparent opacity={0.02} />
      </mesh>

      <Particles count={200} />

      <ProceduralRobot
        color="#5dcaa5"
        side={1}
        animState="idle"
        position={[0, 0.6, 0]}
      />
    </Canvas>
  );
}

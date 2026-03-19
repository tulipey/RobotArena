import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/*
 * Tesla Optimus-inspired robot: sleek, white/gray, humanoid proportions
 * color: accent color for eyes/joints
 * side: -1 (left) or 1 (right)
 * animState: 'idle' | 'attack' | 'hit' | 'victory' | 'defeat'
 */
export default function ProceduralRobot({ color = '#5dcaa5', side = 1, animState = 'idle', position = [0, 0, 0] }) {
  const groupRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const headRef = useRef();

  const mats = useMemo(() => ({
    shell: new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 0.4, roughness: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.25 }),
    joint: new THREE.MeshStandardMaterial({ color: '#555558', metalness: 0.7, roughness: 0.2 }),
    accent: new THREE.MeshBasicMaterial({ color }),
    visor: new THREE.MeshStandardMaterial({ color: '#1a1a1e', metalness: 0.8, roughness: 0.1 }),
  }), [color]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;

    if (animState === 'idle') {
      g.position.y = position[1] + Math.sin(t * 1.5 + side) * 0.04;
      g.rotation.y = side * 0.3 + Math.sin(t * 0.5) * 0.04;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -0.6 + Math.sin(t * 1.2) * 0.04;
        leftArmRef.current.rotation.z = 0.3;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = -0.6 + Math.sin(t * 1.2 + 1) * 0.04;
        rightArmRef.current.rotation.z = -0.3;
      }
    } else if (animState === 'attack') {
      g.position.y = position[1];
      g.position.x = position[0] + Math.sin(t * 8) * side * 0.25;
      if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(t * 10) * 0.7;
      if (headRef.current) headRef.current.rotation.z = Math.sin(t * 6) * 0.08;
    } else if (animState === 'hit') {
      g.position.x = position[0] + Math.sin(t * 15) * 0.08;
      g.rotation.z = Math.sin(t * 12) * 0.04;
    } else if (animState === 'victory') {
      g.position.y = position[1] + Math.abs(Math.sin(t * 3)) * 0.25;
      if (leftArmRef.current) leftArmRef.current.rotation.z = -Math.abs(Math.sin(t * 3)) * 0.6;
      if (rightArmRef.current) rightArmRef.current.rotation.z = Math.abs(Math.sin(t * 3)) * 0.6;
    } else if (animState === 'defeat') {
      g.rotation.x = Math.min(t * 0.5, 0.5);
      g.position.y = position[1] - Math.min(t * 0.2, 0.3);
    }
  });

  return (
    <group ref={groupRef} position={position}>
      {/* ─── Head: smooth rounded box with visor ─── */}
      <group ref={headRef} position={[0, 0.72, 0]}>
        <mesh material={mats.shell}>
          <boxGeometry args={[0.3, 0.32, 0.28]} />
        </mesh>
        {/* Visor */}
        <mesh material={mats.visor} position={[0, 0.02, 0.141]}>
          <boxGeometry args={[0.26, 0.1, 0.01]} />
        </mesh>
        {/* Eyes inside visor */}
        <mesh material={mats.accent} position={[-0.06, 0.02, 0.15]}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
        <mesh material={mats.accent} position={[0.06, 0.02, 0.15]}>
          <sphereGeometry args={[0.02, 8, 8]} />
        </mesh>
      </group>

      {/* ─── Neck ─── */}
      <mesh material={mats.joint} position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.08, 12]} />
      </mesh>

      {/* ─── Torso: slim, two-part ─── */}
      <mesh material={mats.shell} position={[0, 0.25, 0]}>
        <boxGeometry args={[0.5, 0.55, 0.25]} />
      </mesh>
      {/* Chest line accent */}
      <mesh material={mats.accent} position={[0, 0.35, 0.131]}>
        <boxGeometry args={[0.35, 0.02, 0.01]} />
      </mesh>

      {/* Lower torso */}
      <mesh material={mats.dark} position={[0, -0.08, 0]}>
        <boxGeometry args={[0.4, 0.15, 0.22]} />
      </mesh>

      {/* ─── Shoulders ─── */}
      <mesh material={mats.joint} position={[-0.32, 0.45, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
      </mesh>
      <mesh material={mats.joint} position={[0.32, 0.45, 0]}>
        <sphereGeometry args={[0.07, 12, 12]} />
      </mesh>

      {/* ─── Left arm ─── */}
      <group ref={leftArmRef} position={[-0.32, 0.3, 0]}>
        <mesh material={mats.shell} position={[0, -0.15, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.1]} />
        </mesh>
        <mesh material={mats.joint} position={[0, -0.32, 0]}>
          <sphereGeometry args={[0.05, 10, 10]} />
        </mesh>
        <mesh material={mats.shell} position={[0, -0.48, 0]}>
          <boxGeometry args={[0.09, 0.28, 0.09]} />
        </mesh>
        {/* Hand */}
        <mesh material={mats.dark} position={[0, -0.65, 0]}>
          <boxGeometry args={[0.1, 0.08, 0.1]} />
        </mesh>
      </group>

      {/* ─── Right arm ─── */}
      <group ref={rightArmRef} position={[0.32, 0.3, 0]}>
        <mesh material={mats.shell} position={[0, -0.15, 0]}>
          <boxGeometry args={[0.1, 0.3, 0.1]} />
        </mesh>
        <mesh material={mats.joint} position={[0, -0.32, 0]}>
          <sphereGeometry args={[0.05, 10, 10]} />
        </mesh>
        <mesh material={mats.shell} position={[0, -0.48, 0]}>
          <boxGeometry args={[0.09, 0.28, 0.09]} />
        </mesh>
        <mesh material={mats.dark} position={[0, -0.65, 0]}>
          <boxGeometry args={[0.1, 0.08, 0.1]} />
        </mesh>
      </group>

      {/* ─── Hips ─── */}
      <mesh material={mats.joint} position={[0, -0.2, 0]}>
        <boxGeometry args={[0.35, 0.08, 0.2]} />
      </mesh>

      {/* ─── Left leg ─── */}
      <mesh material={mats.shell} position={[-0.12, -0.45, 0]}>
        <boxGeometry args={[0.12, 0.4, 0.12]} />
      </mesh>
      <mesh material={mats.joint} position={[-0.12, -0.67, 0]}>
        <sphereGeometry args={[0.05, 10, 10]} />
      </mesh>
      <mesh material={mats.shell} position={[-0.12, -0.88, 0]}>
        <boxGeometry args={[0.11, 0.35, 0.11]} />
      </mesh>
      <mesh material={mats.dark} position={[-0.12, -1.08, 0.03]}>
        <boxGeometry args={[0.14, 0.06, 0.2]} />
      </mesh>

      {/* ─── Right leg ─── */}
      <mesh material={mats.shell} position={[0.12, -0.45, 0]}>
        <boxGeometry args={[0.12, 0.4, 0.12]} />
      </mesh>
      <mesh material={mats.joint} position={[0.12, -0.67, 0]}>
        <sphereGeometry args={[0.05, 10, 10]} />
      </mesh>
      <mesh material={mats.shell} position={[0.12, -0.88, 0]}>
        <boxGeometry args={[0.11, 0.35, 0.11]} />
      </mesh>
      <mesh material={mats.dark} position={[0.12, -1.08, 0.03]}>
        <boxGeometry args={[0.14, 0.06, 0.2]} />
      </mesh>
    </group>
  );
}

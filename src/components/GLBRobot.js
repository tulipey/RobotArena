import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

/*
 * GLBRobot — Loads the shared robot.glb model
 * 
 * Props:
 * - color: accent color for tinting (optional)
 * - side: -1 or 1 for facing direction
 * - animState: 'idle' | 'attack' | 'hit' | 'victory' | 'defeat'
 * - position: [x, y, z]
 * - scale: number
 * - faceTexture: THREE.Texture (optional, for DiceBear face plate)
 * - mousePos: ref for cursor tracking (optional)
 */
export default function GLBRobot({
  color = null,
  side = 1,
  animState = 'idle',
  position = [0, 0, 0],
  scale = 1,
  faceTexture = null,
  mousePos = null,
}) {
  const groupRef = useRef();
  const faceRef = useRef();
  const gltf = useLoader(GLTFLoader, '/models/robot.glb');

  // Clone scene so each instance is independent
  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    // Apply accent color tint if provided
    if (color) {
      clone.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material = child.material.clone();
          // Tint emissive slightly with accent color
          child.material.emissive = new THREE.Color(color);
          child.material.emissiveIntensity = 0.08;
        }
      });
    }
    return clone;
  }, [gltf.scene, color]);

  // Face plate follows cursor
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = groupRef.current;
    if (!g) return;

    if (animState === 'idle') {
      g.position.y = position[1] + Math.sin(t * 1.2 + side) * 0.04;
      g.rotation.y = (side < 0 ? Math.PI : 0) + Math.sin(t * 0.4) * 0.05;
    } else if (animState === 'attack') {
      g.position.y = position[1] + Math.sin(t * 6) * 0.03;
      g.position.x = position[0] + Math.sin(t * 8) * side * 0.2;
      g.rotation.y = (side < 0 ? Math.PI : 0) + Math.sin(t * 4) * 0.1;
    } else if (animState === 'hit') {
      g.position.x = position[0] + Math.sin(t * 15) * 0.08;
      g.rotation.z = Math.sin(t * 12) * 0.04;
    } else if (animState === 'victory') {
      g.position.y = position[1] + Math.abs(Math.sin(t * 3)) * 0.3;
      g.rotation.y = (side < 0 ? Math.PI : 0) + t * 0.5;
    } else if (animState === 'defeat') {
      g.rotation.x = Math.min(t * 0.3, 0.6);
      g.position.y = position[1] - Math.min(t * 0.15, 0.4);
    }

    // Face plate cursor tracking
    if (faceRef.current && mousePos?.current) {
      const targetY = mousePos.current.x * 0.3;
      const targetX = mousePos.current.y * 0.15;
      faceRef.current.rotation.y += (targetY - faceRef.current.rotation.y) * 0.08;
      faceRef.current.rotation.x += (targetX - faceRef.current.rotation.x) * 0.08;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <primitive object={clonedScene} />
      
      {/* Face plate with DiceBear texture - positioned at head level, like a mask/visor */}
      {faceTexture && (
        <group ref={faceRef} position={[0, 1.65, 0.28]}>
          {/* Dark backing plate - slightly larger than face */}
          <mesh position={[0, 0, -0.02]}>
            <boxGeometry args={[0.6, 0.6, 0.06]} />
            <meshStandardMaterial color="#0a0a0e" metalness={0.8} roughness={0.1} />
          </mesh>
          {/* DiceBear face - large, covering the full visor */}
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[0.55, 0.55]} />
            <meshBasicMaterial map={faceTexture} transparent />
          </mesh>
        </group>
      )}
    </group>
  );
}

/*
 * Helper hook to preload the model
 */
export function usePreloadRobot() {
  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load('/models/robot.glb', () => {});
  }, []);
}

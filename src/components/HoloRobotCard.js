import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── Holo ring ─── */
function HoloRing({ radius, speed, y, color, opacity }) {
  const ref = useRef();
  useFrame((_, delta) => { ref.current.rotation.y += delta * speed; });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={y}>
      <torusGeometry args={[radius, 0.012, 8, 64]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  );
}

/* ─── Orbit particle ─── */
function OrbitParticle({ radius, speed, yOffset, size }) {
  const ref = useRef();
  useFrame((state) => {
    const t = state.clock.elapsedTime * speed;
    ref.current.position.x = Math.cos(t) * radius;
    ref.current.position.z = Math.sin(t) * radius;
    ref.current.position.y = yOffset + Math.sin(t * 2) * 0.12;
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[size, 6, 6]} />
      <meshBasicMaterial color="#9fe1cb" transparent opacity={0.8} />
    </mesh>
  );
}

/* ─── Base platform ─── */
function BasePlatform() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.material.opacity = 0.06 + Math.sin(state.clock.elapsedTime * 1.5) * 0.02;
  });
  return (
    <mesh ref={ref} rotation-x={-Math.PI / 2} position-y={-1.15}>
      <circleGeometry args={[1.5, 32]} />
      <meshBasicMaterial color="#1d9e75" transparent opacity={0.06} />
    </mesh>
  );
}

/* ─── Robot head with DiceBear face that tracks cursor ─── */
function RobotHead({ imageUrl, mousePos }) {
  const headRef = useRef();
  const texture = useLoader(THREE.TextureLoader, imageUrl);

  useFrame(() => {
    if (!headRef.current || !mousePos?.current) return;
    const targetY = mousePos.current.x * 0.4;
    const targetX = mousePos.current.y * 0.2;
    headRef.current.rotation.y += (targetY - headRef.current.rotation.y) * 0.08;
    headRef.current.rotation.x += (targetX - headRef.current.rotation.x) * 0.08;
  });

  return (
    <group ref={headRef} position={[0, 0.72, 0]}>
      {/* Head shell */}
      <mesh>
        <boxGeometry args={[0.3, 0.32, 0.28]} />
        <meshStandardMaterial color="#e8e8e8" metalness={0.4} roughness={0.35} />
      </mesh>
      {/* Visor */}
      <mesh position={[0, 0.02, 0.141]}>
        <boxGeometry args={[0.26, 0.1, 0.01]} />
        <meshStandardMaterial color="#1a1a1e" metalness={0.8} roughness={0.1} />
      </mesh>
      {/* DiceBear face plate - large, like a mask */}
      {/* DiceBear face plate - large mask that covers the whole head front */}
      <mesh position={[0, 0.02, 0.14]}>
        <boxGeometry args={[0.52, 0.52, 0.05]} />
        <meshStandardMaterial color="#0a0a0e" metalness={0.8} roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.02, 0.18]}>
        <planeGeometry args={[0.48, 0.48]} />
        <meshBasicMaterial map={texture} transparent />
      </mesh>
    </group>
  );
}

/* ─── Optimus-style robot body ─── */
function RobotBody() {
  const groupRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  const mats = useMemo(() => ({
    shell: new THREE.MeshStandardMaterial({ color: '#e8e8e8', metalness: 0.4, roughness: 0.35 }),
    dark: new THREE.MeshStandardMaterial({ color: '#2a2a2e', metalness: 0.6, roughness: 0.25 }),
    joint: new THREE.MeshStandardMaterial({ color: '#555558', metalness: 0.7, roughness: 0.2 }),
    accent: new THREE.MeshStandardMaterial({ color: '#5dcaa5', metalness: 0.5, roughness: 0.4 }),
  }), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (groupRef.current) groupRef.current.position.y = Math.sin(t * 0.8) * 0.03;
    if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(t) * 0.06;
    if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(t + 0.5) * 0.06;
  });

  return (
    <group ref={groupRef}>
      {/* Neck */}
      <mesh material={mats.joint} position={[0, 0.54, 0]}>
        <cylinderGeometry args={[0.06, 0.08, 0.08, 12]} />
      </mesh>
      {/* Torso */}
      <mesh material={mats.shell} position={[0, 0.25, 0]}>
        <boxGeometry args={[0.5, 0.55, 0.25]} />
      </mesh>
      <mesh material={mats.accent} position={[0, 0.35, 0.131]}>
        <boxGeometry args={[0.35, 0.02, 0.01]} />
      </mesh>
      {/* Lower torso */}
      <mesh material={mats.dark} position={[0, -0.08, 0]}>
        <boxGeometry args={[0.4, 0.15, 0.22]} />
      </mesh>
      {/* Shoulders */}
      <mesh material={mats.joint} position={[-0.32, 0.45, 0]}><sphereGeometry args={[0.07, 12, 12]} /></mesh>
      <mesh material={mats.joint} position={[0.32, 0.45, 0]}><sphereGeometry args={[0.07, 12, 12]} /></mesh>

      {/* Left arm */}
      <group ref={leftArmRef} position={[-0.32, 0.3, 0]}>
        <mesh material={mats.shell} position={[0, -0.15, 0]}><boxGeometry args={[0.1, 0.3, 0.1]} /></mesh>
        <mesh material={mats.joint} position={[0, -0.32, 0]}><sphereGeometry args={[0.05, 10, 10]} /></mesh>
        <mesh material={mats.shell} position={[0, -0.48, 0]}><boxGeometry args={[0.09, 0.28, 0.09]} /></mesh>
        <mesh material={mats.dark} position={[0, -0.65, 0]}><boxGeometry args={[0.1, 0.08, 0.1]} /></mesh>
      </group>

      {/* Right arm */}
      <group ref={rightArmRef} position={[0.32, 0.3, 0]}>
        <mesh material={mats.shell} position={[0, -0.15, 0]}><boxGeometry args={[0.1, 0.3, 0.1]} /></mesh>
        <mesh material={mats.joint} position={[0, -0.32, 0]}><sphereGeometry args={[0.05, 10, 10]} /></mesh>
        <mesh material={mats.shell} position={[0, -0.48, 0]}><boxGeometry args={[0.09, 0.28, 0.09]} /></mesh>
        <mesh material={mats.dark} position={[0, -0.65, 0]}><boxGeometry args={[0.1, 0.08, 0.1]} /></mesh>
      </group>

      {/* Hips */}
      <mesh material={mats.joint} position={[0, -0.2, 0]}><boxGeometry args={[0.35, 0.08, 0.2]} /></mesh>

      {/* Left leg */}
      <mesh material={mats.shell} position={[-0.12, -0.45, 0]}><boxGeometry args={[0.12, 0.4, 0.12]} /></mesh>
      <mesh material={mats.joint} position={[-0.12, -0.67, 0]}><sphereGeometry args={[0.05, 10, 10]} /></mesh>
      <mesh material={mats.shell} position={[-0.12, -0.88, 0]}><boxGeometry args={[0.11, 0.35, 0.11]} /></mesh>
      <mesh material={mats.dark} position={[-0.12, -1.08, 0.03]}><boxGeometry args={[0.14, 0.06, 0.2]} /></mesh>

      {/* Right leg */}
      <mesh material={mats.shell} position={[0.12, -0.45, 0]}><boxGeometry args={[0.12, 0.4, 0.12]} /></mesh>
      <mesh material={mats.joint} position={[0.12, -0.67, 0]}><sphereGeometry args={[0.05, 10, 10]} /></mesh>
      <mesh material={mats.shell} position={[0.12, -0.88, 0]}><boxGeometry args={[0.11, 0.35, 0.11]} /></mesh>
      <mesh material={mats.dark} position={[0.12, -1.08, 0.03]}><boxGeometry args={[0.14, 0.06, 0.2]} /></mesh>
    </group>
  );
}

/* ─── Full scene ─── */
function RobotScene({ imageUrl, mousePos }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[2, 3, 4]} intensity={1.0} color="#ffffff" />
      <pointLight position={[-2, 2, 3]} intensity={0.5} color="#9fe1cb" />
      <pointLight position={[0, -1, 3]} intensity={0.3} color="#5dcaa5" />

      <HoloRing radius={1.5} speed={0.4} y={-0.3} color="#5dcaa5" opacity={0.15} />
      <HoloRing radius={1.2} speed={-0.6} y={0.1} color="#1d9e75" opacity={0.1} />
      <HoloRing radius={1.8} speed={0.25} y={-0.6} color="#9fe1cb" opacity={0.06} />

      <OrbitParticle radius={1.6} speed={0.7} yOffset={0.4} size={0.025} />
      <OrbitParticle radius={1.3} speed={-0.9} yOffset={-0.3} size={0.02} />
      <OrbitParticle radius={1.9} speed={0.4} yOffset={0.7} size={0.018} />

      <BasePlatform />
      <RobotBody />
      <RobotHead imageUrl={imageUrl} mousePos={mousePos} />
    </>
  );
}

/* ─── Main export ─── */
export default function HoloRobotCard({ robotName, size = 200 }) {
  const imageUrl = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(robotName)}&size=256`;
  const mousePos = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      mousePos.current.x = (e.clientX - cx) / (rect.width / 2);
      mousePos.current.y = (e.clientY - cy) / (rect.height / 2);
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const canvasHeight = Math.max(size + 320, 560);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: size + 200,
        height: canvasHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#04060e',
        borderRadius: '16px',
        border: '1px solid rgba(93, 202, 165, 0.1)',
      }}
    >
      <Canvas
        camera={{ position: [0, 0.1, 3.8], fov: 38 }}
        style={{ width: '100%', height: '100%', borderRadius: '16px' }}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={['#04060e']} />
        <React.Suspense fallback={null}>
          <RobotScene imageUrl={imageUrl} mousePos={mousePos} />
        </React.Suspense>
      </Canvas>
    </div>
  );
}

'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

function BrainNetwork() {
  const group = useRef<THREE.Group>(null);
  const nodes = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 155; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const lobe = Math.cos(u) >= 0 ? 1 : -1;
      const x = Math.cos(u) * Math.sin(v) * 1.05 + lobe * 0.27;
      const y = Math.cos(v) * 1.05;
      const z = Math.sin(u) * Math.sin(v) * 0.78;
      out.push([x, y, z]);
    }
    return out;
  }, []);
  const lines = useMemo(() => {
    const a: number[] = [];
    nodes.forEach((p, i) => nodes.slice(i + 1).forEach(q => {
      if (Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]) < 0.48) a.push(...p, ...q);
    }));
    return new Float32Array(a);
  }, [nodes]);
  useFrame((state, delta) => {
    if (group.current) {
      group.current.rotation.y += delta * 0.09;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, state.pointer.y * 0.12, 0.025);
    }
  });
  return <group ref={group}>
    <mesh scale={[1.18, 1.05, .88]}><icosahedronGeometry args={[1, 3]}/><meshPhysicalMaterial color="#5e3aa5" roughness={.28} metalness={.22} transparent opacity={.17} wireframe/></mesh>
    <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[lines, 3]}/></bufferGeometry><lineBasicMaterial color="#8f7aff" transparent opacity={.55}/></lineSegments>
    {nodes.map((p, i) => <mesh key={i} position={p}><sphereGeometry args={[i % 9 === 0 ? .035 : .018, 8, 8]}/><meshBasicMaterial color={i % 5 === 0 ? '#6ce8db' : '#b99aff'}/></mesh>)}
    <mesh position={[0,0,0]}><sphereGeometry args={[.27, 24, 24]}/><meshBasicMaterial color="#9b7cff"/></mesh>
    <mesh rotation={[Math.PI/2.4, .2, -.3]}><torusGeometry args={[1.55,.006,8,160]}/><meshBasicMaterial color="#6ce8db" transparent opacity={.7}/></mesh>
  </group>;
}

export default function BrainScene() {
  return <Canvas camera={{ position: [0, 0, 4.4], fov: 42 }} dpr={[1, 1.5]}>
    <ambientLight intensity={1.1}/><pointLight position={[3,3,3]} color="#a58aff" intensity={18}/>
    <Float speed={1.2} rotationIntensity={.08} floatIntensity={.15}><BrainNetwork/></Float>
    <OrbitControls enablePan={false} enableZoom={true} minDistance={3} maxDistance={6}/>
  </Canvas>;
}
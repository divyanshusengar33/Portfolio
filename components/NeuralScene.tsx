'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, OrbitControls, Points, PointMaterial } from '@react-three/drei';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function Network({ density, pulse, paused }: { density: number; pulse: number; paused: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const points = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < Math.round(55 + density * 1.15); i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = 1.45 + Math.random() * 0.9;
      arr.push([r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi)]);
    }
    return arr;
  }, [density]);
  const linePositions = useMemo(() => {
    const vertices: number[] = [];
    points.forEach((p, i) => {
      points.slice(i + 1).forEach((q) => {
        const d = Math.hypot(p[0]-q[0], p[1]-q[1], p[2]-q[2]);
        if (d < 1.12) vertices.push(...p, ...q);
      });
    });
    return new Float32Array(vertices);
  }, [points]);

  const pulseRef = useRef(0);
  const nodeRefs = useRef<THREE.Mesh[]>([]);
  const hoveredNode = useRef<number>(-1);

  useFrame((state, delta) => {
    if (group.current && !paused) {
      group.current.rotation.y += delta * 0.18;
      group.current.rotation.x += (pointer.y * 0.12 - group.current.rotation.x) * 0.025;
      group.current.rotation.z += (pointer.x * -0.08 - group.current.rotation.z) * 0.025;
    }
    pulseRef.current = THREE.MathUtils.damp(pulseRef.current, pulse, 5, delta);
    nodeRefs.current.forEach((node, index) => {
      if (!node) return;
      const boost = index % 9 === 0 ? 1.8 : 1;
      const isHovered = hoveredNode.current === index;
      const hoverWave = isHovered ? 1 + Math.sin(performance.now() * .012) * .12 : 1;
      const scale = (1 + pulseRef.current * boost * 1.8) * (isHovered ? 2.5 * hoverWave : 1);
      node.scale.setScalar(scale);
      const material = node.material as THREE.MeshStandardMaterial;
      material.emissiveIntensity = isHovered ? 3.2 + Math.sin(performance.now() * .012) * .8 : (index % 9 === 0 ? .65 : .18);
      material.color.set(isHovered ? '#f4ffb0' : (index % 9 === 0 ? '#eaff9b' : '#82ff00'));
    });
  });

  return <group ref={group}>
    <lineSegments>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[linePositions, 3]} /></bufferGeometry>
      <lineBasicMaterial color="#8dff18" transparent opacity={0.24} />
    </lineSegments>
    {points.map((p, i) => <mesh key={i} ref={(node) => { if (node) nodeRefs.current[i] = node; }} position={p}
      onPointerOver={(event) => { event.stopPropagation(); hoveredNode.current = i; document.body.style.cursor = 'pointer'; }}
      onPointerOut={() => { if (hoveredNode.current === i) hoveredNode.current = -1; document.body.style.cursor = 'auto'; }}>
      <sphereGeometry args={[i % 9 === 0 ? 0.035 : 0.018, 10, 10]} />
      <meshStandardMaterial color={i % 9 === 0 ? '#eaff9b' : '#82ff00'} emissive="#8dff18" emissiveIntensity={i % 9 === 0 ? .65 : .18} roughness={.25} />
    </mesh>)}
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.2}>
      <mesh>
        <icosahedronGeometry args={[0.72, 2]} />
        <meshBasicMaterial color="#b7ff00" wireframe transparent opacity={0.08} />
      </mesh>
    </Float>
  </group>;
}

function MagneticParticles({ compact }: { compact: boolean }) {
  const fieldRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const { pointer } = useThree();
  const base = useMemo(() => {
    const count = compact ? 260 : 190;
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      data[i * 3] = (Math.random() - .5) * (compact ? 5.5 : 7.5);
      data[i * 3 + 1] = (Math.random() - .5) * (compact ? 4 : 4.5);
      data[i * 3 + 2] = (Math.random() - .5) * 2.4 - 1.2;
    }
    return data;
  }, [compact]);
  const positions = useMemo(() => base.slice(), [base]);
  useFrame((state, delta) => {
    if (fieldRef.current) {
      // Rotate the complete particle environment around the DNA, not just individual dots.
      fieldRef.current.rotation.y += delta * 0.9;
      fieldRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.22) * 0.12;
    }
    const geometry = pointsRef.current?.geometry;
    const attr = geometry?.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!attr) return;
    const targetX = pointer.x * (compact ? 2.8 : 3.7);
    const targetY = pointer.y * (compact ? 2 : 2.8);
    for (let i = 0; i < positions.length; i += 3) {
      const bx = base[i], by = base[i + 1], bz = base[i + 2];
      const dx = targetX - bx, dy = targetY - by;
      const distance = Math.sqrt(dx * dx + dy * dy) + .001;
      const influence = Math.max(0, 1 - distance / 1.65);
      const wave = Math.sin(state.clock.elapsedTime * 1.7 + i) * .025;
      const tx = bx - (dx / distance) * influence * .42;
      const ty = by - (dy / distance) * influence * .42;
      positions[i] += (tx + wave - positions[i]) * Math.min(1, delta * 5);
      positions[i + 1] += (ty - positions[i + 1]) * Math.min(1, delta * 5);
      positions[i + 2] += (bz - positions[i + 2]) * Math.min(1, delta * 3);
    }
    attr.array.set(positions);
    attr.needsUpdate = true;
  });
  return <group ref={fieldRef}>
    <points ref={pointsRef}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions, 3]}/></bufferGeometry>
      <pointsMaterial color="#b7ff00" size={compact ? .025 : .018} transparent opacity={.72} sizeAttenuation depthWrite={false}/>
    </points>
    <mesh rotation={[Math.PI / 2.4, 0, 0]}>
      <torusGeometry args={[compact ? 2.1 : 2.7, .008, 6, 180]}/>
      <meshBasicMaterial color="#8dff18" transparent opacity={.26}/>
    </mesh>
    <mesh rotation={[Math.PI / 3.1, .7, .35]}>
      <torusGeometry args={[compact ? 2.35 : 3, .005, 6, 180]}/>
      <meshBasicMaterial color="#ff4b1b" transparent opacity={.2}/>
    </mesh>
  </group>;
}

function DigitalDNA() {
  const group = useRef<THREE.Group>(null);
  const { pointer } = useThree();
  const strands = useMemo(() => {
    const a: THREE.Vector3[] = [], b: THREE.Vector3[] = [], links: number[] = [];
    const count = 64, radius = .43, height = 3.55;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const y = (t - .5) * height;
      const angle = t * Math.PI * 6.4;
      const wobble = Math.sin(t * Math.PI * 2) * .045;
      const ax = Math.cos(angle) * (radius + wobble), az = Math.sin(angle) * (radius + wobble);
      const bx = Math.cos(angle + Math.PI) * (radius + wobble), bz = Math.sin(angle + Math.PI) * (radius + wobble);
      a.push(new THREE.Vector3(ax, y, az)); b.push(new THREE.Vector3(bx, y, bz));
      if (i % 1 === 0) links.push(ax, y, az, bx, y, bz);
    }
    const curveA = new THREE.CatmullRomCurve3(a), curveB = new THREE.CatmullRomCurve3(b);
    return {
      tubeA: new THREE.TubeGeometry(curveA, 260, .027, 8, false),
      tubeB: new THREE.TubeGeometry(curveB, 260, .027, 8, false),
      links: new Float32Array(links), a, b,
    };
  }, []);
  useFrame((state, delta) => {
    if (!group.current) return;
    group.current.rotation.y += delta * 1.6;
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, pointer.x * -.22, .06);
    group.current.rotation.x = Math.sin(state.clock.elapsedTime * .8) * .09 + pointer.y * .12;
    group.current.position.y = Math.sin(state.clock.elapsedTime * 1.5) * .1;
  });
  return <group ref={group} position={[-1.55, 0, -.35]} scale={.82}>
    <mesh geometry={strands.tubeA}><meshBasicMaterial color="#b7ff00"/></mesh>
    <mesh geometry={strands.tubeB}><meshBasicMaterial color="#d9ff72"/></mesh>
    <mesh geometry={strands.tubeA} scale={1.035}><meshBasicMaterial color="#8dff18" transparent opacity={.13}/></mesh>
    <mesh geometry={strands.tubeB} scale={1.035}><meshBasicMaterial color="#8dff18" transparent opacity={.13}/></mesh>
    <lineSegments><bufferGeometry><bufferAttribute attach="attributes-position" args={[strands.links, 3]}/></bufferGeometry><lineBasicMaterial color="#e8f5c0" transparent opacity={.38}/></lineSegments>
    {Array.from({ length: 64 }, (_, i) => {
      const p = strands.a[i], q = strands.b[i];
      return <group key={i}>
        <mesh position={p.toArray()}><sphereGeometry args={[.027, 8, 8]}/><meshBasicMaterial color="#eaffb0"/></mesh>
        <mesh position={q.toArray()}><sphereGeometry args={[.027, 8, 8]}/><meshBasicMaterial color="#eaffb0"/></mesh>
      </group>;
    })}
  </group>;
}

export default function NeuralScene({ compact = false }: { compact?: boolean }) {
  const [density, setDensity] = useState(100);
  const [paused, setPaused] = useState(false);
  const [pulse, setPulse] = useState(0);
  const stars = useMemo(() => new Float32Array(Array.from({ length: 420 * 3 }, () => (Math.random() - 0.5) * 13)), []);

  return <div className={compact ? 'neural-canvas neural-canvas-compact' : 'neural-canvas'}>
    <Canvas camera={{ position: [0, 0, 5.7], fov: 42 }} dpr={[1, 1.5]}>
      <ambientLight intensity={0.5} />
      <MagneticParticles compact={compact}/>
      {compact && <DigitalDNA/>}
      <Network density={density} pulse={pulse} paused={paused} />
      <OrbitControls enablePan={false} enableZoom={!compact} enableRotate rotateSpeed={0.55} minDistance={3.8} maxDistance={8} />
      <Points positions={stars} stride={3}>
        <PointMaterial color="#c5ff53" size={0.012} sizeAttenuation transparent opacity={0.48} />
      </Points>
    </Canvas>
    {!compact && <div className="neural-controls" onPointerDown={(event) => event.stopPropagation()}>
      <label>DENSITY <input aria-label="Network density" type="range" min="35" max="100" value={density} onChange={(event) => setDensity(Number(event.target.value))} /><span>{density}%</span></label>
      <button type="button" onClick={() => setPulse((value) => value ? 0 : 1)}>⚡ SEND PULSE</button>
      <button type="button" onClick={() => setPaused((value) => !value)}>{paused ? 'RESUME' : 'PAUSE'}</button>
      <button type="button" onClick={() => { setDensity(100); setPulse(0); setPaused(false); }}>RESET</button>
    </div>}
  </div>;
}

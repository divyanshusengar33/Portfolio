'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

function ParticleCloud() {
  const cloud = useRef<THREE.Points>(null);
  const { size } = useThree();
  const count = 520;
  const positions = useMemo(() => {
    const values = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      values[i * 3] = (Math.random() - .5) * 12;
      values[i * 3 + 1] = (Math.random() - .5) * 8;
      values[i * 3 + 2] = -1.5 - Math.random() * 2;
    }
    return values;
  }, []);
  const velocities = useMemo(() => new Float32Array(count * 3), []);
  const base = useMemo(() => positions.slice(), [positions]);
  const pointer = useRef(new THREE.Vector2(99, 99));
  const burst = useRef<{ x: number; y: number; time: number } | null>(null);
  const colors = useMemo(() => {
    const c = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const orange = i % 7 === 0;
      c[i * 3] = orange ? 1 : .55;
      c[i * 3 + 1] = orange ? .28 : 1;
      c[i * 3 + 2] = orange ? .08 : .02;
    }
    return c;
  }, []);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      pointer.current.set((event.clientX / window.innerWidth - .5) * 12, (.5 - event.clientY / window.innerHeight) * 8);
    };
    const click = (event: MouseEvent) => {
      const x = (event.clientX / window.innerWidth - .5) * 12;
      const y = (.5 - event.clientY / window.innerHeight) * 8;
      let nearest = -1, nearestDistance = .48;
      for (let i = 0; i < count; i++) {
        const d = Math.hypot(positions[i * 3] - x, positions[i * 3 + 1] - y);
        if (d < nearestDistance) { nearest = i; nearestDistance = d; }
      }
      // Only a particle click detonates; ordinary clicks on links/buttons pass through.
      if (nearest >= 0) {
        const k = nearest * 3;
        burst.current = { x: positions[k], y: positions[k + 1], time: performance.now() };
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('click', click);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('click', click); };
  }, []);

  useFrame((state, delta) => {
    const object = cloud.current;
    const attr = object?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (!attr) return;
    const colorAttr = object?.geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
    const t = state.clock.elapsedTime;
    const b = burst.current;
    const burstAge = b ? (performance.now() - b.time) / 1000 : 99;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      let x = positions[k], y = positions[k + 1], z = positions[k + 2];
      const dx = pointer.current.x - x, dy = pointer.current.y - y;
      const d = Math.sqrt(dx * dx + dy * dy) + .001;
      const magnet = Math.max(0, 1 - d / 1.65);
      velocities[k] += (-dx / d) * magnet * delta * 3;
      velocities[k + 1] += (-dy / d) * magnet * delta * 3;
      if (b && burstAge < 1.15) {
        const bx = x - b.x, by = y - b.y;
        const bd = Math.sqrt(bx * bx + by * by) + .001;
        const strength = Math.max(0, 1 - bd / 2.6) * Math.max(0, 1 - burstAge / 1.15);
        velocities[k] += (bx / bd) * strength * delta * 26;
        velocities[k + 1] += (by / bd) * strength * delta * 26;
      }
      if (colorAttr) {
        const bx = b ? x - b.x : 999, by = b ? y - b.y : 999;
        const distanceFromBlast = Math.sqrt(bx * bx + by * by);
        const flash = b && burstAge < 1.15 ? Math.max(0, 1 - distanceFromBlast / 2.8) * Math.max(0, 1 - burstAge / 1.15) : 0;
        const orange = i % 7 === 0;
        colorAttr.array[k] = orange ? 1 : .55 + flash * .45;
        colorAttr.array[k + 1] = orange ? .28 + flash * .55 : 1;
        colorAttr.array[k + 2] = orange ? .08 : .02 + flash * .18;
      }
      velocities[k] *= Math.pow(.91, delta * 60);
      velocities[k + 1] *= Math.pow(.91, delta * 60);
      x += velocities[k] * delta;
      y += velocities[k + 1] * delta;
      const driftX = Math.sin(t * .45 + i * 1.7) * .012;
      const driftY = Math.cos(t * .38 + i * .8) * .012;
      x += (base[k] + driftX - x) * delta * .18;
      y += (base[k + 1] + driftY - y) * delta * .18;
      positions[k] = x; positions[k + 1] = y; positions[k + 2] = z;
    }
    attr.array.set(positions);
    attr.needsUpdate = true;
    if (colorAttr) colorAttr.needsUpdate = true;
    if (object) object.rotation.z = Math.sin(t * .12) * .025;
  });

  return <points ref={cloud}>
    <bufferGeometry>
      <bufferAttribute attach="attributes-position" args={[positions, 3]}/>
      <bufferAttribute attach="attributes-color" args={[colors, 3]}/>
    </bufferGeometry>
    <pointsMaterial vertexColors size={.12} transparent opacity={1} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending}/>
  </points>;
}

export default function GlobalParticleField() {
  return <div className="global-particle-field" aria-hidden="true">
    <Canvas orthographic camera={{ position: [0, 0, 10], zoom: 90 }} dpr={[1, 1.25]}>
      <ParticleCloud/>
    </Canvas>
  </div>;
}
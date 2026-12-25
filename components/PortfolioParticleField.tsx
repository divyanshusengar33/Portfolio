'use client';

import { useEffect, useRef } from 'react';

type Particle = { x: number; y: number; vx: number; vy: number; r: number; phase: number; burst: number; life: number };

export default function PortfolioParticleField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let width = window.innerWidth, height = window.innerHeight, frame = 0, raf = 0;
    let pointerX = -1000, pointerY = -1000;
    const particles: Particle[] = [];
    const count = Math.min(190, Math.floor((width * height) / 9500));
    const randomParticle = (): Particle => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .42, vy: (Math.random() - .5) * .42,
      r: 1.5 + Math.random() * 2.2, phase: Math.random() * Math.PI * 2, burst: 0, life: 0,
    });
    for (let i = 0; i < count; i++) particles.push(randomParticle());
    const resize = () => {
      width = window.innerWidth; height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = width * dpr; canvas.height = height * dpr;
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (event: PointerEvent) => { pointerX = event.clientX; pointerY = event.clientY; };
    const blast = (event: MouseEvent) => {
      let hit: Particle | undefined, best = 30;
      for (const p of particles) {
        const d = Math.hypot(p.x - event.clientX, p.y - event.clientY);
        if (d < best) { best = d; hit = p; }
      }
      if (!hit) return;
      hit.burst = 1; hit.life = 1;
      // Scatter nearby particles too, creating a small radial shockwave.
      for (const p of particles) {
        const dx = p.x - hit.x, dy = p.y - hit.y, d = Math.hypot(dx, dy);
        if (d < 125 && d > 0) {
          const force = (1 - d / 125) * 5.8;
          p.vx += dx / d * force; p.vy += dy / d * force; p.burst = Math.max(p.burst, .55); p.life = 1;
        }
      }
    };
    const draw = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        const dx = p.x - pointerX, dy = p.y - pointerY, distance = Math.hypot(dx, dy) || 1;
        if (distance < 115) {
          const pull = (1 - distance / 115) * .045;
          p.vx += dx / distance * pull; p.vy += dy / distance * pull;
        }
        p.vx *= .988; p.vy *= .988;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -8) p.x = width + 8; if (p.x > width + 8) p.x = -8;
        if (p.y < -8) p.y = height + 8; if (p.y > height + 8) p.y = -8;
        p.burst *= .94; p.life *= .96;
        const glow = .45 + (Math.sin(frame * .035 + p.phase) + 1) * .22 + p.burst;
        const radius = p.r + p.burst * 2.4;
        ctx.beginPath(); ctx.arc(p.x, p.y, radius * 3.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(183,255,0,${Math.min(.22, glow * .12)})`; ctx.fill();
        ctx.beginPath(); ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218,255,133,${Math.min(1, glow)})`; ctx.fill();
        if (p.burst > .12) {
          ctx.beginPath(); ctx.arc(p.x, p.y, 5 + (1 - p.burst) * 22, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255,105,35,${p.burst * .65})`; ctx.lineWidth = 1.5; ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    resize(); draw();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('click', blast);
    return () => {
      cancelAnimationFrame(raf); window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', move); window.removeEventListener('click', blast);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="portfolio-particle-field"/>;
}
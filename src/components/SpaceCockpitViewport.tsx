import React, { useEffect, useRef } from 'react';
import type { SpaceOdysseyMission } from '../data/spaceOdysseyMissions';

export type CockpitFlightMode = 'cruise' | 'boost' | 'dock' | 'warp' | 'evade';

export interface CockpitEffectTrigger {
  id: number;
  type: 'shield' | 'radar' | 'probe' | 'warp' | 'boost' | 'evade' | 'alert' | 'dock';
}

interface SpaceCockpitViewportProps {
  orbitalBody: SpaceOdysseyMission['orbitalBody'];
  flightMode: CockpitFlightMode;
  effectTrigger: CockpitEffectTrigger | null;
  hullPct: number;
  className?: string;
}

interface Star {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  size: number;
  hue: string;
}

interface Asteroid {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  angle: number;
  spin: number;
  vertices: number[];
  craterOffset: { x: number; y: number; r: number };
  tone: number;
}

interface ProbeShot {
  x: number;
  y: number;
  z: number;
  active: boolean;
}

function createAsteroid(denseBelt: boolean, randomDepth = true): Asteroid {
  const vertexCount = 9 + Math.floor(Math.random() * 4);
  const vertices: number[] = [];
  for (let i = 0; i < vertexCount; i++) {
    vertices.push(0.68 + Math.random() * 0.48);
  }

  // Bias lateral coordinates so rocks sweep visibly across both side windows and near center without sitting statically dead-center
  const angle = Math.random() * Math.PI * 2;
  const ringDist = denseBelt
    ? 0.22 + Math.random() * 1.15
    : 0.34 + Math.random() * 1.25;

  return {
    x: Math.cos(angle) * ringDist * 640,
    y: Math.sin(angle) * ringDist * 300,
    z: randomDepth ? 120 + Math.random() * 1400 : 1280 + Math.random() * 320,
    vx: (Math.random() - 0.5) * (denseBelt ? 18 : 12),
    vy: (Math.random() - 0.5) * (denseBelt ? 10 : 7),
    vz: denseBelt ? 240 + Math.random() * 210 : 145 + Math.random() * 135,
    radius: denseBelt ? 16 + Math.random() * 34 : 12 + Math.random() * 24,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 1.4,
    vertices,
    craterOffset: {
      x: (Math.random() - 0.5) * 0.45,
      y: (Math.random() - 0.5) * 0.45,
      r: 0.16 + Math.random() * 0.18,
    },
    tone: 105 + Math.floor(Math.random() * 55),
  };
}

export const SpaceCockpitViewport: React.FC<SpaceCockpitViewportProps> = ({
  orbitalBody,
  flightMode,
  effectTrigger,
  hullPct,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const orbitalBodyRef = useRef(orbitalBody);
  const flightModeRef = useRef(flightMode);
  const hullPctRef = useRef(hullPct);

  const effectStateRef = useRef<{
    shieldAlpha: number;
    radarProgress: number;
    alertAlpha: number;
    warpBoost: number;
    bankTarget: number;
    bankCurrent: number;
    probe: ProbeShot;
  }>({
    shieldAlpha: 0,
    radarProgress: -1,
    alertAlpha: 0,
    warpBoost: 0,
    bankTarget: 0,
    bankCurrent: 0,
    probe: { x: 0, y: 120, z: 40, active: false },
  });

  useEffect(() => {
    orbitalBodyRef.current = orbitalBody;
  }, [orbitalBody]);

  useEffect(() => {
    flightModeRef.current = flightMode;
  }, [flightMode]);

  useEffect(() => {
    hullPctRef.current = hullPct;
  }, [hullPct]);

  useEffect(() => {
    if (!effectTrigger) return;
    const fx = effectStateRef.current;
    switch (effectTrigger.type) {
      case 'shield':
        fx.shieldAlpha = 1;
        break;
      case 'radar':
        fx.radarProgress = 0;
        break;
      case 'probe':
        fx.probe = { x: 0, y: 120, z: 30, active: true };
        break;
      case 'warp':
        fx.warpBoost = 1.6;
        break;
      case 'boost':
        fx.warpBoost = 0.85;
        break;
      case 'evade':
        fx.bankTarget = fx.bankTarget >= 0 ? -1 : 1;
        window.setTimeout(() => {
          effectStateRef.current.bankTarget = 0;
        }, 1200);
        break;
      case 'alert':
        fx.alertAlpha = 1;
        break;
      case 'dock':
        fx.warpBoost = -0.35;
        break;
    }
  }, [effectTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || 1000;
    let height = container.clientHeight || 360;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 1000;
      height = container.clientHeight || 360;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Initialize 3D Starfield
    const STAR_COUNT = 260;
    const starPalette = ['#FFFFFF', '#E2E8F0', '#BAE6FD', '#FEF3C7', '#E0E7FF'];
    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => {
      const z = 40 + Math.random() * 1400;
      return {
        x: (Math.random() - 0.5) * 1900,
        y: (Math.random() - 0.5) * 950,
        z,
        prevZ: z,
        size: 0.7 + Math.random() * 1.5,
        hue: starPalette[Math.floor(Math.random() * starPalette.length)],
      };
    });

    // Initialize passing 3D asteroids
    let lastBody = orbitalBodyRef.current;
    let asteroids: Asteroid[] = Array.from(
      { length: lastBody === 'asteroids' ? 28 : 15 },
      () => createAsteroid(lastBody === 'asteroids', true)
    );

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawCelestialBody = (
      cx: number,
      cy: number,
      w: number,
      h: number,
      t: number,
      body: SpaceOdysseyMission['orbitalBody']
    ) => {
      const driftX = Math.sin(t * 0.14) * 14;
      const driftY = Math.cos(t * 0.11) * 7;

      if (body === 'moon') {
        const px = cx + w * 0.15 + driftX;
        const py = cy - h * 0.08 + driftY;
        const r = Math.min(w, h) * 0.21;
        // Soft pale lunar glow
        const halo = ctx.createRadialGradient(px, py, r * 0.85, px, py, r * 1.6);
        halo.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(px, py, r * 1.6, 0, Math.PI * 2);
        ctx.fill();

        const grad = ctx.createRadialGradient(px - r * 0.35, py - r * 0.25, r * 0.12, px, py, r);
        grad.addColorStop(0, '#F1F5F9');
        grad.addColorStop(0.55, '#94A3B8');
        grad.addColorStop(0.88, '#1E293B');
        grad.addColorStop(1, '#090D16');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();

        // Subtle craters
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        ctx.beginPath();
        ctx.arc(px - r * 0.22, py - r * 0.12, r * 0.18, 0, Math.PI * 2);
        ctx.arc(px + r * 0.18, py + r * 0.24, r * 0.12, 0, Math.PI * 2);
        ctx.arc(px - r * 0.04, py + r * 0.1, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
      } else if (body === 'mars') {
        const px = cx - w * 0.16 + driftX;
        const py = cy - h * 0.05 + driftY;
        const r = Math.min(w, h) * 0.23;

        // Solar flare aurora across upper space
        const flare = ctx.createLinearGradient(0, 0, w, h * 0.6);
        flare.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
        flare.addColorStop(0.5, 'rgba(239, 68, 68, 0.08)');
        flare.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = flare;
        ctx.fillRect(0, 0, w, h);

        const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
        grad.addColorStop(0, '#FDBA74');
        grad.addColorStop(0.45, '#C2410C');
        grad.addColorStop(0.85, '#431407');
        grad.addColorStop(1, '#090505');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (body === 'asteroids') {
        // Distant sunlit belt dust haze
        const haze = ctx.createRadialGradient(cx, cy, 10, cx, cy, w * 0.48);
        haze.addColorStop(0, 'rgba(251, 191, 36, 0.11)');
        haze.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
        haze.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = haze;
        ctx.fillRect(0, 0, w, h);
      } else if (body === 'station') {
        // Rotating Kubrick-inspired Wheel Space Station
        const sx = cx + w * 0.14 + driftX * 0.7;
        const sy = cy - h * 0.07 + driftY * 0.7;
        const sr = Math.min(w, h) * 0.19;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(t * 0.28);

        // Outer structural ring
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.76, 0, Math.PI * 2);
        ctx.stroke();

        // 4 Spokes
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * sr * 0.22, Math.sin(a) * sr * 0.22);
          ctx.lineTo(Math.cos(a) * sr, Math.sin(a) * sr);
          ctx.stroke();
        }

        // Hub + docking beacon lights
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(0, 0, sr * 0.22, 0, Math.PI * 2);
        ctx.fill();

        const blink = 0.55 + 0.45 * Math.sin(t * 4);
        ctx.fillStyle = `rgba(245, 158, 11, ${blink})`;
        ctx.beginPath();
        ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (body === 'jupiter') {
        const px = cx - w * 0.1 + driftX;
        const py = cy + h * 0.04 + driftY;
        const r = Math.min(w, h) * 0.31;

        // Back ring arc
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.24);
        ctx.strokeStyle = 'rgba(253, 224, 171, 0.34)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.85, r * 0.42, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Banded Jupiter sphere
        ctx.save();
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.clip();

        const grad = ctx.createLinearGradient(px, py - r, px, py + r);
        grad.addColorStop(0, '#D6C3A5');
        grad.addColorStop(0.22, '#B4693E');
        grad.addColorStop(0.42, '#EADCC4');
        grad.addColorStop(0.62, '#9A4E2C');
        grad.addColorStop(0.8, '#D4B48C');
        grad.addColorStop(1, '#472818');
        ctx.fillStyle = grad;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);

        // Shadow terminator
        const shadow = ctx.createRadialGradient(px - r * 0.35, py - r * 0.2, r * 0.2, px, py, r * 1.05);
        shadow.addColorStop(0, 'rgba(255,255,255,0.08)');
        shadow.addColorStop(0.7, 'rgba(0,0,0,0.2)');
        shadow.addColorStop(1, 'rgba(4,7,14,0.88)');
        ctx.fillStyle = shadow;
        ctx.fillRect(px - r, py - r, r * 2, r * 2);
        ctx.restore();

        // Front ring arc
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(-0.24);
        ctx.strokeStyle = 'rgba(253, 224, 171, 0.48)';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 1.85, r * 0.42, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
      } else if (body === 'europa') {
        const px = cx + w * 0.14 + driftX;
        const py = cy - h * 0.06 + driftY;
        const r = Math.min(w, h) * 0.21;

        // Harmonic quantum pulse rings radiating from Europa
        for (let i = 0; i < 2; i++) {
          const phase = ((t * 0.35 + i * 0.5) % 1);
          const pr = r * (1.05 + phase * 1.35);
          ctx.strokeStyle = `rgba(6, 182, 212, ${(1 - phase) * 0.32})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px, py, pr, 0, Math.PI * 2);
          ctx.stroke();
        }

        const grad = ctx.createRadialGradient(px - r * 0.35, py - r * 0.25, r * 0.1, px, py, r);
        grad.addColorStop(0, '#ECFEFF');
        grad.addColorStop(0.55, '#93C5FD');
        grad.addColorStop(0.88, '#1E3A5F');
        grad.addColorStop(1, '#070B14');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (body === 'monolith') {
        const mx = cx + driftX * 0.4;
        const my = cy - h * 0.05 + driftY * 0.4;
        const mw = Math.min(w, h) * 0.085;
        const mh = mw * 2.4;

        // Subtle golden gravitational lensing halo
        const halo = ctx.createRadialGradient(mx, my, mw * 0.6, mx, my, mh * 1.15);
        halo.addColorStop(0, 'rgba(245, 158, 11, 0.22)');
        halo.addColorStop(0.5, 'rgba(6, 182, 212, 0.08)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, mh * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // Pure matte obsidian 1:4:9 monolith
        ctx.fillStyle = '#030407';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.25;
        ctx.fillRect(mx - mw / 2, my - mh / 2, mw, mh);
        ctx.strokeRect(mx - mw / 2, my - mh / 2, mw, mh);
      } else if (body === 'stargate') {
        // Kubrick luminous Star Gate ribbons radiating from center
        const count = 20;
        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + t * 0.12;
          const inner = 26 + ((t * 95 + i * 28) % 140);
          const outer = inner + 160;
          const x1 = cx + Math.cos(angle) * inner;
          const y1 = cy + Math.sin(angle) * inner * 0.6;
          const x2 = cx + Math.cos(angle) * outer;
          const y2 = cy + Math.sin(angle) * outer * 0.6;
          const hue = i % 3 === 0 ? 'rgba(6, 182, 212, 0.32)' : i % 3 === 1 ? 'rgba(245, 158, 11, 0.26)' : 'rgba(248, 250, 252, 0.25)';
          ctx.strokeStyle = hue;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const motionScale = prefersReducedMotion ? 0.12 : 1;
      elapsed += dt * motionScale;

      const fx = effectStateRef.current;
      const body = orbitalBodyRef.current;
      const mode = flightModeRef.current;

      // Adapt asteroid density when entering/leaving the Asteroid Belt
      if (body !== lastBody) {
        lastBody = body;
        const desiredCount = body === 'asteroids' ? 28 : 15;
        if (asteroids.length < desiredCount) {
          while (asteroids.length < desiredCount) {
            asteroids.push(createAsteroid(body === 'asteroids', true));
          }
        } else if (asteroids.length > desiredCount) {
          asteroids = asteroids.slice(0, desiredCount);
        }
      }

      // Smoothly decay transient impulse boosts & banking
      fx.warpBoost += (0 - fx.warpBoost) * Math.min(1, dt * 1.4);
      fx.bankCurrent += (fx.bankTarget - fx.bankCurrent) * Math.min(1, dt * 3.5);
      if (fx.shieldAlpha > 0) fx.shieldAlpha = Math.max(0, fx.shieldAlpha - dt * 0.65);
      if (fx.alertAlpha > 0) fx.alertAlpha = Math.max(0, fx.alertAlpha - dt * 1.2);
      if (fx.radarProgress >= 0) {
        fx.radarProgress += dt * 0.72;
        if (fx.radarProgress > 1.25) fx.radarProgress = -1;
      }

      // Forward ship velocity based on flight mode + transient boost
      const baseSpeed =
        mode === 'warp' || body === 'stargate'
          ? 760
          : mode === 'boost'
            ? 460
            : mode === 'dock'
              ? 95
              : 235;
      const effectiveSpeed = Math.max(60, (baseSpeed + fx.warpBoost * 520) * motionScale);

      // Deep space background fill
      ctx.fillStyle = '#04060C';
      ctx.fillRect(0, 0, width, height);

      // Subtle atmospheric galactic gradient
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.46,
        20,
        width * 0.5,
        height * 0.5,
        width * 0.7
      );
      bgGrad.addColorStop(0, body === 'mars' ? 'rgba(124, 45, 18, 0.16)' : 'rgba(14, 30, 56, 0.28)');
      bgGrad.addColorStop(1, 'rgba(4, 6, 12, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      const cx = width * 0.5 + fx.bankCurrent * 28;
      const cy = height * 0.47;
      const focal = Math.max(260, width * 0.42);

      // 1. Draw moving 3D Starfield (Forward Flight)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(fx.bankCurrent * 0.045);
      ctx.translate(-cx, -cy);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.prevZ = s.z;
        s.z -= effectiveSpeed * dt;
        if (s.z <= 12) {
          s.x = (Math.random() - 0.5) * 1900;
          s.y = (Math.random() - 0.5) * 950;
          s.z = 1280 + Math.random() * 200;
          s.prevZ = s.z;
        }

        const sx = cx + (s.x / s.z) * focal;
        const sy = cy + (s.y / s.z) * focal;
        const px = cx + (s.x / (s.prevZ + effectiveSpeed * 0.018)) * focal;
        const py = cy + (s.y / (s.prevZ + effectiveSpeed * 0.018)) * focal;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const depthFactor = Math.min(1, Math.max(0.15, 1 - s.z / 1450));
        ctx.strokeStyle = s.hue;
        ctx.globalAlpha = depthFactor;
        ctx.lineWidth = s.size * (0.55 + depthFactor * 0.95);
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // 2. Draw Sector Celestial Body
      drawCelestialBody(cx, cy, width, height, elapsed, body);

      // 3. Draw Tumbling 3D Asteroids Passing By!
      // Sort far-to-near so closer rocks overlap distant ones cleanly
      asteroids.sort((a, b) => b.z - a.z);

      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        const speedMult = (effectiveSpeed / 235);
        ast.z -= ast.vz * dt * speedMult;
        ast.x += ast.vx * dt * motionScale;
        ast.y += ast.vy * dt * motionScale;
        ast.angle += ast.spin * dt * motionScale;

        if (ast.z < 55) {
          asteroids[i] = createAsteroid(body === 'asteroids', false);
          continue;
        }

        const scale = focal / ast.z;
        const sx = cx + ast.x * scale;
        const sy = cy + ast.y * scale;
        const r = ast.radius * scale;

        if (sx + r < -40 || sx - r > width + 40 || sy + r < -40 || sy - r > height + 40) {
          if (ast.z < 350) {
            asteroids[i] = createAsteroid(body === 'asteroids', false);
          }
          continue;
        }

        const alpha = Math.min(1, Math.max(0.12, 1.15 - ast.z / 1380));
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ast.angle);
        ctx.globalAlpha = alpha;

        // Rocky shaded polygon
        ctx.beginPath();
        const vCount = ast.vertices.length;
        for (let v = 0; v < vCount; v++) {
          const theta = (v / vCount) * Math.PI * 2;
          const vr = r * ast.vertices[v];
          const vx = Math.cos(theta) * vr;
          const vy = Math.sin(theta) * vr;
          if (v === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();

        const rockGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.15);
        const hi = Math.min(220, ast.tone + 65);
        const lo = Math.max(22, ast.tone - 75);
        rockGrad.addColorStop(0, `rgb(${hi}, ${hi - 6}, ${hi - 14})`);
        rockGrad.addColorStop(0.55, `rgb(${ast.tone}, ${ast.tone - 8}, ${ast.tone - 14})`);
        rockGrad.addColorStop(1, `rgb(${lo}, ${lo - 4}, ${lo})`);
        ctx.fillStyle = rockGrad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.lineWidth = Math.max(0.6, Math.min(1.6, r * 0.05));
        ctx.stroke();

        // Crater shadow detail on larger visible rocks
        if (r > 7) {
          ctx.fillStyle = 'rgba(10, 14, 22, 0.36)';
          ctx.beginPath();
          ctx.arc(ast.craterOffset.x * r, ast.craterOffset.y * r, ast.craterOffset.r * r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // Radar lock brackets during active radar scan
        if (fx.radarProgress >= 0 && fx.radarProgress <= 1.15 && r > 6 && ast.z < 920) {
          ctx.save();
          ctx.strokeStyle = 'rgba(6, 182, 212, 0.85)';
          ctx.lineWidth = 1;
          const b = r + 6;
          const corner = Math.max(4, Math.min(9, b * 0.35));
          ctx.beginPath();
          ctx.moveTo(sx - b, sy - b + corner);
          ctx.lineTo(sx - b, sy - b);
          ctx.lineTo(sx - b + corner, sy - b);
          ctx.moveTo(sx + b - corner, sy - b);
          ctx.lineTo(sx + b, sy - b);
          ctx.lineTo(sx + b, sy - b + corner);
          ctx.moveTo(sx - b, sy + b - corner);
          ctx.lineTo(sx - b, sy + b);
          ctx.lineTo(sx - b + corner, sy + b);
          ctx.moveTo(sx + b - corner, sy + b);
          ctx.lineTo(sx + b, sy + b);
          ctx.lineTo(sx + b, sy + b - corner);
          ctx.stroke();

          ctx.fillStyle = 'rgba(103, 232, 249, 0.9)';
          ctx.font = '600 9px monospace';
          ctx.fillText(`${Math.round(ast.z)}m`, sx + b + 4, sy - b + 8);
          ctx.restore();
        }
      }

      // 4. Active Probe Launch Projectile
      if (fx.probe.active) {
        fx.probe.z += 520 * dt;
        const pScale = focal / Math.max(20, fx.probe.z);
        const px = cx + fx.probe.x * pScale;
        const py = cy + fx.probe.y * pScale;

        const tailScale = focal / Math.max(20, fx.probe.z - 55);
        const tx = cx + fx.probe.x * tailScale;
        const ty = cy + fx.probe.y * tailScale;

        ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
        ctx.lineWidth = Math.max(1.5, 4 * pScale);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, 5 * pScale), 0, Math.PI * 2);
        ctx.fill();

        if (fx.probe.z > 1300) {
          fx.probe.active = false;
        }
      }

      ctx.restore();

      // 5. Radar Sweep Ring Overlay
      if (fx.radarProgress >= 0) {
        const radius = fx.radarProgress * Math.max(width, height) * 0.68;
        ctx.strokeStyle = `rgba(6, 182, 212, ${Math.max(0, 0.65 - fx.radarProgress * 0.55)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 6. Shield Deflector Shimmer Overlay
      if (fx.shieldAlpha > 0) {
        const sGrad = ctx.createRadialGradient(cx, cy, width * 0.12, cx, cy, width * 0.6);
        sGrad.addColorStop(0, `rgba(6, 182, 212, ${fx.shieldAlpha * 0.04})`);
        sGrad.addColorStop(0.7, `rgba(56, 189, 248, ${fx.shieldAlpha * 0.18})`);
        sGrad.addColorStop(1, `rgba(14, 165, 233, ${fx.shieldAlpha * 0.35})`);
        ctx.fillStyle = sGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 7. Alert / Low Hull Vignette
      const warningIntensity = Math.max(fx.alertAlpha * 0.45, hullPctRef.current <= 30 ? 0.18 : 0);
      if (warningIntensity > 0.01) {
        const aGrad = ctx.createRadialGradient(cx, cy, width * 0.25, cx, cy, width * 0.62);
        aGrad.addColorStop(0, 'rgba(225, 29, 72, 0)');
        aGrad.addColorStop(1, `rgba(225, 29, 72, ${warningIntensity})`);
        ctx.fillStyle = aGrad;
        ctx.fillRect(0, 0, width, height);
      }

      rafId = window.requestAnimationFrame(drawFrame);
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {/* Live 60fps Deep Space & Passing Asteroids Canvas */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="Live Discovery IX cockpit viewport looking into moving deep space and passing asteroids"
      />

      {/* Kubrick 2001 Discovery-One Symmetrical Cockpit Window Mullions & White Hull Frame */}
      <svg
        viewBox="0 0 1200 380"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="kubrickHullLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#E5E7EB" />
            <stop offset="65%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="kubrickHullRight" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#E5E7EB" />
            <stop offset="65%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="kubrickCeiling" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="70%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        {/* Left white curved architectural rib */}
        <path d="M 0,0 L 145,0 L 72,96 L 72,286 L 128,380 L 0,380 Z" fill="url(#kubrickHullLeft)" opacity="0.92" />
        <path d="M 145,0 L 154,0 L 82,98 L 82,284 L 138,380 L 128,380 L 72,286 L 72,96 Z" fill="#0F172A" />

        {/* Right white curved architectural rib (mirror symmetry) */}
        <path d="M 1200,0 L 1055,0 L 1128,96 L 1128,286 L 1072,380 L 1200,380 Z" fill="url(#kubrickHullRight)" opacity="0.92" />
        <path d="M 1055,0 L 1046,0 L 1118,98 L 1118,284 L 1062,380 L 1072,380 L 1128,286 L 1128,96 Z" fill="#0F172A" />

        {/* Top Kubrick cockpit brow beam with recessed ceiling lamps */}
        <path d="M 140,0 L 1060,0 L 995,38 L 205,38 Z" fill="url(#kubrickCeiling)" opacity="0.92" />
        <rect x="430" y="9" width="76" height="10" rx="2" fill="#FFFFFF" opacity="0.9" />
        <rect x="562" y="9" width="76" height="10" rx="2" fill="#FFFFFF" opacity="0.9" />
        <rect x="694" y="9" width="76" height="10" rx="2" fill="#FFFFFF" opacity="0.9" />
        <line x1="205" y1="38" x2="995" y2="38" stroke="#0F172A" strokeWidth="4" />

        {/* Subtle angled dark hexagonal viewport mullions (left & right panes) */}
        <line x1="330" y1="38" x2="290" y2="380" stroke="#0F172A" strokeWidth="8" opacity="0.88" />
        <line x1="330" y1="38" x2="290" y2="380" stroke="#475569" strokeWidth="1.5" opacity="0.6" />
        <line x1="870" y1="38" x2="910" y2="380" stroke="#0F172A" strokeWidth="8" opacity="0.88" />
        <line x1="870" y1="38" x2="910" y2="380" stroke="#475569" strokeWidth="1.5" opacity="0.6" />

        {/* Subtle center navigation reticle crosshair */}
        <g stroke="#38BDF8" strokeWidth="1" opacity="0.22">
          <circle cx="600" cy="182" r="24" fill="none" />
          <line x1="566" y1="182" x2="584" y2="182" />
          <line x1="616" y1="182" x2="634" y2="182" />
          <line x1="600" y1="148" x2="600" y2="166" />
          <line x1="600" y1="198" x2="600" y2="216" />
        </g>

        {/* Bottom matte console lip */}
        <path d="M 118,380 L 146,356 L 1054,356 L 1082,380 Z" fill="#0B0F18" opacity="0.94" />
        <line x1="146" y1="356" x2="1054" y2="356" stroke="#334155" strokeWidth="1.5" />
      </svg>
    </div>
  );
};

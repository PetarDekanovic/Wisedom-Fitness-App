import React, { useEffect, useRef } from 'react';
import deepCosmosImg from '../assets/images/space_vista_deep_cosmos_1796504325304.jpg';
import earthHorizonImg from '../assets/images/space_vista_earth_horizon_1796504327081.jpg';
import distantGalaxyImg from '../assets/images/space_vista_distant_galaxy_1796504327552.jpg';

export type SpaceVistaKind = 'earth_horizon' | 'deep_cosmos' | 'distant_galaxy';
export type CockpitFlightMode = 'cruise' | 'boost' | 'dock' | 'warp' | 'evade';

export interface CockpitEffectTrigger {
  id: number;
  type: 'shield' | 'radar' | 'probe' | 'warp' | 'boost' | 'evade' | 'alert' | 'dock';
}

interface SpaceCockpitViewportProps {
  vista: SpaceVistaKind;
  flightMode: CockpitFlightMode;
  effectTrigger: CockpitEffectTrigger | null;
  hullPct: number;
  className?: string;
}

interface StarPoint {
  x: number;
  y: number;
  z: number;
  prevZ: number;
  radius: number;
  tint: string;
  twinklePhase: number;
}

interface ProbeBeacon {
  x: number;
  y: number;
  z: number;
  active: boolean;
}

const VISTA_IMAGES: Record<SpaceVistaKind, { src: string; alt: string }> = {
  earth_horizon: {
    src: earthHorizonImg,
    alt: 'Photorealistic view of deep starry space with a distant sunlit Earth crescent on the horizon',
  },
  deep_cosmos: {
    src: deepCosmosImg,
    alt: 'Photorealistic deep interstellar cosmos with the Milky Way starlight band across pitch-black space',
  },
  distant_galaxy: {
    src: distantGalaxyImg,
    alt: 'Photorealistic deep space horizon featuring a luminous distant spiral galaxy and crisp starfield',
  },
};

export const SpaceCockpitViewport: React.FC<SpaceCockpitViewportProps> = ({
  vista,
  flightMode,
  effectTrigger,
  hullPct,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLImageElement | null>(null);

  const flightModeRef = useRef(flightMode);
  const hullPctRef = useRef(hullPct);

  const fxRef = useRef({
    shieldAlpha: 0,
    radarProgress: -1,
    alertAlpha: 0,
    warpBoost: 0,
    bankTarget: 0,
    bankCurrent: 0,
    probe: { x: 0, y: 110, z: 36, active: false } as ProbeBeacon,
  });

  useEffect(() => {
    flightModeRef.current = flightMode;
  }, [flightMode]);

  useEffect(() => {
    hullPctRef.current = hullPct;
  }, [hullPct]);

  useEffect(() => {
    if (!effectTrigger) return;
    const fx = fxRef.current;
    switch (effectTrigger.type) {
      case 'shield':
        fx.shieldAlpha = 1;
        break;
      case 'radar':
        fx.radarProgress = 0;
        break;
      case 'probe':
        fx.probe = { x: 0, y: 115, z: 32, active: true };
        break;
      case 'warp':
        fx.warpBoost = 1.75;
        break;
      case 'boost':
        fx.warpBoost = 0.85;
        break;
      case 'evade':
        fx.bankTarget = fx.bankTarget >= 0 ? -1 : 1;
        window.setTimeout(() => {
          fxRef.current.bankTarget = 0;
        }, 1400);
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

    let width = container.clientWidth || 1200;
    let height = container.clientHeight || 460;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = container.clientWidth || 1200;
      height = container.clientHeight || 460;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Photorealistic pinpoint starfield (realistic astronomical blackbody color temperatures)
    const STAR_COUNT = 240;
    const starTints = [
      '255, 255, 255',
      '240, 246, 255',
      '214, 232, 255',
      '255, 245, 230',
      '255, 231, 200',
    ];

    const stars: StarPoint[] = Array.from({ length: STAR_COUNT }, () => {
      const z = 50 + Math.random() * 1550;
      return {
        x: (Math.random() - 0.5) * 2200,
        y: (Math.random() - 0.5) * 1150,
        z,
        prevZ: z,
        radius: 0.45 + Math.random() * 1.15,
        tint: starTints[Math.floor(Math.random() * starTints.length)],
        twinklePhase: Math.random() * Math.PI * 2,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const motionScale = prefersReducedMotion ? 0.08 : 1;
      elapsed += dt * motionScale;

      const fx = fxRef.current;
      const mode = flightModeRef.current;

      // Smoothly decay transient impulse boosts & banking
      fx.warpBoost += (0 - fx.warpBoost) * Math.min(1, dt * 1.25);
      fx.bankCurrent += (fx.bankTarget - fx.bankCurrent) * Math.min(1, dt * 2.8);
      if (fx.shieldAlpha > 0) fx.shieldAlpha = Math.max(0, fx.shieldAlpha - dt * 0.58);
      if (fx.alertAlpha > 0) fx.alertAlpha = Math.max(0, fx.alertAlpha - dt * 1.15);
      if (fx.radarProgress >= 0) {
        fx.radarProgress += dt * 0.65;
        if (fx.radarProgress > 1.25) fx.radarProgress = -1;
      }

      // Subtle photorealistic slow deep-space camera push & drift on the real space photograph
      const backdropEl = backdropRef.current;
      if (backdropEl && !prefersReducedMotion) {
        const slowZoom = 1.07 + 0.045 * Math.sin(elapsed * 0.045) + Math.max(0, fx.warpBoost) * 0.06;
        const driftX = Math.sin(elapsed * 0.032) * 14 - fx.bankCurrent * 24;
        const driftY = Math.cos(elapsed * 0.025) * 8;
        const rollDeg = fx.bankCurrent * 2.4 + Math.sin(elapsed * 0.04) * 0.35;
        backdropEl.style.transform = `translate3d(${driftX.toFixed(2)}px, ${driftY.toFixed(2)}px, 0) scale(${slowZoom.toFixed(4)}) rotate(${rollDeg.toFixed(2)}deg)`;
      }

      // Clear transparent canvas (photorealistic space image sits directly behind)
      ctx.clearRect(0, 0, width, height);

      // Forward star parallax speed — calm & majestic during cruise, streaks only during boost/warp
      const baseSpeed =
        mode === 'warp'
          ? 640
          : mode === 'boost'
            ? 320
            : mode === 'dock'
              ? 42
              : 105;
      const effectiveSpeed = Math.max(25, (baseSpeed + fx.warpBoost * 540) * motionScale);

      const cx = width * 0.5 + fx.bankCurrent * 26;
      const cy = height * 0.48;
      const focal = Math.max(320, width * 0.48);

      // 1. Photorealistic moving 3D foreground star parallax (no asteroids, no cartoon planets)
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(fx.bankCurrent * 0.032);
      ctx.translate(-cx, -cy);

      const isHighVelocity = effectiveSpeed > 260;

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.prevZ = s.z;
        s.z -= effectiveSpeed * dt;
        if (s.z <= 18) {
          s.x = (Math.random() - 0.5) * 2200;
          s.y = (Math.random() - 0.5) * 1150;
          s.z = 1420 + Math.random() * 200;
          s.prevZ = s.z;
        }

        const sx = cx + (s.x / s.z) * focal;
        const sy = cy + (s.y / s.z) * focal;

        if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue;

        const depthFactor = Math.min(1, Math.max(0.12, 1 - s.z / 1550));
        const twinkle = 0.85 + 0.15 * Math.sin(elapsed * 2.2 + s.twinklePhase);
        const alpha = depthFactor * twinkle;

        if (isHighVelocity) {
          const trailZ = s.prevZ + effectiveSpeed * 0.028;
          const px = cx + (s.x / trailZ) * focal;
          const py = cy + (s.y / trailZ) * focal;
          ctx.strokeStyle = `rgba(${s.tint}, ${(alpha * 0.85).toFixed(3)})`;
          ctx.lineWidth = s.radius * (0.55 + depthFactor * 0.85);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.stroke();
        } else {
          // Crisp optical pinpoint star with faint atmospheric bloom on close stars
          const r = s.radius * (0.5 + depthFactor * 0.9);
          ctx.fillStyle = `rgba(${s.tint}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();

          if (depthFactor > 0.72 && r > 1.05) {
            ctx.fillStyle = `rgba(${s.tint}, ${(alpha * 0.22).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(sx, sy, r * 2.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // 2. Active Probe Launch Beacon (realistic pinpoint thruster receding into deep space)
      if (fx.probe.active) {
        fx.probe.z += 480 * dt;
        const pScale = focal / Math.max(24, fx.probe.z);
        const px = cx + fx.probe.x * pScale;
        const py = cy + fx.probe.y * pScale;
        const tailScale = focal / Math.max(24, fx.probe.z - 45);
        const tx = cx + fx.probe.x * tailScale;
        const ty = cy + fx.probe.y * tailScale;

        ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
        ctx.lineWidth = Math.max(1.2, 3.2 * pScale);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.6, 4.2 * pScale), 0, Math.PI * 2);
        ctx.fill();

        if (fx.probe.z > 1400) {
          fx.probe.active = false;
        }
      }

      ctx.restore();

      // 3. Delicate Radar Telemetry Sweep Arc
      if (fx.radarProgress >= 0) {
        const radius = fx.radarProgress * Math.max(width, height) * 0.65;
        ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, 0.52 - fx.radarProgress * 0.44)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4. Translucent Electromagnetic Shield Shimmer
      if (fx.shieldAlpha > 0) {
        const sGrad = ctx.createRadialGradient(cx, cy, width * 0.16, cx, cy, width * 0.62);
        sGrad.addColorStop(0, `rgba(14, 165, 233, ${fx.shieldAlpha * 0.03})`);
        sGrad.addColorStop(0.72, `rgba(56, 189, 248, ${fx.shieldAlpha * 0.14})`);
        sGrad.addColorStop(1, `rgba(125, 211, 252, ${fx.shieldAlpha * 0.28})`);
        ctx.fillStyle = sGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 5. Subtle Red Perimeter Alert Glow
      const warningIntensity = Math.max(fx.alertAlpha * 0.42, hullPctRef.current <= 30 ? 0.16 : 0);
      if (warningIntensity > 0.01) {
        const aGrad = ctx.createRadialGradient(cx, cy, width * 0.28, cx, cy, width * 0.64);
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

  const currentVista = VISTA_IMAGES[vista] || VISTA_IMAGES.deep_cosmos;

  return (
    <div ref={containerRef} className={className}>
      {/* Layer 1: Photorealistic 70mm NASA/IMAX Deep Space Photograph with Smooth Forward Drift */}
      <img
        ref={backdropRef}
        src={currentVista.src}
        alt={currentVista.alt}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover will-change-transform select-none transition-opacity duration-700"
        style={{ transform: 'scale(1.08)' }}
      />

      {/* Layer 2: Live 60fps Moving 3D Starlight Parallax & Spacecraft Command Optics */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        aria-label="Live Discovery IX cockpit viewport moving through deep space"
      />

      {/* Layer 3: Ultra-Subtle Curved Canopy Glass Sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(255,255,255,0) 56%, rgba(3,7,18,0.52) 100%)',
        }}
      />

      {/* Layer 4: Sleek Photorealistic Kubrick Discovery-One Cockpit Window Frame (92%+ Unobstructed Space) */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cockpitTitaniumTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="65%" stopColor="#0F172A" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="cockpitIvoryLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#E2E8F0" stopOpacity="0.82" />
            <stop offset="85%" stopColor="#334155" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="cockpitIvoryRight" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#CBD5E1" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#E2E8F0" stopOpacity="0.82" />
            <stop offset="85%" stopColor="#334155" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#020617" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="glassGlint" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.06" />
            <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.03" />
          </linearGradient>
        </defs>

        {/* Subtle diagonal glass reflection */}
        <polygon points="80,26 1360,26 1380,470 60,470" fill="url(#glassGlint)" />

        {/* Slim Kubrick white-and-titanium outer left cockpit pillar */}
        <path d="M 0,0 L 76,0 L 34,92 L 34,405 L 70,500 L 0,500 Z" fill="url(#cockpitIvoryLeft)" />
        <path d="M 76,0 L 84,0 L 42,94 L 42,403 L 78,500 L 70,500 L 34,405 L 34,92 Z" fill="#020617" />

        {/* Slim Kubrick white-and-titanium outer right cockpit pillar (symmetrical) */}
        <path d="M 1440,0 L 1364,0 L 1406,92 L 1406,405 L 1370,500 L 1440,500 Z" fill="url(#cockpitIvoryRight)" />
        <path d="M 1364,0 L 1356,0 L 1398,94 L 1398,403 L 1362,500 L 1370,500 L 1406,405 L 1406,92 Z" fill="#020617" />

        {/* Slim upper cockpit canopy brow with subtle recessed cabin light slits */}
        <path d="M 74,0 L 1366,0 L 1326,24 L 114,24 Z" fill="url(#cockpitTitaniumTop)" />
        <rect x="580" y="7" width="64" height="4" rx="2" fill="#E2E8F0" opacity="0.55" />
        <rect x="688" y="7" width="64" height="4" rx="2" fill="#E2E8F0" opacity="0.55" />
        <rect x="796" y="7" width="64" height="4" rx="2" fill="#E2E8F0" opacity="0.55" />
        <line x1="114" y1="24" x2="1326" y2="24" stroke="#334155" strokeWidth="1.2" opacity="0.7" />

        {/* Razor-thin angled spacecraft canopy mullions (gives authentic cockpit depth without blocking space) */}
        <line x1="315" y1="24" x2="275" y2="500" stroke="#020617" strokeWidth="5" opacity="0.78" />
        <line x1="315" y1="24" x2="275" y2="500" stroke="#64748B" strokeWidth="1" opacity="0.35" />
        <line x1="1125" y1="24" x2="1165" y2="500" stroke="#020617" strokeWidth="5" opacity="0.78" />
        <line x1="1125" y1="24" x2="1165" y2="500" stroke="#64748B" strokeWidth="1" opacity="0.35" />

        {/* Subtle matte dark dashboard coaming lip along bottom edge */}
        <path d="M 66,500 L 96,478 L 1344,478 L 1374,500 Z" fill="#07090E" opacity="0.96" />
        <line x1="96" y1="478" x2="1344" y2="478" stroke="#334155" strokeWidth="1.2" opacity="0.7" />
      </svg>
    </div>
  );
};

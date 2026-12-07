import React, { useEffect, useRef, useState } from 'react';
import marsDawnImg from '../assets/images/mars_window_dawn_1796669158451.jpg';
import marsMiddayImg from '../assets/images/mars_window_midday_1796669160466.jpg';
import marsDustImg from '../assets/images/mars_window_dust_1796669161216.jpg';
import marsSunsetImg from '../assets/images/mars_window_sunset_1796669161477.jpg';

export type SpaceVistaKind = 'mars_dawn' | 'mars_midday' | 'mars_dust' | 'mars_sunset';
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

interface MarsDustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  tint: string;
}

interface MarsVistaSlide {
  id: SpaceVistaKind;
  src: string;
  alt: string;
  labelEn: string;
  labelZh: string;
  tempLabel: string;
}

export const MARS_WINDOW_SLIDES: MarsVistaSlide[] = [
  {
    id: 'mars_dawn',
    src: marsDawnImg,
    alt: 'Photorealistic view through Mars station window at dawn across rust-red mesas and distant white research dome',
    labelEn: 'Martian Dawn',
    labelZh: '火星黎明',
    tempLabel: '-68°C',
  },
  {
    id: 'mars_midday',
    src: marsMiddayImg,
    alt: 'Photorealistic midday view through Mars station window across sunlit red crater plains, rover tracks, and canyon cliffs',
    labelEn: 'Midday Canyon',
    labelZh: '正午峡谷',
    tempLabel: '-19°C',
  },
  {
    id: 'mars_dust',
    src: marsDustImg,
    alt: 'Photorealistic late afternoon view through Mars station window with golden-amber dust breeze drifting past glowing outpost dome',
    labelEn: 'Dust Breeze',
    labelZh: '沙尘微风',
    tempLabel: '-34°C',
  },
  {
    id: 'mars_sunset',
    src: marsSunsetImg,
    alt: 'Photorealistic rare blue Martian sunset seen from Mars station window with pale blue sun sinking behind red mountain ridges',
    labelEn: 'Blue Sunset',
    labelZh: '火星蓝日落',
    tempLabel: '-74°C',
  },
];

const SLIDE_DURATION_MS = 13000;

export const SpaceCockpitViewport: React.FC<SpaceCockpitViewportProps> = ({
  vista,
  flightMode,
  effectTrigger,
  hullPct,
  className,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const initialIdx = Math.max(
    0,
    MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista)
  );
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(initialIdx);
  const [isPaused, setIsPaused] = useState<boolean>(false);

  const hullPctRef = useRef(hullPct);
  const activeVistaRef = useRef<SpaceVistaKind>(MARS_WINDOW_SLIDES[initialIdx].id);

  const fxRef = useRef({
    shieldAlpha: 0,
    radarProgress: -1,
    alertAlpha: 0,
    warmGlowAlpha: 0,
  });

  // Sync starting slide whenever mission vista changes
  useEffect(() => {
    const idx = MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista);
    if (idx >= 0) {
      setActiveSlideIdx(idx);
    }
  }, [vista]);

  useEffect(() => {
    activeVistaRef.current = MARS_WINDOW_SLIDES[activeSlideIdx]?.id || 'mars_dawn';
  }, [activeSlideIdx]);

  useEffect(() => {
    hullPctRef.current = hullPct;
  }, [hullPct]);

  // Smooth continuous loop across the 4 photorealistic Mars window views
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Subtle exterior window feedback on station actions (scan sweep, seal pulse, warm light, alert rim)
  useEffect(() => {
    if (!effectTrigger) return;
    const fx = fxRef.current;
    switch (effectTrigger.type) {
      case 'shield':
      case 'dock':
        fx.shieldAlpha = 0.85;
        break;
      case 'radar':
      case 'probe':
        fx.radarProgress = 0;
        break;
      case 'boost':
      case 'warp':
      case 'evade':
        fx.warmGlowAlpha = 0.85;
        break;
      case 'alert':
        fx.alertAlpha = 1;
        break;
    }
  }, [effectTrigger]);

  // Subtle Martian atmospheric dust motes & optical window overlays (NO random flying stars)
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

    const dustTints = ['235, 178, 134', '214, 148, 102', '246, 214, 184', '196, 128, 88'];
    const particles: MarsDustParticle[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: height * 0.25 + Math.random() * height * 0.72,
      vx: 10 + Math.random() * 26,
      vy: (Math.random() - 0.5) * 4,
      size: 0.9 + Math.random() * 2.1,
      alpha: 0.08 + Math.random() * 0.2,
      tint: dustTints[Math.floor(Math.random() * dustTints.length)],
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const fx = fxRef.current;
      if (fx.shieldAlpha > 0) fx.shieldAlpha = Math.max(0, fx.shieldAlpha - dt * 0.55);
      if (fx.alertAlpha > 0) fx.alertAlpha = Math.max(0, fx.alertAlpha - dt * 1.1);
      if (fx.warmGlowAlpha > 0) fx.warmGlowAlpha = Math.max(0, fx.warmGlowAlpha - dt * 0.6);
      if (fx.radarProgress >= 0) {
        fx.radarProgress += dt * 0.62;
        if (fx.radarProgress > 1.2) fx.radarProgress = -1;
      }

      ctx.clearRect(0, 0, width, height);

      const isDusty = activeVistaRef.current === 'mars_dust';
      const windMult = prefersReducedMotion ? 0 : isDusty ? 2.4 : 0.75;

      // 1. Delicate Martian surface dust drifting gently past the exterior glass
      if (!prefersReducedMotion) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x += p.vx * windMult * dt;
          p.y += p.vy * dt;
          if (p.x > width + 20) {
            p.x = -20;
            p.y = height * 0.22 + Math.random() * height * 0.75;
          }
          if (p.y < height * 0.15 || p.y > height) {
            p.vy = -p.vy;
          }

          const effectiveAlpha = isDusty ? Math.min(0.38, p.alpha * 1.75) : p.alpha * 0.7;
          ctx.fillStyle = `rgba(${p.tint}, ${effectiveAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.ellipse(
            p.x,
            p.y,
            p.size * (isDusty ? 3.2 : 1.4),
            p.size * 0.7,
            0.05,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      const cx = width * 0.5;
      const cy = height * 0.5;

      // 2. Subtle Station Sensor Sweep Ring (when checking telemetry / comms / radar)
      if (fx.radarProgress >= 0) {
        const radius = fx.radarProgress * Math.max(width, height) * 0.58;
        ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, 0.45 - fx.radarProgress * 0.38)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 3. Translucent Habitat Pressure-Seal Shimmer (airlock seal / hull check)
      if (fx.shieldAlpha > 0) {
        const sGrad = ctx.createRadialGradient(cx, cy, width * 0.2, cx, cy, width * 0.64);
        sGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        sGrad.addColorStop(0.75, `rgba(56, 189, 248, ${fx.shieldAlpha * 0.11})`);
        sGrad.addColorStop(1, `rgba(125, 211, 252, ${fx.shieldAlpha * 0.22})`);
        ctx.fillStyle = sGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Warm Interior Habitat Illumination Pulse (lights on, heater, crew awakening)
      if (fx.warmGlowAlpha > 0) {
        const wGrad = ctx.createRadialGradient(cx, cy, width * 0.18, cx, cy, width * 0.65);
        wGrad.addColorStop(0, `rgba(251, 191, 36, ${fx.warmGlowAlpha * 0.05})`);
        wGrad.addColorStop(1, `rgba(245, 158, 11, ${fx.warmGlowAlpha * 0.18})`);
        ctx.fillStyle = wGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // 5. Subtle Red Perimeter Warning Glow
      const warningIntensity = Math.max(fx.alertAlpha * 0.38, hullPctRef.current <= 30 ? 0.14 : 0);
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

  const currentSlide = MARS_WINDOW_SLIDES[activeSlideIdx] || MARS_WINDOW_SLIDES[0];

  return (
    <div ref={containerRef} className={className} data-flight-mode={flightMode}>
      {/* Layer 1: Looping Photorealistic Mars Landscape Stack (Silky 2s Crossfade) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#1A0E0A]">
        {MARS_WINDOW_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlideIdx;
          return (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover select-none will-change-transform"
              style={{
                opacity: isCurrent ? 1 : 0,
                transform: isCurrent ? 'scale(1.045) translate3d(0px, 0px, 0)' : 'scale(1.0) translate3d(-6px, 0px, 0)',
                transition: 'opacity 2200ms ease-in-out, transform 13000ms ease-out',
              }}
            />
          );
        })}
      </div>

      {/* Layer 2: Subtle Martian Atmospheric Dust Breeze & Optical Window Feedback */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 block h-full w-full"
        aria-label="Live panoramic observation window overlooking the Martian landscape"
      />

      {/* Layer 3: Subtle Double-Pane Pressurized Window Shadow & Glass Sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(255,255,255,0) 58%, rgba(8,10,16,0.52) 100%)',
        }}
      />

      {/* Layer 4: Photorealistic Pressurized Mars Habitat Observation Window Frame (90%+ Unobstructed View) */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="marsHullTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E242E" />
            <stop offset="60%" stopColor="#11161F" />
            <stop offset="100%" stopColor="#070A0F" />
          </linearGradient>
          <linearGradient id="marsBulkheadLeft" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D8DCE3" stopOpacity="0.96" />
            <stop offset="46%" stopColor="#E6E9EE" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#3B4454" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0A0D14" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="marsBulkheadRight" x1="1" y1="0" x2="0" y2="0">
            <stop offset="0%" stopColor="#D8DCE3" stopOpacity="0.96" />
            <stop offset="46%" stopColor="#E6E9EE" stopOpacity="0.92" />
            <stop offset="82%" stopColor="#3B4454" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0A0D14" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="marsGlassSheen" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.09" />
            <stop offset="28%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="80%" stopColor="#FDE68A" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Subtle interior optical glass glint */}
        <polygon points="74,24 1366,24 1384,476 56,476" fill="url(#marsGlassSheen)" />

        {/* Left curved ceramic-white Mars station pressurized bulkhead wall */}
        <path d="M 0,0 L 82,0 L 40,78 L 40,420 L 76,500 L 0,500 Z" fill="url(#marsBulkheadLeft)" />
        <path d="M 82,0 L 90,0 L 48,80 L 48,418 L 84,500 L 76,500 L 40,420 L 40,78 Z" fill="#0B0F17" />
        {/* Recessed bulkhead bolts left */}
        <circle cx="20" cy="96" r="3" fill="#475569" opacity="0.6" />
        <circle cx="20" cy="250" r="3" fill="#475569" opacity="0.6" />
        <circle cx="20" cy="404" r="3" fill="#475569" opacity="0.6" />

        {/* Right curved ceramic-white Mars station pressurized bulkhead wall */}
        <path d="M 1440,0 L 1358,0 L 1400,78 L 1400,420 L 1364,500 L 1440,500 Z" fill="url(#marsBulkheadRight)" />
        <path d="M 1358,0 L 1350,0 L 1392,80 L 1392,418 L 1356,500 L 1364,500 L 1400,420 L 1400,78 Z" fill="#0B0F17" />
        {/* Recessed bulkhead bolts right */}
        <circle cx="1420" cy="96" r="3" fill="#475569" opacity="0.6" />
        <circle cx="1420" cy="250" r="3" fill="#475569" opacity="0.6" />
        <circle cx="1420" cy="404" r="3" fill="#475569" opacity="0.6" />

        {/* Upper observation window pressurized header beam with warm cabin strips */}
        <path d="M 80,0 L 1360,0 L 1326,24 L 114,24 Z" fill="url(#marsHullTop)" />
        <rect x="572" y="7" width="70" height="4" rx="2" fill="#FEF3C7" opacity="0.55" />
        <rect x="685" y="7" width="70" height="4" rx="2" fill="#FEF3C7" opacity="0.55" />
        <rect x="798" y="7" width="70" height="4" rx="2" fill="#FEF3C7" opacity="0.55" />
        <line x1="114" y1="24" x2="1326" y2="24" stroke="#334155" strokeWidth="1.2" opacity="0.7" />

        {/* Slim vertical thermal-glass window dividers (realistic Mars habitat panoramic bay) */}
        <line x1="365" y1="24" x2="345" y2="478" stroke="#090C12" strokeWidth="6" opacity="0.72" />
        <line x1="365" y1="24" x2="345" y2="478" stroke="#94A3B8" strokeWidth="1" opacity="0.32" />
        <line x1="1075" y1="24" x2="1095" y2="478" stroke="#090C12" strokeWidth="6" opacity="0.72" />
        <line x1="1075" y1="24" x2="1095" y2="478" stroke="#94A3B8" strokeWidth="1" opacity="0.32" />

        {/* Bottom pressurized sill / habitat window ledge */}
        <path d="M 74,500 L 98,476 L 1342,476 L 1366,500 Z" fill="#0B0E15" opacity="0.96" />
        <line x1="98" y1="476" x2="1342" y2="476" stroke="#475569" strokeWidth="1.2" opacity="0.7" />
      </svg>

      {/* Subtle Top-Right Mars Window Loop Selector (Auto-loops + Click to switch view) */}
      <div className="absolute top-3.5 right-6 sm:right-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length)}
          title="Switch Mars station window view"
          className="inline-flex items-center gap-1.5 rounded-lg bg-black/55 hover:bg-black/75 border border-white/15 px-2.5 py-1 font-mono text-[11px] text-amber-100 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{currentSlide.labelZh}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span className="text-slate-200">{currentSlide.labelEn}</span>
          <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-amber-300 tabular-nums">{currentSlide.tempLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? 'Resume Mars window view loop' : 'Pause Mars window view loop'}
          className="rounded-lg bg-black/55 hover:bg-black/75 border border-white/15 px-2 py-1 font-mono text-[10px] text-slate-300 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          {isPaused ? 'Loop Off' : 'Loop On'}
        </button>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import marsDawnImg from '../assets/images/mars_window_dawn_1796669158451.jpg';
import marsMiddayImg from '../assets/images/mars_window_midday_1796669160466.jpg';
import marsDustImg from '../assets/images/mars_window_dust_1796669161216.jpg';
import marsSunsetImg from '../assets/images/mars_window_sunset_1796669161477.jpg';
import marsCryoImg from '../assets/images/mars_interior_cryo_1796671105168.jpg';
import marsGalleyImg from '../assets/images/mars_interior_galley_1796671106896.jpg';
import marsGreenhouseImg from '../assets/images/mars_interior_greenhouse_1796671107728.jpg';
import marsLivingImg from '../assets/images/mars_interior_living_1796671110018.jpg';

export type SpaceVistaKind =
  | 'interior_cryo'
  | 'interior_galley'
  | 'interior_greenhouse'
  | 'interior_living'
  | 'mars_dawn'
  | 'mars_midday'
  | 'mars_dust'
  | 'mars_sunset';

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

interface MarsSceneSlide {
  id: SpaceVistaKind;
  src: string;
  alt: string;
  labelEn: string;
  labelZh: string;
  isExterior: boolean;
  meta: string;
}

export const MARS_WINDOW_SLIDES: MarsSceneSlide[] = [
  {
    id: 'interior_cryo',
    src: marsCryoImg,
    alt: 'Photorealistic interior of Ares-9 Mars station hibernation bay with one open pod and three sleeping crew pods',
    labelEn: 'Sleep Bay',
    labelZh: '休眠舱室',
    isExterior: false,
    meta: '20°C · Inside',
  },
  {
    id: 'interior_galley',
    src: marsGalleyImg,
    alt: 'Photorealistic interior of Ares-9 Mars station kitchen galley with microwave, water dispenser, and porthole to Mars',
    labelEn: 'Station Kitchen',
    labelZh: '基地厨房',
    isExterior: false,
    meta: '21°C · Inside',
  },
  {
    id: 'interior_greenhouse',
    src: marsGreenhouseImg,
    alt: 'Photorealistic interior of Ares-9 Mars hydroponic greenhouse with fresh tomatoes and herbs beneath red Martian cliffs',
    labelEn: 'Greenhouse',
    labelZh: '火星温室',
    isExterior: false,
    meta: '23°C · Inside',
  },
  {
    id: 'interior_living',
    src: marsLivingImg,
    alt: 'Photorealistic interior of Ares-9 observation lounge desk overlooking the rust-red Martian canyon at sunset',
    labelEn: 'Window Lounge',
    labelZh: '观景客厅',
    isExterior: false,
    meta: '21°C · Inside',
  },
  {
    id: 'mars_dawn',
    src: marsDawnImg,
    alt: 'Photorealistic view through Mars station window at dawn across rust-red mesas and distant research dome',
    labelEn: 'Mars Dawn',
    labelZh: '火星黎明',
    isExterior: true,
    meta: '-68°C · Window',
  },
  {
    id: 'mars_midday',
    src: marsMiddayImg,
    alt: 'Photorealistic midday view through Mars station window across sunlit red crater plains and canyon cliffs',
    labelEn: 'Mars Midday',
    labelZh: '火星正午',
    isExterior: true,
    meta: '-19°C · Window',
  },
  {
    id: 'mars_dust',
    src: marsDustImg,
    alt: 'Photorealistic afternoon view through Mars station window with golden-amber dust breeze over red ridges',
    labelEn: 'Mars Dust',
    labelZh: '火星沙尘',
    isExterior: true,
    meta: '-34°C · Window',
  },
  {
    id: 'mars_sunset',
    src: marsSunsetImg,
    alt: 'Photorealistic rare blue Martian sunset seen from Mars station window with pale blue sun behind red ridges',
    labelEn: 'Blue Sunset',
    labelZh: '火星蓝日落',
    isExterior: true,
    meta: '-74°C · Window',
  },
];

const SLIDE_DURATION_MS = 14000;

export const SpaceCockpitViewport: React.FC<SpaceCockpitViewportProps> = ({
  vista,
  flightMode,
  effectTrigger,
  hullPct,
  className,
}) => {
  const initialIdx = Math.max(
    0,
    MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista)
  );
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(initialIdx);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [edgeFeedback, setEdgeFeedback] = useState<'none' | 'alert' | 'success'>('none');

  // Snap smoothly to the active task's matching station room or Mars window view
  useEffect(() => {
    const idx = MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista);
    if (idx >= 0) {
      setActiveSlideIdx(idx);
    }
  }, [vista]);

  // Smooth looping across interior rooms and Mars window vistas (zero dots or circles)
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Gentle border edge highlight on answers (no circles, no particles)
  useEffect(() => {
    if (!effectTrigger) return;
    const tone = effectTrigger.type === 'alert' ? 'alert' : 'success';
    setEdgeFeedback(tone);
    const id = window.setTimeout(() => setEdgeFeedback('none'), 900);
    return () => window.clearTimeout(id);
  }, [effectTrigger]);

  const currentSlide = MARS_WINDOW_SLIDES[activeSlideIdx] || MARS_WINDOW_SLIDES[0];

  return (
    <div
      className={className}
      data-flight-mode={flightMode}
      data-hull={hullPct}
    >
      {/* Layer 1: Crisp Photorealistic Station Interior & Mars Window Loop (No Moving Dots/Circles) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0E0B0A]">
        {MARS_WINDOW_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlideIdx;
          return (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover select-none"
              style={{
                opacity: isCurrent ? 1 : 0,
                transition: 'opacity 1800ms ease-in-out',
              }}
            />
          );
        })}
      </div>

      {/* Layer 2: Subtle Edge Contrast Scrim for Text Legibility */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,7,12,0.52) 0%, rgba(5,7,12,0) 24%, rgba(5,7,12,0) 68%, rgba(5,7,12,0.68) 100%)',
        }}
      />

      {/* Layer 3: Subtle Semantic Perimeter Highlight on Answer (No Circles) */}
      {edgeFeedback !== 'none' && (
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            boxShadow:
              edgeFeedback === 'alert'
                ? 'inset 0 0 42px rgba(225, 29, 72, 0.45)'
                : 'inset 0 0 36px rgba(16, 185, 129, 0.3)',
          }}
        />
      )}

      {/* Layer 4: Clean Mars Station Observation Window Frame (Shown ONLY on Exterior Mars Views) */}
      {currentSlide.isExterior && (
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
              <stop offset="0%" stopColor="#D8DCE3" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#E6E9EE" stopOpacity="0.9" />
              <stop offset="84%" stopColor="#3B4454" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#0A0D14" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="marsBulkheadRight" x1="1" y1="0" x2="0" y2="0">
              <stop offset="0%" stopColor="#D8DCE3" stopOpacity="0.95" />
              <stop offset="48%" stopColor="#E6E9EE" stopOpacity="0.9" />
              <stop offset="84%" stopColor="#3B4454" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#0A0D14" stopOpacity="0.98" />
            </linearGradient>
          </defs>

          {/* Left & Right ceramic-white pressurized bulkhead edges */}
          <path d="M 0,0 L 74,0 L 34,78 L 34,420 L 68,500 L 0,500 Z" fill="url(#marsBulkheadLeft)" />
          <path d="M 74,0 L 82,0 L 42,80 L 42,418 L 76,500 L 68,500 L 34,420 L 34,78 Z" fill="#0B0F17" />

          <path d="M 1440,0 L 1366,0 L 1406,78 L 1406,420 L 1372,500 L 1440,500 Z" fill="url(#marsBulkheadRight)" />
          <path d="M 1366,0 L 1358,0 L 1398,80 L 1398,418 L 1364,500 L 1372,500 L 1406,420 L 1406,78 Z" fill="#0B0F17" />

          {/* Upper window beam & bottom sill */}
          <path d="M 72,0 L 1368,0 L 1332,22 L 108,22 Z" fill="url(#marsHullTop)" />
          <line x1="108" y1="22" x2="1332" y2="22" stroke="#334155" strokeWidth="1.2" opacity="0.7" />

          <line x1="365" y1="22" x2="345" y2="478" stroke="#090C12" strokeWidth="5" opacity="0.68" />
          <line x1="1075" y1="22" x2="1095" y2="478" stroke="#090C12" strokeWidth="5" opacity="0.68" />

          <path d="M 66,500 L 92,478 L 1348,478 L 1374,500 Z" fill="#0B0E15" opacity="0.96" />
          <line x1="92" y1="478" x2="1348" y2="478" stroke="#475569" strokeWidth="1.2" opacity="0.7" />
        </svg>
      )}

      {/* Clean Top-Right Scene Selector (Switch Interior / Mars Window Views + Loop Toggle) */}
      <div className="absolute top-3.5 right-6 sm:right-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length)}
          title="Switch Mars station room or window view"
          className="inline-flex items-center gap-1.5 rounded-lg bg-black/60 hover:bg-black/80 border border-white/15 px-2.5 py-1 font-mono text-[11px] text-amber-100 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>{currentSlide.labelZh}</span>
          <span className="text-slate-400" aria-hidden="true">·</span>
          <span className="text-slate-200">{currentSlide.labelEn}</span>
          <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-amber-300 tabular-nums">{currentSlide.meta}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? 'Resume photo loop' : 'Pause photo loop'}
          className="rounded-lg bg-black/60 hover:bg-black/80 border border-white/15 px-2 py-1 font-mono text-[10px] text-slate-200 backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
        >
          {isPaused ? 'Loop Off' : 'Loop On'}
        </button>
      </div>
    </div>
  );
};

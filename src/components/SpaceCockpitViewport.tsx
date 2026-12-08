import React, { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  X,
  Pause,
  Play,
} from 'lucide-react';
import marsCockpitMorningImg from '../assets/images/mars_cockpit_morning_1796768316664.jpg';
import marsCockpitDustImg from '../assets/images/mars_cockpit_duststorm_1796768317562.jpg';
import marsCockpitNightImg from '../assets/images/mars_cockpit_night_stars_1796768318054.jpg';
import marsCockpitBlueDuskImg from '../assets/images/mars_cockpit_blue_dusk_1796768319193.jpg';
import marsCockpitRoverImg from '../assets/images/mars_cockpit_rover_dock_1796768320050.jpg';
import marsCockpitOrbitalImg from '../assets/images/mars_cockpit_orbital_mars_1796768320792.jpg';
import marsCryoImg from '../assets/images/mars_interior_cryo_1796671105168.jpg';
import marsGalleyImg from '../assets/images/mars_interior_galley_1796671106896.jpg';
import marsGreenhouseImg from '../assets/images/mars_interior_greenhouse_1796671107728.jpg';
import marsLivingImg from '../assets/images/mars_interior_living_1796671110018.jpg';
import marsAirlockImg from '../assets/images/mars_interior_airlock_1796676297155.jpg';
import marsCommandImg from '../assets/images/mars_interior_command_1796676298019.jpg';
import marsDawnImg from '../assets/images/mars_window_dawn_1796669158451.jpg';
import marsMiddayImg from '../assets/images/mars_window_midday_1796669160466.jpg';
import marsOlympusImg from '../assets/images/mars_vista_olympus_1796676293908.jpg';
import marsRoverRidgeImg from '../assets/images/mars_vista_rover_ridge_1796676296325.jpg';
import marsIceCraterImg from '../assets/images/mars_vista_ice_crater_1796676296338.jpg';
import marsDustImg from '../assets/images/mars_window_dust_1796669161216.jpg';
import marsSunsetImg from '../assets/images/mars_window_sunset_1796669161477.jpg';
import marsCanyonStarsImg from '../assets/images/mars_vista_canyon_stars_1796676294929.jpg';
import { cn } from '../lib/utils';

export type SpaceVistaKind =
  | 'cockpit_morning'
  | 'cockpit_duststorm'
  | 'cockpit_night_stars'
  | 'cockpit_blue_dusk'
  | 'cockpit_rover_dock'
  | 'cockpit_orbital_mars'
  | 'interior_cryo'
  | 'interior_galley'
  | 'interior_greenhouse'
  | 'interior_living'
  | 'interior_airlock'
  | 'interior_command'
  | 'mars_dawn'
  | 'mars_midday'
  | 'mars_dust'
  | 'mars_sunset'
  | 'mars_olympus'
  | 'mars_canyon_stars'
  | 'mars_rover_ridge'
  | 'mars_ice_crater';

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
  sectorCode?: string;
  missionTitleZh?: string;
  onLightboxChange?: (open: boolean) => void;
  className?: string;
}

export interface MarsSceneSlide {
  id: SpaceVistaKind;
  src: string;
  alt: string;
  labelEn: string;
  labelZh: string;
  meta: string;
}

export const MARS_WINDOW_SLIDES: MarsSceneSlide[] = [
  {
    id: 'interior_cryo',
    src: marsCryoImg,
    alt: 'Photorealistic interior of Ares-9 Mars station hibernation bay with one open pod and three sleeping crew pods',
    labelEn: 'Sleep Bay',
    labelZh: '休眠舱室',
    meta: '20°C · Station Interior',
  },
  {
    id: 'interior_galley',
    src: marsGalleyImg,
    alt: 'Photorealistic interior of Ares-9 Mars station kitchen galley with microwave, water dispenser, and porthole to Mars',
    labelEn: 'Station Kitchen',
    labelZh: '基地厨房',
    meta: '21°C · Station Interior',
  },
  {
    id: 'cockpit_morning',
    src: marsCockpitMorningImg,
    alt: 'First-person view from the Ares-9 station observation window overlooking the sunlit Mars dome colony and red canyon at morning',
    labelEn: 'Station Morning Window',
    labelZh: '晨曦观景窗',
    meta: '-52°C · Station Window',
  },
  {
    id: 'cockpit_orbital_mars',
    src: marsCockpitOrbitalImg,
    alt: 'First-person view through a hexagonal space station cupola window looking down at the full red globe of Mars and Valles Marineris',
    labelEn: 'Orbital Cupola Window',
    labelZh: '轨道穹顶窗',
    meta: 'Orbit · Cupola View',
  },
  {
    id: 'cockpit_duststorm',
    src: marsCockpitDustImg,
    alt: 'First-person view through a heavy pressurized Mars station bulkhead window during a golden Martian dust storm over solar arrays',
    labelEn: 'Storm Bulkhead Window',
    labelZh: '风暴舱窗',
    meta: '-38°C · Station Window',
  },
  {
    id: 'cockpit_rover_dock',
    src: marsCockpitRoverImg,
    alt: 'First-person pilot view from inside the Mars exploration rover cockpit looking over tire tracks across red Martian highlands',
    labelEn: 'Mars Rover Cockpit',
    labelZh: '火星车驾驶舱',
    meta: '-22°C · Rover Cockpit',
  },
  {
    id: 'cockpit_blue_dusk',
    src: marsCockpitBlueDuskImg,
    alt: 'First-person view through a beveled titanium Mars station viewport watching a rare blue Martian sunset on the horizon',
    labelEn: 'Blue Sunset Viewport',
    labelZh: '蓝日落舷窗',
    meta: '-74°C · Station Window',
  },
  {
    id: 'cockpit_night_stars',
    src: marsCockpitNightImg,
    alt: 'First-person view from a Kubrick Mars station bay window at night overlooking red canyon cliffs under the Milky Way and Phobos',
    labelEn: 'Night Starlight Window',
    labelZh: '星空观景窗',
    meta: '-92°C · Station Window',
  },
  {
    id: 'interior_greenhouse',
    src: marsGreenhouseImg,
    alt: 'Photorealistic interior of Ares-9 Mars hydroponic greenhouse with fresh tomatoes and herbs beneath red Martian cliffs',
    labelEn: 'Greenhouse Dome',
    labelZh: '火星温室',
    meta: '23°C · Station Interior',
  },
  {
    id: 'interior_living',
    src: marsLivingImg,
    alt: 'Photorealistic interior of Ares-9 observation lounge desk overlooking the rust-red Martian canyon at sunset',
    labelEn: 'Window Lounge',
    labelZh: '观景客厅',
    meta: '21°C · Station Interior',
  },
  {
    id: 'interior_airlock',
    src: marsAirlockImg,
    alt: 'Photorealistic interior of Ares-9 Mars station EVA airlock with white spacesuits and a round porthole to the Martian desert',
    labelEn: 'EVA Airlock',
    labelZh: '出舱气闸',
    meta: '18°C · Station Interior',
  },
  {
    id: 'interior_command',
    src: marsCommandImg,
    alt: 'Photorealistic interior of Ares-9 Mars station command deck with panoramic window overlooking red Martian mountains',
    labelEn: 'Command Deck',
    labelZh: '基地指挥舱',
    meta: '21°C · Station Interior',
  },
  {
    id: 'mars_dawn',
    src: marsDawnImg,
    alt: 'Photorealistic Mars landscape at dawn across rust-red mesas and distant research dome',
    labelEn: 'Mars Dawn',
    labelZh: '火星黎明',
    meta: '-68°C · Mars Surface',
  },
  {
    id: 'mars_midday',
    src: marsMiddayImg,
    alt: 'Photorealistic midday view across sunlit red Martian crater plains and canyon cliffs',
    labelEn: 'Mars Midday',
    labelZh: '火星正午',
    meta: '-19°C · Mars Surface',
  },
  {
    id: 'mars_olympus',
    src: marsOlympusImg,
    alt: 'Photorealistic golden sunrise over Olympus Mons volcanic escarpment and rust-red Martian sand ripples',
    labelEn: 'Olympus Cliffs',
    labelZh: '奥林匹斯山',
    meta: '-41°C · Mars Surface',
  },
  {
    id: 'mars_rover_ridge',
    src: marsRoverRidgeImg,
    alt: 'Photorealistic six-wheel Mars rover parked on a rust-red rocky canyon ridge overlooking layered mesas',
    labelEn: 'Rover Ridge',
    labelZh: '火星车山脊',
    meta: '-24°C · Mars Surface',
  },
  {
    id: 'mars_ice_crater',
    src: marsIceCraterImg,
    alt: 'Photorealistic sunlit Martian polar crater with shimmering white water-ice frost along dark basalt cliffs',
    labelEn: 'Polar Ice Crater',
    labelZh: '极地冰陨石坑',
    meta: '-82°C · Mars Surface',
  },
  {
    id: 'mars_dust',
    src: marsDustImg,
    alt: 'Photorealistic afternoon golden-amber Martian dust breeze drifting across red ridges',
    labelEn: 'Golden Dust',
    labelZh: '火星沙尘',
    meta: '-34°C · Mars Surface',
  },
  {
    id: 'mars_sunset',
    src: marsSunsetImg,
    alt: 'Photorealistic rare blue Martian sunset glowing behind dark rust-red canyon ridges',
    labelEn: 'Blue Sunset',
    labelZh: '火星蓝日落',
    meta: '-74°C · Mars Surface',
  },
  {
    id: 'mars_canyon_stars',
    src: marsCanyonStarsImg,
    alt: 'Photorealistic Valles Marineris grand Martian canyon beneath the starry Milky Way sky and moon Phobos',
    labelEn: 'Canyon Starlight',
    labelZh: '火星星空峡谷',
    meta: '-95°C · Mars Night',
  },
];

const SLIDE_DURATION_MS = 14000;

export const SpaceCockpitViewport: React.FC<SpaceCockpitViewportProps> = ({
  vista,
  flightMode,
  effectTrigger,
  hullPct,
  sectorCode,
  missionTitleZh,
  onLightboxChange,
  className,
}) => {
  const initialIdx = Math.max(
    0,
    MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista)
  );
  const [activeSlideIdx, setActiveSlideIdx] = useState<number>(initialIdx);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);
  const [fillMode, setFillMode] = useState<'cover' | 'contain'>('cover');
  const [edgeFeedback, setEdgeFeedback] = useState<'none' | 'alert' | 'success'>('none');
  const touchStartXRef = useRef<number | null>(null);

  const openLightbox = useCallback(() => {
    setFillMode('cover');
    setIsLightboxOpen(true);
    onLightboxChange?.(true);
  }, [onLightboxChange]);

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
    onLightboxChange?.(false);
  }, [onLightboxChange]);

  const goPrev = useCallback(() => {
    setActiveSlideIdx((prev) => (prev - 1 + MARS_WINDOW_SLIDES.length) % MARS_WINDOW_SLIDES.length);
  }, []);

  const goNext = useCallback(() => {
    setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length);
  }, []);

  // Snap smoothly to the active task's matching station room, cockpit window, or Mars landscape
  useEffect(() => {
    const idx = MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista);
    if (idx >= 0) {
      setActiveSlideIdx(idx);
    }
  }, [vista]);

  // Smooth looping across all 20 high-res cockpit, interior & Mars views (pauses while inspecting fullscreen)
  useEffect(() => {
    if (isPaused || isLightboxOpen) return;
    const timer = window.setInterval(() => {
      setActiveSlideIdx((prev) => (prev + 1) % MARS_WINDOW_SLIDES.length);
    }, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPaused, isLightboxOpen]);

  // Subtle perimeter highlight on answers (zero dots/circles, never blocks the image)
  useEffect(() => {
    if (!effectTrigger) return;
    const tone = effectTrigger.type === 'alert' ? 'alert' : 'success';
    setEdgeFeedback(tone);
    const id = window.setTimeout(() => setEdgeFeedback('none'), 850);
    return () => window.clearTimeout(id);
  }, [effectTrigger]);

  // Lock page scroll + enable Escape / ArrowLeft / ArrowRight when fullscreen lightbox is open
  useEffect(() => {
    if (!isLightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isLightboxOpen, closeLightbox, goPrev, goNext]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX > 0) goPrev();
      else goNext();
    }
  };

  const currentSlide = MARS_WINDOW_SLIDES[activeSlideIdx] || MARS_WINDOW_SLIDES[0];

  // Render fullscreen portal directly into document.body so it sits cleanly ABOVE app headers & bottom nav bars
  const fullscreenLightbox =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence>
            {isLightboxOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                role="dialog"
                aria-modal="true"
                aria-label={`Fullscreen Mars photo: ${currentSlide.labelEn}`}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-black overflow-hidden select-none"
              >
                {/* FULL-SCALE, FULL-WIDTH & FULL-HEIGHT HIGH-RES PHOTOGRAPH */}
                <div className="relative h-full w-full flex items-center justify-center bg-black">
                  <motion.img
                    key={`${currentSlide.id}_${fillMode}`}
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0.45 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.22 }}
                    className={cn(
                      'w-full h-full select-none',
                      fillMode === 'cover' ? 'object-cover object-center' : 'object-contain object-center'
                    )}
                  />
                </div>

                {/* TOP-LEFT SUBTLE CAPTION + TOP-RIGHT ALWAYS-VISIBLE X CLOSE BUTTON */}
                <div
                  className="pointer-events-none fixed left-0 right-0 top-0 z-20 flex items-start justify-between gap-3 bg-gradient-to-b from-black/75 via-black/35 to-transparent px-4 pb-8 sm:px-6"
                  style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}
                >
                  <div className="pointer-events-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-sm drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] min-w-0">
                    <span className="font-bold text-white whitespace-nowrap">
                      {currentSlide.labelZh}
                    </span>
                    <span className="text-slate-200 whitespace-nowrap">
                      {currentSlide.labelEn}
                    </span>
                    <span className="hidden sm:inline text-slate-400" aria-hidden="true">·</span>
                    <span className="hidden sm:inline font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      {currentSlide.meta}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums whitespace-nowrap">
                      {activeSlideIdx + 1} / {MARS_WINDOW_SLIDES.length}
                    </span>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setFillMode((m) => (m === 'cover' ? 'contain' : 'cover'))}
                      aria-label={fillMode === 'cover' ? 'Fit whole photo' : 'Fill full screen'}
                      className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/25 bg-black/70 hover:bg-black/90 px-3.5 text-xs font-semibold text-white backdrop-blur-md transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {fillMode === 'cover' ? (
                        <>
                          <Minimize2 className="h-4 w-4 text-cyan-300" />
                          <span>Fit</span>
                        </>
                      ) : (
                        <>
                          <Maximize2 className="h-4 w-4 text-cyan-300" />
                          <span>Fill</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={closeLightbox}
                      aria-label="Close fullscreen photo"
                      className="inline-flex h-11 w-11 sm:w-auto sm:px-4 items-center justify-center gap-1.5 rounded-full border border-white/35 bg-black/80 hover:bg-white hover:text-slate-950 text-white shadow-xl backdrop-blur-md transition-colors cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                      <span className="hidden sm:inline text-xs font-bold">Close</span>
                    </button>
                  </div>
                </div>

                {/* LEFT & RIGHT FULLSCREEN NAVIGATION ARROWS */}
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="fixed left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/25 bg-black/65 hover:bg-black/90 text-white backdrop-blur-md transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="fixed right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 inline-flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-white/25 bg-black/65 hover:bg-black/90 text-white backdrop-blur-md transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>

                {/* BOTTOM THUMBNAIL FILMSTRIP (BROWSE ALL 20 PHOTOS) */}
                <div
                  className="fixed bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pt-6 sm:px-6"
                  style={{ paddingBottom: 'max(0.85rem, env(safe-area-inset-bottom))' }}
                >
                  <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {MARS_WINDOW_SLIDES.map((slide, idx) => {
                      const isSelected = idx === activeSlideIdx;
                      return (
                        <button
                          key={`thumb_${slide.id}`}
                          type="button"
                          onClick={() => setActiveSlideIdx(idx)}
                          title={`${slide.labelZh} · ${slide.labelEn}`}
                          className={cn(
                            'relative h-12 w-20 sm:h-14 sm:w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all cursor-pointer',
                            isSelected
                              ? 'border-cyan-400 ring-2 ring-cyan-400/40 opacity-100 scale-[1.03]'
                              : 'border-white/20 opacity-65 hover:opacity-100 hover:border-white/50'
                          )}
                        >
                          <img
                            src={slide.src}
                            alt={slide.labelEn}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <div
      className={cn('w-full', className)}
      data-flight-mode={flightMode}
      data-hull={hullPct}
    >
      {/* ================================================================== */}
      {/* 100% UNOBSTRUCTED FULL-WIDTH MARS / COCKPIT PHOTOGRAPH             */}
      {/* Tap anywhere on the photo to open true full-screen viewer          */}
      {/* ================================================================== */}
      <button
        type="button"
        onClick={openLightbox}
        aria-label={`Enlarge photo: ${currentSlide.labelEn} (${currentSlide.labelZh})`}
        className="group relative block w-full aspect-[16/10] sm:aspect-[16/9] max-h-[540px] overflow-hidden bg-[#080A0F] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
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
                transition: 'opacity 1400ms ease-in-out',
              }}
            />
          );
        })}

        {/* Subtle Perimeter Answer Highlight Only (Zero Obstruction) */}
        {edgeFeedback !== 'none' && (
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-500"
            style={{
              boxShadow:
                edgeFeedback === 'alert'
                  ? 'inset 0 0 36px rgba(225, 29, 72, 0.45)'
                  : 'inset 0 0 32px rgba(16, 185, 129, 0.3)',
            }}
          />
        )}
      </button>

      {/* ================================================================== */}
      {/* BELOW-PHOTO GALLERY CAPTION & CONTROLS BAR (OUTSIDE THE IMAGE!)    */}
      {/* ================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-b border-slate-800/90 bg-[#0A0E17] px-4 py-2.5 sm:px-6">
        {/* Clean Unboxed Scene Metadata */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs min-w-0">
          {sectorCode && (
            <>
              <span className="font-mono font-semibold text-amber-300 whitespace-nowrap">
                {sectorCode}
              </span>
              <span className="text-slate-600" aria-hidden="true">/</span>
            </>
          )}
          {missionTitleZh && (
            <>
              <span className="font-semibold text-slate-200 whitespace-nowrap">
                {missionTitleZh}
              </span>
              <span className="text-slate-600" aria-hidden="true">·</span>
            </>
          )}
          <span className="font-semibold text-white whitespace-nowrap">
            {currentSlide.labelZh}
          </span>
          <span className="text-slate-400 whitespace-nowrap">{currentSlide.labelEn}</span>
          <span className="hidden md:inline text-slate-600" aria-hidden="true">·</span>
          <span className="hidden md:inline font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
            {currentSlide.meta}
          </span>
          <span className="text-slate-600" aria-hidden="true">·</span>
          <span className="font-mono text-[11px] text-cyan-300 tabular-nums whitespace-nowrap">
            {activeSlideIdx + 1}/{MARS_WINDOW_SLIDES.length}
          </span>
        </div>

        {/* Clean Single-Line Photo Controls (Prev / Next / Loop / Fullscreen) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous Mars photo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next Mars photo"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/90 bg-slate-900 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-pressed={!isPaused}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer',
              !isPaused
                ? 'border-slate-700/90 bg-slate-900 hover:bg-slate-800 text-slate-200'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
            )}
          >
            {isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span>{isPaused ? 'Loop Off' : 'Loop On'}</span>
          </button>

          <button
            type="button"
            onClick={openLightbox}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 text-xs font-medium text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Fullscreen</span>
          </button>
        </div>
      </div>

      {fullscreenLightbox}
    </div>
  );
};

export default SpaceCockpitViewport;

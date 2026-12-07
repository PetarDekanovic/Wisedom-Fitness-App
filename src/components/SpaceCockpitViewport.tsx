import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
  Pause,
  Play,
} from 'lucide-react';
import marsDawnImg from '../assets/images/mars_window_dawn_1796669158451.jpg';
import marsMiddayImg from '../assets/images/mars_window_midday_1796669160466.jpg';
import marsDustImg from '../assets/images/mars_window_dust_1796669161216.jpg';
import marsSunsetImg from '../assets/images/mars_window_sunset_1796669161477.jpg';
import marsCryoImg from '../assets/images/mars_interior_cryo_1796671105168.jpg';
import marsGalleyImg from '../assets/images/mars_interior_galley_1796671106896.jpg';
import marsGreenhouseImg from '../assets/images/mars_interior_greenhouse_1796671107728.jpg';
import marsLivingImg from '../assets/images/mars_interior_living_1796671110018.jpg';
import marsOlympusImg from '../assets/images/mars_vista_olympus_1796676293908.jpg';
import marsCanyonStarsImg from '../assets/images/mars_vista_canyon_stars_1796676294929.jpg';
import marsRoverRidgeImg from '../assets/images/mars_vista_rover_ridge_1796676296325.jpg';
import marsIceCraterImg from '../assets/images/mars_vista_ice_crater_1796676296338.jpg';
import marsAirlockImg from '../assets/images/mars_interior_airlock_1796676297155.jpg';
import marsCommandImg from '../assets/images/mars_interior_command_1796676298019.jpg';
import { cn } from '../lib/utils';

export type SpaceVistaKind =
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
    meta: '20°C · Station Interior',
  },
  {
    id: 'interior_galley',
    src: marsGalleyImg,
    alt: 'Photorealistic interior of Ares-9 Mars station kitchen galley with microwave, water dispenser, and porthole to Mars',
    labelEn: 'Station Kitchen',
    labelZh: '基地厨房',
    isExterior: false,
    meta: '21°C · Station Interior',
  },
  {
    id: 'interior_greenhouse',
    src: marsGreenhouseImg,
    alt: 'Photorealistic interior of Ares-9 Mars hydroponic greenhouse with fresh tomatoes and herbs beneath red Martian cliffs',
    labelEn: 'Greenhouse Dome',
    labelZh: '火星温室',
    isExterior: false,
    meta: '23°C · Station Interior',
  },
  {
    id: 'interior_living',
    src: marsLivingImg,
    alt: 'Photorealistic interior of Ares-9 observation lounge desk overlooking the rust-red Martian canyon at sunset',
    labelEn: 'Window Lounge',
    labelZh: '观景客厅',
    isExterior: false,
    meta: '21°C · Station Interior',
  },
  {
    id: 'interior_airlock',
    src: marsAirlockImg,
    alt: 'Photorealistic interior of Ares-9 Mars station EVA airlock with white spacesuits and a round porthole to the Martian desert',
    labelEn: 'EVA Airlock',
    labelZh: '出舱气闸',
    isExterior: false,
    meta: '18°C · Station Interior',
  },
  {
    id: 'interior_command',
    src: marsCommandImg,
    alt: 'Photorealistic interior of Ares-9 Mars station command lounge with panoramic window overlooking red Martian mountains',
    labelEn: 'Command Deck',
    labelZh: '基地指挥舱',
    isExterior: false,
    meta: '21°C · Station Interior',
  },
  {
    id: 'mars_dawn',
    src: marsDawnImg,
    alt: 'Photorealistic Mars landscape at dawn across rust-red mesas and distant research dome',
    labelEn: 'Mars Dawn',
    labelZh: '火星黎明',
    isExterior: true,
    meta: '-68°C · Mars Surface',
  },
  {
    id: 'mars_midday',
    src: marsMiddayImg,
    alt: 'Photorealistic midday view across sunlit red Martian crater plains and canyon cliffs',
    labelEn: 'Mars Midday',
    labelZh: '火星正午',
    isExterior: true,
    meta: '-19°C · Mars Surface',
  },
  {
    id: 'mars_olympus',
    src: marsOlympusImg,
    alt: 'Photorealistic golden sunrise over Olympus Mons volcanic escarpment and rust-red Martian sand ripples',
    labelEn: 'Olympus Cliffs',
    labelZh: '奥林匹斯山',
    isExterior: true,
    meta: '-41°C · Mars Surface',
  },
  {
    id: 'mars_rover_ridge',
    src: marsRoverRidgeImg,
    alt: 'Photorealistic six-wheel Mars rover parked on a rust-red rocky canyon ridge overlooking layered mesas',
    labelEn: 'Rover Ridge',
    labelZh: '火星车山脊',
    isExterior: true,
    meta: '-24°C · Mars Surface',
  },
  {
    id: 'mars_ice_crater',
    src: marsIceCraterImg,
    alt: 'Photorealistic sunlit Martian polar crater with shimmering white water-ice frost along dark basalt cliffs',
    labelEn: 'Polar Ice Crater',
    labelZh: '极地冰陨石坑',
    isExterior: true,
    meta: '-82°C · Mars Surface',
  },
  {
    id: 'mars_dust',
    src: marsDustImg,
    alt: 'Photorealistic afternoon golden-amber Martian dust breeze drifting across red ridges',
    labelEn: 'Golden Dust',
    labelZh: '火星沙尘',
    isExterior: true,
    meta: '-34°C · Mars Surface',
  },
  {
    id: 'mars_sunset',
    src: marsSunsetImg,
    alt: 'Photorealistic rare blue Martian sunset glowing behind dark rust-red canyon ridges',
    labelEn: 'Blue Sunset',
    labelZh: '火星蓝日落',
    isExterior: true,
    meta: '-74°C · Mars Surface',
  },
  {
    id: 'mars_canyon_stars',
    src: marsCanyonStarsImg,
    alt: 'Photorealistic Valles Marineris grand Martian canyon beneath the starry Milky Way sky and moon Phobos',
    labelEn: 'Canyon Starlight',
    labelZh: '火星星空峡谷',
    isExterior: true,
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
  const [edgeFeedback, setEdgeFeedback] = useState<'none' | 'alert' | 'success'>('none');

  const openLightbox = useCallback(() => {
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

  // Snap smoothly to the active task's matching station room or Mars landscape
  useEffect(() => {
    const idx = MARS_WINDOW_SLIDES.findIndex((s) => s.id === vista);
    if (idx >= 0) {
      setActiveSlideIdx(idx);
    }
  }, [vista]);

  // Smooth looping across all 14 interior & Mars surface photos (pauses while inspecting lightbox)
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

  // Keyboard navigation while enlarged lightbox is open
  useEffect(() => {
    if (!isLightboxOpen) return;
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
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isLightboxOpen, closeLightbox, goPrev, goNext]);

  const currentSlide = MARS_WINDOW_SLIDES[activeSlideIdx] || MARS_WINDOW_SLIDES[0];

  return (
    <div
      className={cn('w-full', className)}
      data-flight-mode={flightMode}
      data-hull={hullPct}
    >
      {/* ================================================================== */}
      {/* 100% UNOBSTRUCTED MARS PHOTOGRAPH (ZERO TEXT, ZERO OVERLAY BOXES)  */}
      {/* Click anywhere on the photo to enlarge fullscreen                  */}
      {/* ================================================================== */}
      <button
        type="button"
        onClick={openLightbox}
        aria-label={`Enlarge photo: ${currentSlide.labelEn} (${currentSlide.labelZh})`}
        className="group relative block w-full h-[250px] sm:h-[380px] lg:h-[470px] overflow-hidden bg-[#080A0F] cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        {MARS_WINDOW_SLIDES.map((slide, idx) => {
          const isCurrent = idx === activeSlideIdx;
          return (
            <img
              key={slide.id}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover select-none transition-transform duration-500 group-hover:scale-[1.015]"
              style={{
                opacity: isCurrent ? 1 : 0,
                transition: 'opacity 1400ms ease-in-out, transform 500ms ease-out',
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

        {/* Clean Single-Line Photo Controls (Prev / Next / Loop / Enlarge) */}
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
            <span>Enlarge</span>
          </button>
        </div>
      </div>

      {/* ================================================================== */}
      {/* FULLSCREEN ENLARGED PHOTO LIGHTBOX (BROWSE ALL 14 MARS PHOTOS)     */}
      {/* ================================================================== */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeLightbox}
            role="dialog"
            aria-modal="true"
            aria-label={`Enlarged photo viewer: ${currentSlide.labelEn}`}
            className="fixed inset-0 z-[150] flex flex-col bg-black/95 backdrop-blur-md"
          >
            {/* Top Header Bar (Outside the Enlarged Image) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-between gap-3 border-b border-slate-800/80 px-4 py-3 sm:px-6"
            >
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 min-w-0">
                <span className="text-sm sm:text-base font-bold text-white whitespace-nowrap">
                  {currentSlide.labelZh}
                </span>
                <span className="text-sm text-slate-300 whitespace-nowrap">
                  {currentSlide.labelEn}
                </span>
                <span className="hidden sm:inline text-slate-600" aria-hidden="true">·</span>
                <span className="hidden sm:inline font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                  {currentSlide.meta}
                </span>
                <span className="text-slate-600" aria-hidden="true">·</span>
                <span className="font-mono text-xs text-cyan-300 tabular-nums whitespace-nowrap">
                  {activeSlideIdx + 1} / {MARS_WINDOW_SLIDES.length}
                </span>
              </div>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close enlarged photo"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>Close</span>
              </button>
            </div>

            {/* Main Unobstructed Full-Resolution Image Stage */}
            <div className="relative flex-1 flex items-center justify-center p-3 sm:p-6 min-h-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous photo"
                className="z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/70 hover:bg-slate-800 text-white transition-colors cursor-pointer mr-2 sm:mr-4"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex-1 flex items-center justify-center h-full max-w-6xl min-w-0"
              >
                <motion.img
                  key={currentSlide.id}
                  src={currentSlide.src}
                  alt={currentSlide.alt}
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0.35, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2 }}
                  className="max-h-[72vh] max-w-full w-auto h-auto object-contain rounded-xl shadow-2xl select-none"
                />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next photo"
                className="z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/70 hover:bg-slate-800 text-white transition-colors cursor-pointer ml-2 sm:ml-4"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom Filmstrip Thumbnails (Browse All 14 Mars & Station Photos) */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="border-t border-slate-800/80 bg-[#070A11] px-4 py-3 sm:px-6"
            >
              <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto pb-1">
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
                          ? 'border-cyan-400 ring-1 ring-cyan-400/50 opacity-100'
                          : 'border-slate-800 opacity-55 hover:opacity-90 hover:border-slate-600'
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
      </AnimatePresence>
    </div>
  );
};

export default SpaceCockpitViewport;

import wizardPortrait from '../assets/images/hero_class_wizard_1796325841442.jpg';
import paladinPortrait from '../assets/images/hero_class_paladin_1796325840898.jpg';
import barbarianPortrait from '../assets/images/hero_class_barbarian_1796325842797.jpg';
import archerPortrait from '../assets/images/hero_class_archer_1796325844812.jpg';

export type HeroClassId = 'wizard' | 'paladin' | 'barbarian' | 'archer';

export interface HeroClassMeta {
  id: HeroClassId;
  nameEn: string;
  nameSr: string;
  archetypeSr: string;
  mottoSr: string;
  portrait: string;
  /** Subtle scale to keep framing edge-to-edge */
  portraitScaleClass: string;
  accentHex: string;
  barGradientClass: string;
  ringClass: string;
  badgeBgClass: string;
  badgeTextClass: string;
  cardGlowClass: string;
  selectedCardClass: string;
}

export const HERO_CLASSES: Record<HeroClassId, HeroClassMeta> = {
  wizard: {
    id: 'wizard',
    nameEn: 'Wizard',
    nameSr: 'Čarobnjak',
    archetypeSr: 'Majstor Arkane Memorije',
    mottoSr: 'Znanje je najmoćnija čarolija uma.',
    portrait: wizardPortrait,
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#6366f1',
    barGradientClass: 'from-indigo-500 via-violet-500 to-sky-400',
    ringClass: 'ring-indigo-500/70 border-indigo-400/70',
    badgeBgClass: 'bg-indigo-500/15 border-indigo-500/35',
    badgeTextClass: 'text-indigo-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(99,102,241,0.22)]',
    selectedCardClass: 'border-indigo-400 bg-indigo-500/20 ring-2 ring-indigo-400/50',
  },
  paladin: {
    id: 'paladin',
    nameEn: 'Paladin',
    nameSr: 'Paladin',
    archetypeSr: 'Čuvar Discipline i Svetla',
    mottoSr: 'Postojanost svakog dana kuje nepobediv duh.',
    portrait: paladinPortrait,
    portraitScaleClass: 'scale-[1.15]',
    accentHex: '#f59e0b',
    barGradientClass: 'from-amber-500 via-yellow-400 to-orange-400',
    ringClass: 'ring-amber-400/70 border-amber-400/70',
    badgeBgClass: 'bg-amber-500/15 border-amber-500/35',
    badgeTextClass: 'text-amber-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(245,158,11,0.22)]',
    selectedCardClass: 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400/50',
  },
  barbarian: {
    id: 'barbarian',
    nameEn: 'Barbarian Warrior',
    nameSr: 'Varvarin Ratnik',
    archetypeSr: 'Nezaustavljivi Borac Fokusa',
    mottoSr: 'Brzina, snaga i čelična volja u svakom duelu.',
    portrait: barbarianPortrait,
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#ef4444',
    barGradientClass: 'from-red-600 via-orange-500 to-amber-400',
    ringClass: 'ring-red-500/70 border-red-400/70',
    badgeBgClass: 'bg-red-500/15 border-red-500/35',
    badgeTextClass: 'text-red-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(239,68,68,0.24)]',
    selectedCardClass: 'border-red-400 bg-red-500/20 ring-2 ring-red-400/50',
  },
  archer: {
    id: 'archer',
    nameEn: 'Archer',
    nameSr: 'Strelac',
    archetypeSr: 'Lovac Preciznog Znanja',
    mottoSr: 'Jedna reč, jedan hitac — bez promašaja.',
    portrait: archerPortrait,
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#10b981',
    barGradientClass: 'from-emerald-500 via-teal-400 to-cyan-400',
    ringClass: 'ring-emerald-400/70 border-emerald-400/70',
    badgeBgClass: 'bg-emerald-500/15 border-emerald-500/35',
    badgeTextClass: 'text-emerald-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(16,185,129,0.22)]',
    selectedCardClass: 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-400/50',
  },
};

export const HERO_CLASS_LIST: HeroClassMeta[] = [
  HERO_CLASSES.wizard,
  HERO_CLASSES.paladin,
  HERO_CLASSES.barbarian,
  HERO_CLASSES.archer,
];

export interface HeroLevelInfo {
  level: number;
  tierTitleEn: 'Seeker' | 'Student' | 'Scholar' | 'Champion' | 'Sage';
  tierTitleSr: string;
  learnedWords: number;
  currentLevelStart: number;
  nextLevelTarget: number;
  wordsInCurrentLevel: number;
  wordsNeededForNextLevel: number;
  remainingToNextLevel: number;
  levelProgressPct: number;
}

/**
 * Computes hero level strictly from learned words count.
 * Level 1: 0-4 words (needs 5 -> Lv 2)
 * Level 2: 5-11 words (needs 7 -> Lv 3)
 * Level 3: 12-20 words (needs 9 -> Lv 4)
 * Step increases by +2 per level, capped at 25 words per level so progression remains steady even past 500+ words.
 */
export function calculateHeroLevel(learnedWordsRaw: number): HeroLevelInfo {
  const learnedWords = Math.max(0, Math.floor(learnedWordsRaw || 0));
  let level = 1;
  let currentLevelStart = 0;

  while (true) {
    const step = Math.min(25, 5 + (level - 1) * 2);
    const nextTarget = currentLevelStart + step;
    if (learnedWords < nextTarget) {
      const wordsInCurrentLevel = learnedWords - currentLevelStart;
      const remainingToNextLevel = nextTarget - learnedWords;
      const levelProgressPct = Math.min(100, Math.max(0, Math.round((wordsInCurrentLevel / step) * 100)));

      let tierTitleEn: HeroLevelInfo['tierTitleEn'] = 'Seeker';
      let tierTitleSr = 'Tragač';
      if (level >= 25) {
        tierTitleEn = 'Sage';
        tierTitleSr = 'Mudrac';
      } else if (level >= 15) {
        tierTitleEn = 'Champion';
        tierTitleSr = 'Šampion';
      } else if (level >= 8) {
        tierTitleEn = 'Scholar';
        tierTitleSr = 'Učenjak';
      } else if (level >= 4) {
        tierTitleEn = 'Student';
        tierTitleSr = 'Učenik';
      }

      return {
        level,
        tierTitleEn,
        tierTitleSr,
        learnedWords,
        currentLevelStart,
        nextLevelTarget: nextTarget,
        wordsInCurrentLevel,
        wordsNeededForNextLevel: step,
        remainingToNextLevel,
        levelProgressPct,
      };
    }
    currentLevelStart = nextTarget;
    level += 1;
  }
}

const STORAGE_HERO_CLASS_KEY = 'wisefit_rpg_hero_class_v1';
const STORAGE_BATTLE_TAG_KEY = 'wisefit_rpg_battle_tag_v1';
const STORAGE_SFX_MUTED_KEY = 'wisefit_rpg_sfx_muted_v1';

export function getStoredHeroClass(): HeroClassId {
  try {
    const raw = localStorage.getItem(STORAGE_HERO_CLASS_KEY) as HeroClassId | null;
    if (raw && HERO_CLASSES[raw]) return raw;
  } catch {
    // ignore storage errors
  }
  return 'paladin';
}

export function saveStoredHeroClass(classId: HeroClassId): void {
  try {
    localStorage.setItem(STORAGE_HERO_CLASS_KEY, classId);
  } catch {
    // ignore
  }
}

export function getStoredBattleTag(fallbackName?: string): string {
  try {
    const stored = localStorage.getItem(STORAGE_BATTLE_TAG_KEY);
    if (stored && stored.trim().length > 0) return stored.trim();
  } catch {
    // ignore
  }
  if (fallbackName && fallbackName.trim().length > 0) {
    return fallbackName.trim().slice(0, 20);
  }
  return 'Seeker';
}

export function saveStoredBattleTag(tag: string): void {
  try {
    const cleaned = tag.trim().slice(0, 20);
    if (cleaned) {
      localStorage.setItem(STORAGE_BATTLE_TAG_KEY, cleaned);
    }
  } catch {
    // ignore
  }
}

export function getRpgSfxMuted(): boolean {
  try {
    return localStorage.getItem(STORAGE_SFX_MUTED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setRpgSfxMuted(muted: boolean): void {
  try {
    localStorage.setItem(STORAGE_SFX_MUTED_KEY, muted ? 'true' : 'false');
  } catch {
    // ignore
  }
}

export type RpgSfxType = 'match' | 'steal' | 'error' | 'levelup' | 'victory' | 'defeat' | 'countdown';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playRpgSfx(type: RpgSfxType): void {
  if (getRpgSfxMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (
    freq: number,
    startOffset: number,
    duration: number,
    wave: OscillatorType = 'triangle',
    gainPeak = 0.08
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  switch (type) {
    case 'match':
      playTone(523.25, 0, 0.12, 'triangle', 0.09);
      playTone(659.25, 0.07, 0.16, 'triangle', 0.09);
      break;
    case 'steal':
      playTone(349.23, 0, 0.12, 'sawtooth', 0.05);
      playTone(293.66, 0.08, 0.18, 'sawtooth', 0.045);
      break;
    case 'error':
      playTone(210, 0, 0.14, 'sawtooth', 0.055);
      playTone(175, 0.09, 0.16, 'sawtooth', 0.05);
      break;
    case 'countdown':
      playTone(440, 0, 0.1, 'sine', 0.07);
      break;
    case 'levelup':
      playTone(440, 0, 0.14, 'triangle', 0.09);
      playTone(554.37, 0.1, 0.14, 'triangle', 0.09);
      playTone(659.25, 0.2, 0.18, 'triangle', 0.1);
      playTone(880, 0.32, 0.35, 'triangle', 0.11);
      break;
    case 'victory':
      playTone(523.25, 0, 0.14, 'triangle', 0.1);
      playTone(659.25, 0.11, 0.14, 'triangle', 0.1);
      playTone(783.99, 0.22, 0.16, 'triangle', 0.11);
      playTone(1046.5, 0.34, 0.42, 'triangle', 0.12);
      break;
    case 'defeat':
      playTone(392.0, 0, 0.18, 'triangle', 0.07);
      playTone(349.23, 0.16, 0.2, 'triangle', 0.07);
      playTone(311.13, 0.34, 0.36, 'triangle', 0.06);
      break;
  }
}

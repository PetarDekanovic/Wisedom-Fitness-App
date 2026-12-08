import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import captainPortraitFemale from '../assets/images/starfleet_captain_1796501196306.jpg';
import sciencePortraitFemale from '../assets/images/starfleet_science_1796501196845.jpg';
import tacticalPortraitFemale from '../assets/images/starfleet_tactical_1796501197631.jpg';
import engineerPortraitFemale from '../assets/images/starfleet_engineer_1796501199844.jpg';
import captainPortraitMale from '../assets/images/starfleet_captain_male_1796502500556.jpg';
import sciencePortraitMale from '../assets/images/starfleet_science_male_1796502502347.jpg';
import tacticalPortraitMale from '../assets/images/starfleet_tactical_male_1796502502928.jpg';
import engineerPortraitMale from '../assets/images/starfleet_engineer_male_1796502503999.jpg';

// Preserve internal keys so existing Firestore profiles and PvP rooms remain 100% compatible
export type HeroClassId = 'wizard' | 'paladin' | 'barbarian' | 'archer' | 'counselor';
export type OfficerGender = 'male' | 'female';
const PSYCHOLOGIST_PORTRAIT_URL = '/assets/aistudio/image_27647359.png';

export interface HeroClassMeta {
  id: HeroClassId;
  nameEn: string;
  nameSr: string;
  nameZh: string;
  pinyinZh: string;
  divisionEn: string;
  archetypeSr: string;
  mottoSr: string;
  bridgePerkEn: string;
  bridgePerkSr: string;
  femaleTeamOnly?: boolean;
  portrait: string;
  portraits: {
    male: string;
    female: string;
  };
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
  paladin: {
    id: 'paladin',
    nameEn: 'Command Captain',
    nameSr: 'Kapetan Komande',
    nameZh: '舰长',
    pinyinZh: 'Jiànzhǎng',
    divisionEn: 'Command Division · Gold',
    archetypeSr: 'Komandant Zvezdanog Broda',
    mottoSr: 'Smirena komanda i disciplina vode brod kroz svaku nepoznanicu.',
    bridgePerkEn: '+10% mission command score & diplomatic HQ options',
    bridgePerkSr: '+10% poena za komandne odluke i diplomatske poruke',
    portrait: captainPortraitMale,
    portraits: {
      male: captainPortraitMale,
      female: captainPortraitFemale,
    },
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#f59e0b',
    barGradientClass: 'from-amber-500 via-yellow-400 to-orange-400',
    ringClass: 'ring-amber-400/70 border-amber-400/70',
    badgeBgClass: 'bg-amber-500/15 border-amber-500/35',
    badgeTextClass: 'text-amber-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(245,158,11,0.20)]',
    selectedCardClass: 'border-amber-400 bg-amber-500/20 ring-2 ring-amber-400/50',
  },
  wizard: {
    id: 'wizard',
    nameEn: 'Science Officer',
    nameSr: 'Oficir za Nauku',
    nameZh: '科学官',
    pinyinZh: 'Kēxuéguān',
    divisionEn: 'Sciences Division · Cobalt',
    archetypeSr: 'Analitičar Astrometrije i Jezika',
    mottoSr: 'Logika, radoznalost i znanje jezika otključavaju duboki svemir.',
    bridgePerkEn: 'Free PAL linguistic scan hint once per mission sector',
    bridgePerkSr: 'Besplatan PAL lingvistički skener u svakom sektoru',
    portrait: sciencePortraitMale,
    portraits: {
      male: sciencePortraitMale,
      female: sciencePortraitFemale,
    },
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#0ea5e9',
    barGradientClass: 'from-sky-500 via-cyan-400 to-blue-400',
    ringClass: 'ring-sky-400/70 border-sky-400/70',
    badgeBgClass: 'bg-sky-500/15 border-sky-500/35',
    badgeTextClass: 'text-sky-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(14,165,233,0.22)]',
    selectedCardClass: 'border-sky-400 bg-sky-500/20 ring-2 ring-sky-400/50',
  },
  barbarian: {
    id: 'barbarian',
    nameEn: 'Tactical Officer',
    nameSr: 'Taktički Oficir',
    nameZh: '战术官',
    pinyinZh: 'Zhànshùguān',
    divisionEn: 'Tactical Division · Crimson',
    archetypeSr: 'Štit Mosta i Brza Reakcija',
    mottoSr: 'Brzina, budnost i odlučna reakcija štite posadu u svakom duelu.',
    bridgePerkEn: 'Reduced hull damage (-35%) on misread dashboard alerts',
    bridgePerkSr: 'Smanjeno oštećenje trupa (-35%) pri pogrešnoj komandi',
    portrait: tacticalPortraitMale,
    portraits: {
      male: tacticalPortraitMale,
      female: tacticalPortraitFemale,
    },
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#ef4444',
    barGradientClass: 'from-red-600 via-rose-500 to-amber-500',
    ringClass: 'ring-red-500/70 border-red-400/70',
    badgeBgClass: 'bg-red-500/15 border-red-500/35',
    badgeTextClass: 'text-red-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(239,68,68,0.22)]',
    selectedCardClass: 'border-red-400 bg-red-500/20 ring-2 ring-red-400/50',
  },
  archer: {
    id: 'archer',
    nameEn: 'Chief Engineer',
    nameSr: 'Glavni Inženjer',
    nameZh: '轮机长',
    pinyinZh: 'Lúnjīzhǎng',
    divisionEn: 'Engineering Division · Teal',
    archetypeSr: 'Majstor Vorp Jezgra i Navigacije',
    mottoSr: 'Preciznost i miran fokus održavaju svaku misiju na pravom kursu.',
    bridgePerkEn: 'Bonus +6% Energy & Oxygen recovery after each sector jump',
    bridgePerkSr: 'Bonus +6% obnove energije i kiseonika posle svakog sektora',
    portrait: engineerPortraitMale,
    portraits: {
      male: engineerPortraitMale,
      female: engineerPortraitFemale,
    },
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#10b981',
    barGradientClass: 'from-emerald-500 via-teal-400 to-cyan-400',
    ringClass: 'ring-emerald-400/70 border-emerald-400/70',
    badgeBgClass: 'bg-emerald-500/15 border-emerald-500/35',
    badgeTextClass: 'text-emerald-400',
    cardGlowClass: 'shadow-[0_0_24px_rgba(16,185,129,0.22)]',
    selectedCardClass: 'border-emerald-400 bg-emerald-500/20 ring-2 ring-emerald-400/50',
  },
  counselor: {
    id: 'counselor',
    nameEn: 'Station Psychologist',
    nameSr: 'Psiholog Stanice',
    nameZh: '心理官',
    pinyinZh: 'Xīnlǐguān',
    divisionEn: 'Medical & Mind Division · Violet',
    archetypeSr: 'Psiholog i Filozofski Savetnik Posade',
    mottoSr: 'Stoička smirenost, Konfučijev red i drevna mudrost čuvaju ljudski um na Marsu.',
    bridgePerkEn: '+15% calm recovery & extra wisdom guidance during Mars crew discussions',
    bridgePerkSr: '+15% obnove smirenosti i filozofski saveti u razgovorima sa posadom',
    femaleTeamOnly: true,
    portrait: PSYCHOLOGIST_PORTRAIT_URL,
    portraits: {
      male: PSYCHOLOGIST_PORTRAIT_URL,
      female: PSYCHOLOGIST_PORTRAIT_URL,
    },
    portraitScaleClass: 'scale-[1.03]',
    accentHex: '#a855f7',
    barGradientClass: 'from-violet-500 via-fuchsia-400 to-rose-400',
    ringClass: 'ring-violet-400/70 border-violet-400/70',
    badgeBgClass: 'bg-violet-500/15 border-violet-500/35',
    badgeTextClass: 'text-violet-300',
    cardGlowClass: 'shadow-[0_0_24px_rgba(168,85,247,0.22)]',
    selectedCardClass: 'border-violet-400 bg-violet-500/20 ring-2 ring-violet-400/50',
  },
};

export const HERO_CLASS_LIST: HeroClassMeta[] = [
  HERO_CLASSES.paladin,
  HERO_CLASSES.wizard,
  HERO_CLASSES.barbarian,
  HERO_CLASSES.archer,
  HERO_CLASSES.counselor,
];

export function getOfficerPortrait(classId: HeroClassId, gender: OfficerGender = 'male'): string {
  const cls = HERO_CLASSES[classId] || HERO_CLASSES.paladin;
  return cls.portraits[gender] || cls.portrait;
}

export interface HeroLevelInfo {
  level: number;
  tierTitleEn: 'Cadet' | 'Ensign' | 'Lieutenant' | 'Commander' | 'Admiral';
  tierTitleSr: string;
  tierTitleZh: string;
  learnedWords: number;
  currentLevelStart: number;
  nextLevelTarget: number;
  wordsInCurrentLevel: number;
  wordsNeededForNextLevel: number;
  remainingToNextLevel: number;
  levelProgressPct: number;
}

/**
 * Computes Starfleet officer level strictly from learned words count.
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

      let tierTitleEn: HeroLevelInfo['tierTitleEn'] = 'Cadet';
      let tierTitleSr = 'Kadet';
      let tierTitleZh = '学员';
      if (level >= 25) {
        tierTitleEn = 'Admiral';
        tierTitleSr = 'Admiral';
        tierTitleZh = '上将';
      } else if (level >= 15) {
        tierTitleEn = 'Commander';
        tierTitleSr = 'Komandant';
        tierTitleZh = '指挥官';
      } else if (level >= 8) {
        tierTitleEn = 'Lieutenant';
        tierTitleSr = 'Poručnik';
        tierTitleZh = '中尉';
      } else if (level >= 4) {
        tierTitleEn = 'Ensign';
        tierTitleSr = 'Zastavnik';
        tierTitleZh = '少尉';
      }

      return {
        level,
        tierTitleEn,
        tierTitleSr,
        tierTitleZh,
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
const STORAGE_OFFICER_GENDER_KEY = 'wisefit_rpg_officer_gender_v1';
const STORAGE_BATTLE_TAG_KEY = 'wisefit_rpg_battle_tag_v1';
const STORAGE_SFX_MUTED_KEY = 'wisefit_rpg_sfx_muted_v1';
const STORAGE_ODYSSEY_PROGRESS_KEY = 'wisefit_space_odyssey_progress_v1';

enum ProgressFirestoreOp {
  GET = 'get',
  WRITE = 'write',
}

function logFirestoreProgressError(error: unknown, operationType: ProgressFirestoreOp, path: string): void {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
    },
  };
  console.error('[WiseFit Starfleet Sync] Firestore Error:', JSON.stringify(errInfo));
}

export function getStoredHeroClass(userId?: string): HeroClassId {
  try {
    if (userId) {
      const userRaw = localStorage.getItem(`${STORAGE_HERO_CLASS_KEY}_${userId}`) as HeroClassId | null;
      if (userRaw && HERO_CLASSES[userRaw]) return userRaw;
    }
    const raw = localStorage.getItem(STORAGE_HERO_CLASS_KEY) as HeroClassId | null;
    if (raw && HERO_CLASSES[raw]) return raw;
  } catch {
    // ignore storage errors
  }
  return 'paladin';
}

export function saveStoredHeroClass(classId: HeroClassId, userId?: string): void {
  try {
    localStorage.setItem(STORAGE_HERO_CLASS_KEY, classId);
    if (userId) {
      localStorage.setItem(`${STORAGE_HERO_CLASS_KEY}_${userId}`, classId);
    }
  } catch {
    // ignore
  }
}

export function getStoredOfficerGender(userId?: string): OfficerGender {
  try {
    if (userId) {
      const userRaw = localStorage.getItem(`${STORAGE_OFFICER_GENDER_KEY}_${userId}`);
      if (userRaw === 'male' || userRaw === 'female') return userRaw;
    }
    const raw = localStorage.getItem(STORAGE_OFFICER_GENDER_KEY);
    if (raw === 'male' || raw === 'female') return raw;
  } catch {
    // ignore
  }
  return 'male';
}

export function saveStoredOfficerGender(gender: OfficerGender, userId?: string): void {
  try {
    localStorage.setItem(STORAGE_OFFICER_GENDER_KEY, gender);
    if (userId) {
      localStorage.setItem(`${STORAGE_OFFICER_GENDER_KEY}_${userId}`, gender);
    }
  } catch {
    // ignore
  }
}

export function getStoredBattleTag(fallbackName?: string, userId?: string): string {
  try {
    if (userId) {
      const userStored = localStorage.getItem(`${STORAGE_BATTLE_TAG_KEY}_${userId}`);
      if (userStored && userStored.trim().length > 0) return userStored.trim().slice(0, 20);
    }
    const stored = localStorage.getItem(STORAGE_BATTLE_TAG_KEY);
    if (stored && stored.trim().length > 0) return stored.trim().slice(0, 20);
  } catch {
    // ignore
  }
  if (fallbackName && fallbackName.trim().length > 0) {
    return fallbackName.trim().slice(0, 20);
  }
  return 'Commander';
}

export function saveStoredBattleTag(tag: string, userId?: string): void {
  try {
    const cleaned = tag.trim().slice(0, 20);
    if (cleaned) {
      localStorage.setItem(STORAGE_BATTLE_TAG_KEY, cleaned);
      if (userId) {
        localStorage.setItem(`${STORAGE_BATTLE_TAG_KEY}_${userId}`, cleaned);
      }
    }
  } catch {
    // ignore
  }
}

export interface CloudHeroProfile {
  heroClass: HeroClassId;
  battleTag: string;
  officerGender: OfficerGender;
  updatedAt: string;
}

export async function loadCloudHeroProfile(userId: string): Promise<CloudHeroProfile | null> {
  const path = `users/${userId}/progress/rpg_hero`;
  try {
    const ref = doc(db, 'users', userId, 'progress', 'rpg_hero');
    const snap = await getDoc(ref);
    if (!snap.exists()) return null;
    const data = snap.data();
    const heroClass = (typeof data.heroClass === 'string' && HERO_CLASSES[data.heroClass as HeroClassId])
      ? (data.heroClass as HeroClassId)
      : 'paladin';
    const battleTag = typeof data.battleTag === 'string' && data.battleTag.trim().length > 0
      ? data.battleTag.trim().slice(0, 20)
      : 'Commander';
    const officerGender: OfficerGender =
      data.officerGender === 'female' || data.officerGender === 'male'
        ? data.officerGender
        : getStoredOfficerGender(userId);
    saveStoredHeroClass(heroClass, userId);
    saveStoredBattleTag(battleTag, userId);
    saveStoredOfficerGender(officerGender, userId);
    return {
      heroClass,
      battleTag,
      officerGender,
      updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : new Date().toISOString(),
    };
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.GET, path);
    return null;
  }
}

export async function saveCloudHeroProfile(
  userId: string,
  heroClass: HeroClassId,
  battleTag: string,
  officerGender?: OfficerGender
): Promise<void> {
  const cleanedTag = (battleTag || 'Commander').trim().slice(0, 20) || 'Commander';
  const resolvedGender: OfficerGender = officerGender || getStoredOfficerGender(userId);
  saveStoredHeroClass(heroClass, userId);
  saveStoredBattleTag(cleanedTag, userId);
  saveStoredOfficerGender(resolvedGender, userId);

  const path = `users/${userId}/progress/rpg_hero`;
  try {
    const ref = doc(db, 'users', userId, 'progress', 'rpg_hero');
    await setDoc(
      ref,
      {
        heroClass,
        battleTag: cleanedTag,
        officerGender: resolvedGender,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.WRITE, path);
  }
}

export function readLocalLanguageProgress(
  language: 'hebrew' | 'chinese',
  userId?: string
): { masteredIds: string[]; highScore: number } {
  const baseMasteredKey = language === 'hebrew' ? 'wf_hebrew_mastered' : 'wf_chinese_mastered';
  const baseScoreKey = language === 'hebrew' ? 'wf_hebrew_highscore' : 'wf_chinese_highscore';
  const mergedSet = new Set<string>();
  let maxScore = 0;

  const parseArray = (raw: string | null) => {
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === 'string' && id.trim().length > 0) mergedSet.add(id);
        }
      }
    } catch {
      // ignore corrupt storage
    }
  };

  try {
    parseArray(localStorage.getItem(baseMasteredKey));
    if (userId) {
      parseArray(localStorage.getItem(`${baseMasteredKey}_${userId}`));
    }
    const rawScore = localStorage.getItem(baseScoreKey);
    if (rawScore) maxScore = Math.max(maxScore, parseInt(rawScore, 10) || 0);
    if (userId) {
      const userScore = localStorage.getItem(`${baseScoreKey}_${userId}`);
      if (userScore) maxScore = Math.max(maxScore, parseInt(userScore, 10) || 0);
    }
  } catch {
    // ignore
  }

  return { masteredIds: Array.from(mergedSet), highScore: maxScore };
}

export function writeLocalLanguageProgress(
  language: 'hebrew' | 'chinese',
  masteredIds: string[],
  highScore: number,
  userId?: string
): void {
  const baseMasteredKey = language === 'hebrew' ? 'wf_hebrew_mastered' : 'wf_chinese_mastered';
  const baseScoreKey = language === 'hebrew' ? 'wf_hebrew_highscore' : 'wf_chinese_highscore';
  const deduped = Array.from(new Set(masteredIds.filter((id) => typeof id === 'string' && id.length > 0)));
  const safeScore = Math.max(0, Math.floor(highScore || 0));

  try {
    localStorage.setItem(baseMasteredKey, JSON.stringify(deduped));
    localStorage.setItem(baseScoreKey, String(safeScore));
    if (userId) {
      localStorage.setItem(`${baseMasteredKey}_${userId}`, JSON.stringify(deduped));
      localStorage.setItem(`${baseScoreKey}_${userId}`, String(safeScore));
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function syncLanguageProgressOnLogin(
  language: 'hebrew' | 'chinese',
  userId: string
): Promise<{ masteredIds: string[]; highScore: number }> {
  const local = readLocalLanguageProgress(language, userId);
  const path = `users/${userId}/progress/${language}`;

  try {
    const ref = doc(db, 'users', userId, 'progress', language);
    const snap = await getDoc(ref);
    const cloudData = snap.exists() ? snap.data() : null;
    const cloudMastered: string[] = Array.isArray(cloudData?.masteredIds)
      ? cloudData.masteredIds.filter((id: unknown): id is string => typeof id === 'string' && id.length > 0)
      : [];
    const cloudHighScore: number = typeof cloudData?.highScore === 'number' ? cloudData.highScore : 0;

    // Union merge: never lose words learned offline/locally OR in cloud!
    const mergedMastered = Array.from(new Set([...cloudMastered, ...local.masteredIds]));
    const mergedHighScore = Math.max(cloudHighScore, local.highScore);

    writeLocalLanguageProgress(language, mergedMastered, mergedHighScore, userId);

    const needsCloudPush =
      !snap.exists() ||
      mergedMastered.length > cloudMastered.length ||
      mergedHighScore > cloudHighScore ||
      typeof cloudData?.heroLevel !== 'number';

    if (needsCloudPush) {
      const levelInfo = calculateHeroLevel(mergedMastered.length);
      await setDoc(
        ref,
        {
          masteredIds: mergedMastered.slice(0, 5000),
          highScore: mergedHighScore,
          heroLevel: levelInfo.level,
          learnedCount: mergedMastered.length,
          lastUpdated: new Date().toISOString(),
        },
        { merge: true }
      );
    }

    return { masteredIds: mergedMastered, highScore: mergedHighScore };
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.GET, path);
    return local;
  }
}

export async function persistLanguageProgress(
  language: 'hebrew' | 'chinese',
  masteredIds: string[],
  highScore: number,
  userId?: string
): Promise<void> {
  const deduped = Array.from(new Set(masteredIds.filter((id) => typeof id === 'string' && id.length > 0))).slice(0, 5000);
  const safeScore = Math.max(0, Math.floor(highScore || 0));

  writeLocalLanguageProgress(language, deduped, safeScore, userId);

  if (!userId) return;

  const path = `users/${userId}/progress/${language}`;
  try {
    const levelInfo = calculateHeroLevel(deduped.length);
    const ref = doc(db, 'users', userId, 'progress', language);
    await setDoc(
      ref,
      {
        masteredIds: deduped,
        highScore: safeScore,
        heroLevel: levelInfo.level,
        learnedCount: deduped.length,
        lastUpdated: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.WRITE, path);
  }
}

// ============================================================================
// Space Odyssey Mission Progress Persistence (Dual Local + Firestore)
// ============================================================================

export interface SpaceOdysseyProgress {
  currentLevel: number;
  highestLevelUnlocked: number;
  completedMissionIds: string[];
  hull: number;
  energy: number;
  oxygen: number;
  score: number;
  masteredCommandIds: string[];
  readTransmissionIds: string[];
  unlockedChapterIds: string[];
  lastUpdated: string;
}

export const DEFAULT_ODYSSEY_PROGRESS: SpaceOdysseyProgress = {
  currentLevel: 1,
  highestLevelUnlocked: 1,
  completedMissionIds: [],
  hull: 100,
  energy: 100,
  oxygen: 100,
  score: 0,
  masteredCommandIds: [],
  readTransmissionIds: [],
  unlockedChapterIds: [],
  lastUpdated: new Date(0).toISOString(),
};

function sanitizeOdysseyProgress(raw: Partial<SpaceOdysseyProgress> | null | undefined): SpaceOdysseyProgress {
  const clamp = (val: unknown, min: number, max: number, fallback: number) => {
    const num = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
    return Math.min(max, Math.max(min, num));
  };
  const cleanList = (arr: unknown, maxLen: number): string[] => {
    if (!Array.isArray(arr)) return [];
    return Array.from(new Set(arr.filter((x): x is string => typeof x === 'string' && x.trim().length > 0))).slice(0, maxLen);
  };

  const highestLevelUnlocked = clamp(raw?.highestLevelUnlocked, 1, 99, 1);
  const currentLevel = clamp(raw?.currentLevel, 1, highestLevelUnlocked, 1);

  return {
    currentLevel,
    highestLevelUnlocked,
    completedMissionIds: cleanList(raw?.completedMissionIds, 200),
    hull: clamp(raw?.hull, 0, 100, 100),
    energy: clamp(raw?.energy, 0, 100, 100),
    oxygen: clamp(raw?.oxygen, 0, 100, 100),
    score: clamp(raw?.score, 0, 10000000, 0),
    masteredCommandIds: cleanList(raw?.masteredCommandIds, 500),
    readTransmissionIds: cleanList(raw?.readTransmissionIds, 200),
    unlockedChapterIds: cleanList(raw?.unlockedChapterIds, 100),
    lastUpdated: typeof raw?.lastUpdated === 'string' && raw.lastUpdated.length > 0 ? raw.lastUpdated.slice(0, 64) : new Date().toISOString(),
  };
}

export function readLocalOdysseyProgress(userId?: string): SpaceOdysseyProgress {
  try {
    const userRaw = userId ? localStorage.getItem(`${STORAGE_ODYSSEY_PROGRESS_KEY}_${userId}`) : null;
    const globalRaw = localStorage.getItem(STORAGE_ODYSSEY_PROGRESS_KEY);
    const chosen = userRaw || globalRaw;
    if (chosen) {
      return sanitizeOdysseyProgress(JSON.parse(chosen));
    }
  } catch {
    // ignore
  }
  return { ...DEFAULT_ODYSSEY_PROGRESS, lastUpdated: new Date().toISOString() };
}

export function writeLocalOdysseyProgress(progress: SpaceOdysseyProgress, userId?: string): void {
  const sanitized = sanitizeOdysseyProgress(progress);
  try {
    const serialized = JSON.stringify(sanitized);
    localStorage.setItem(STORAGE_ODYSSEY_PROGRESS_KEY, serialized);
    if (userId) {
      localStorage.setItem(`${STORAGE_ODYSSEY_PROGRESS_KEY}_${userId}`, serialized);
    }
  } catch {
    // ignore
  }
}

export async function syncOdysseyProgressOnLogin(userId: string): Promise<SpaceOdysseyProgress> {
  const local = readLocalOdysseyProgress(userId);
  const path = `users/${userId}/progress/space_odyssey`;
  try {
    const ref = doc(db, 'users', userId, 'progress', 'space_odyssey');
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, local, { merge: true });
      return local;
    }
    const cloud = sanitizeOdysseyProgress(snap.data() as Partial<SpaceOdysseyProgress>);
    const merged: SpaceOdysseyProgress = {
      currentLevel: Math.max(local.currentLevel, cloud.currentLevel),
      highestLevelUnlocked: Math.max(local.highestLevelUnlocked, cloud.highestLevelUnlocked),
      completedMissionIds: Array.from(new Set([...cloud.completedMissionIds, ...local.completedMissionIds])).slice(0, 200),
      hull: local.lastUpdated > cloud.lastUpdated ? local.hull : cloud.hull,
      energy: local.lastUpdated > cloud.lastUpdated ? local.energy : cloud.energy,
      oxygen: local.lastUpdated > cloud.lastUpdated ? local.oxygen : cloud.oxygen,
      score: Math.max(local.score, cloud.score),
      masteredCommandIds: Array.from(new Set([...cloud.masteredCommandIds, ...local.masteredCommandIds])).slice(0, 500),
      readTransmissionIds: Array.from(new Set([...cloud.readTransmissionIds, ...local.readTransmissionIds])).slice(0, 200),
      unlockedChapterIds: Array.from(new Set([...cloud.unlockedChapterIds, ...local.unlockedChapterIds])).slice(0, 100),
      lastUpdated: new Date().toISOString(),
    };
    writeLocalOdysseyProgress(merged, userId);

    if (
      merged.highestLevelUnlocked > cloud.highestLevelUnlocked ||
      merged.completedMissionIds.length > cloud.completedMissionIds.length ||
      merged.masteredCommandIds.length > cloud.masteredCommandIds.length ||
      merged.unlockedChapterIds.length > cloud.unlockedChapterIds.length ||
      merged.score > cloud.score
    ) {
      await setDoc(ref, merged, { merge: true });
    }
    return merged;
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.GET, path);
    return local;
  }
}

export async function persistOdysseyProgress(progress: SpaceOdysseyProgress, userId?: string): Promise<void> {
  const sanitized = sanitizeOdysseyProgress({ ...progress, lastUpdated: new Date().toISOString() });
  writeLocalOdysseyProgress(sanitized, userId);
  if (!userId) return;

  const path = `users/${userId}/progress/space_odyssey`;
  try {
    const ref = doc(db, 'users', userId, 'progress', 'space_odyssey');
    await setDoc(ref, sanitized, { merge: true });
  } catch (error) {
    logFirestoreProgressError(error, ProgressFirestoreOp.WRITE, path);
  }
}

// ============================================================================
// Synthesized Web Audio SFX (Quiz, PvP & Bridge Telemetry)
// ============================================================================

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

export type RpgSfxType =
  | 'match'
  | 'steal'
  | 'error'
  | 'levelup'
  | 'victory'
  | 'defeat'
  | 'countdown'
  | 'console'
  | 'pal_chime'
  | 'transmission'
  | 'warp'
  | 'alarm';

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
    case 'console':
      playTone(740, 0, 0.06, 'sine', 0.055);
      playTone(987.77, 0.04, 0.07, 'sine', 0.04);
      break;
    case 'pal_chime':
      playTone(392.0, 0, 0.22, 'sine', 0.065);
      playTone(523.25, 0.12, 0.28, 'sine', 0.06);
      break;
    case 'transmission':
      playTone(880, 0, 0.07, 'sine', 0.05);
      playTone(659.25, 0.09, 0.07, 'sine', 0.05);
      playTone(1046.5, 0.18, 0.16, 'sine', 0.06);
      break;
    case 'warp':
      playTone(220, 0, 0.18, 'sine', 0.07);
      playTone(330, 0.1, 0.2, 'triangle', 0.08);
      playTone(440, 0.2, 0.24, 'triangle', 0.09);
      playTone(659.25, 0.32, 0.42, 'sine', 0.09);
      break;
    case 'alarm':
      playTone(311.13, 0, 0.16, 'sawtooth', 0.055);
      playTone(233.08, 0.18, 0.22, 'sawtooth', 0.055);
      break;
  }
}

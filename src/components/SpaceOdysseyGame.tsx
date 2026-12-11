import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Radio,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Eye,
  EyeOff,
  Lock,
  Sparkles,
  X,
  Check,
  BookOpen,
  MessageSquare,
  GraduationCap,
  Languages,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  SpaceCockpitViewport,
  type CockpitFlightMode,
  type CockpitEffectTrigger,
} from './SpaceCockpitViewport';
import {
  MissionIntroModal,
  CrewBiographiesModal,
  CrewDialoguesModal,
} from './OdysseyStoryModals';
import { WordPairConnectGame, type PairConnectWord } from './WordPairConnectGame';
import palEyeImg from '../assets/images/pal_9000_eye_1796501201428.jpg';
import {
  ODYSSEY_MISSIONS,
  type QuizChoiceOption,
} from '../data/spaceOdysseyMissions';
import {
  CREW_DIALOGUES,
  extractSituationWords,
  getCrewMemberName,
} from '../data/spaceOdysseyStory';
import {
  HERO_CLASSES,
  type HeroClassId,
  type OfficerGender,
  type SpaceOdysseyProgress,
  calculateHeroLevel,
  getOfficerPortrait,
  getStoredHeroClass,
  saveStoredHeroClass,
  getStoredOfficerGender,
  saveStoredOfficerGender,
  getStoredBattleTag,
  saveStoredBattleTag,
  loadCloudHeroProfile,
  saveCloudHeroProfile,
  readLocalLanguageProgress,
  syncLanguageProgressOnLogin,
  persistLanguageProgress,
  readLocalOdysseyProgress,
  syncOdysseyProgressOnLogin,
  persistOdysseyProgress,
  getRpgSfxMuted,
  setRpgSfxMuted,
  playRpgSfx,
} from '../lib/rpgHeroSystem';
import { cn } from '../lib/utils';

type ImmersionMode = 'immersion' | 'pinyin' | 'helper';
type PalMood = 'nominal' | 'awaiting' | 'alert' | 'success';

interface SpaceOdysseyGameProps {
  user: User | null;
  isDarkMode: boolean;
  onNavigateQuiz?: () => void;
}

function speakMandarin(text: string, muted: boolean): void {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.88;
    const voices = window.speechSynthesis.getVoices();
    const zhVoice = voices.find((v) => v.lang.toLowerCase().startsWith('zh'));
    if (zhVoice) utterance.voice = zhVoice;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis errors
  }
}

function getMetricTone(value: number): string {
  if (value >= 65) return 'text-emerald-400';
  if (value >= 35) return 'text-amber-400';
  return 'text-rose-400';
}

export const SpaceOdysseyGame: React.FC<SpaceOdysseyGameProps> = ({ user }) => {
  const userId = user?.uid;

  // Starfleet Officer Profile (shared across Quiz + PvP + Space Odyssey)
  const [heroClassId, setHeroClassId] = useState<HeroClassId>(() => getStoredHeroClass(userId));
  const [officerGender, setOfficerGender] = useState<OfficerGender>(() =>
    getStoredOfficerGender(userId)
  );
  const [battleTag, setBattleTag] = useState<string>(() =>
    getStoredBattleTag(user?.displayName || undefined, userId)
  );
  const [isOfficerModalOpen, setIsOfficerModalOpen] = useState(false);
  const [isHqModalOpen, setIsHqModalOpen] = useState(false);
  const [isIntroModalOpen, setIsIntroModalOpen] = useState(true);
  const [isDialogueModalOpen, setIsDialogueModalOpen] = useState(false);
  const [isPhotoLightboxOpen, setIsPhotoLightboxOpen] = useState(false);
  const [dialogueInitialTab, setDialogueInitialTab] = useState<'dialogues' | 'chapters'>('dialogues');
  const [dialogueInitialId, setDialogueInitialId] = useState<string | undefined>(undefined);
  const seenIntroLevelsRef = useRef<Set<number>>(new Set([1]));
  const [tagDraft, setTagDraft] = useState(battleTag);

  // Live Photorealistic Cockpit Motion & Optical FX
  const [flightMode, setFlightMode] = useState<CockpitFlightMode>('cruise');
  const [cockpitFx, setCockpitFx] = useState<CockpitEffectTrigger | null>(null);

  // Shared Chinese Mastery Count (syncs with Chinese vocabulary progress)
  const [chineseMasteredIds, setChineseMasteredIds] = useState<string[]>(
    () => readLocalLanguageProgress('chinese', userId).masteredIds
  );
  const chineseHighScoreRef = useRef<number>(
    readLocalLanguageProgress('chinese', userId).highScore
  );

  // Space Odyssey Persistent Campaign State
  const [progress, setProgress] = useState<SpaceOdysseyProgress>(() =>
    readLocalOdysseyProgress(userId)
  );
  const [activeLevel, setActiveLevel] = useState<number>(() =>
    Math.min(ODYSSEY_MISSIONS.length, Math.max(1, readLocalOdysseyProgress(userId).currentLevel))
  );
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [missionCleared, setMissionCleared] = useState<boolean>(false);

  // Compact Quiz State (A–D options + Emoji Hints + 4-Word Study)
  const [immersionMode, setImmersionMode] = useState<ImmersionMode>('pinyin');
  const [showEmojiHints, setShowEmojiHints] = useState<boolean>(true);
  const [studyAllWords, setStudyAllWords] = useState<boolean>(false);
  const [showQuestionWords, setShowQuestionWords] = useState<boolean>(true);
  const [sfxMuted, setSfxMutedState] = useState<boolean>(() => getRpgSfxMuted());
  const [pairConnectScope, setPairConnectScope] = useState<'closed' | 'task' | 'sol'>('closed');
  const [solPairBatchSeed, setSolPairBatchSeed] = useState<number>(0);
  const [solPairShowAll, setSolPairShowAll] = useState<boolean>(false);

  const [wrongOptionIds, setWrongOptionIds] = useState<string[]>([]);
  const [solvedOptionId, setSolvedOptionId] = useState<string | null>(null);
  const [palMood, setPalMood] = useState<PalMood>('awaiting');
  const [palFeedback, setPalFeedback] = useState<{
    zh: string;
    sr: string;
    en: string;
    tone: 'success' | 'warning';
  } | null>(null);

  const currentMission = useMemo(
    () => ODYSSEY_MISSIONS.find((m) => m.level === activeLevel) || ODYSSEY_MISSIONS[0],
    [activeLevel]
  );
  const currentStep = currentMission.steps[stepIndex] || currentMission.steps[0];
  const activeOfficer = HERO_CLASSES[heroClassId] || HERO_CLASSES.paladin;
  const officerLevelInfo = useMemo(
    () => calculateHeroLevel(chineseMasteredIds.length),
    [chineseMasteredIds.length]
  );
  const isShipDisabled = progress.hull <= 0 || progress.oxygen <= 0;
  const effectiveHighestLevel = useMemo(() => {
    const highestCompleted = ODYSSEY_MISSIONS.reduce(
      (maxLvl, m) => (progress.completedMissionIds.includes(m.id) ? Math.max(maxLvl, m.level) : maxLvl),
      0
    );
    return Math.min(
      ODYSSEY_MISSIONS.length,
      Math.max(progress.highestLevelUnlocked, highestCompleted + 1)
    );
  }, [progress.highestLevelUnlocked, progress.completedMissionIds]);

  // Hydrate Officer, Chinese Mastery, and Odyssey Progress on Login
  useEffect(() => {
    let cancelled = false;
    if (!userId) return;

    loadCloudHeroProfile(userId).then((cloud) => {
      if (cancelled) return;
      if (cloud) {
        setHeroClassId(cloud.heroClass);
        setBattleTag(cloud.battleTag);
        setTagDraft(cloud.battleTag);
        if (cloud.officerGender) {
          setOfficerGender(cloud.officerGender);
        }
      }
    });

    syncLanguageProgressOnLogin('chinese', userId).then((synced) => {
      if (cancelled) return;
      setChineseMasteredIds(synced.masteredIds);
      chineseHighScoreRef.current = synced.highScore;
    });

    syncOdysseyProgressOnLogin(userId).then((synced) => {
      if (cancelled) return;
      setProgress(synced);
      setActiveLevel(Math.min(ODYSSEY_MISSIONS.length, Math.max(1, synced.currentLevel)));
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const triggerCockpitFx = useCallback((type: CockpitEffectTrigger['type']) => {
    setCockpitFx({ id: Date.now() + Math.random(), type });
  }, []);

  const updateAndPersistProgress = useCallback(
    (updater: (prev: SpaceOdysseyProgress) => SpaceOdysseyProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        persistOdysseyProgress(next, userId);
        return next;
      });
    },
    [userId]
  );

  const recordMasteredOdysseyTerm = useCallback(
    (termId: string) => {
      setChineseMasteredIds((prev) => {
        if (prev.includes(termId)) return prev;
        const next = [...prev, termId];
        persistLanguageProgress('chinese', next, chineseHighScoreRef.current, userId);
        return next;
      });
    },
    [userId]
  );

  const handleSelectOfficer = useCallback(
    (id: HeroClassId) => {
      setHeroClassId(id);
      saveStoredHeroClass(id, userId);
      playRpgSfx('console');
      if (userId) {
        saveCloudHeroProfile(userId, id, battleTag, officerGender);
      }
    },
    [userId, battleTag, officerGender]
  );

  const handleSelectOfficerGender = useCallback(
    (gender: OfficerGender) => {
      setOfficerGender(gender);
      saveStoredOfficerGender(gender, userId);
      playRpgSfx('console');
      if (userId) {
        saveCloudHeroProfile(userId, heroClassId, battleTag, gender);
      }
    },
    [userId, heroClassId, battleTag]
  );

  const handleSaveBattleTag = useCallback(() => {
    const cleaned = tagDraft.trim().slice(0, 20);
    if (!cleaned) return;
    setBattleTag(cleaned);
    saveStoredBattleTag(cleaned, userId);
    if (userId) {
      saveCloudHeroProfile(userId, heroClassId, cleaned, officerGender);
    }
  }, [tagDraft, userId, heroClassId, officerGender]);

  const toggleMute = () => {
    const next = !sfxMuted;
    setSfxMutedState(next);
    setRpgSfxMuted(next);
    if (next && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const resetQuestionUi = useCallback(() => {
    setWrongOptionIds([]);
    setSolvedOptionId(null);
    setStudyAllWords(false);
    setPalFeedback(null);
    setPalMood('awaiting');
  }, []);

  const handleUnlockChapter = useCallback(
    (chapterId: string, dialogueChoiceId: string) => {
      recordMasteredOdysseyTerm(`odyssey_dlg_${dialogueChoiceId}`);
      updateAndPersistProgress((prev) => ({
        ...prev,
        unlockedChapterIds: Array.from(new Set([...(prev.unlockedChapterIds || []), chapterId])),
      }));
    },
    [recordMasteredOdysseyTerm, updateAndPersistProgress]
  );

  const handleOpenDialogueForCrew = useCallback(
    (classId: HeroClassId) => {
      const matching = CREW_DIALOGUES.find(
        (d) => d.crewClassId === classId && effectiveHighestLevel >= d.unlockAtLevel
      );
      setIsOfficerModalOpen(false);
      setDialogueInitialTab('dialogues');
      setDialogueInitialId(matching ? matching.id : CREW_DIALOGUES[0].id);
      setIsDialogueModalOpen(true);
    },
    [effectiveHighestLevel]
  );

  const selectSector = useCallback(
    (level: number) => {
      if (level > effectiveHighestLevel) return;
      playRpgSfx('transmission');
      setActiveLevel(level);
      setStepIndex(0);
      setMissionCleared(false);
      setPairConnectScope('closed');
      setSolPairBatchSeed(0);
      resetQuestionUi();
      setFlightMode(level >= 8 ? 'warp' : level === 4 ? 'dock' : 'cruise');
      triggerCockpitFx('boost');
      if (!seenIntroLevelsRef.current.has(level)) {
        seenIntroLevelsRef.current.add(level);
        setIsIntroModalOpen(true);
      }
      const targetMission = ODYSSEY_MISSIONS.find((m) => m.level === level);
      if (targetMission) {
        updateAndPersistProgress((prev) => ({
          ...prev,
          currentLevel: level,
          readTransmissionIds: Array.from(
            new Set([...prev.readTransmissionIds, targetMission.hqTransmission.id])
          ),
        }));
      }
    },
    [effectiveHighestLevel, resetQuestionUi, triggerCockpitFx, updateAndPersistProgress]
  );

  const handleSelectOption = useCallback(
    (option: QuizChoiceOption) => {
      if (isShipDisabled || missionCleared || solvedOptionId) return;
      speakMandarin(option.zh, sfxMuted);

      if (option.isCorrect) {
        setSolvedOptionId(option.id);
        setPalMood('success');
        setPalFeedback({
          zh: option.feedbackZh,
          sr: option.feedbackSr,
          en: option.feedbackEn,
          tone: 'success',
        });

        // Trigger live photorealistic cockpit reaction
        const reaction = option.fx || 'boost';
        if (reaction === 'warp') setFlightMode('warp');
        else if (reaction === 'boost') setFlightMode('boost');
        else if (reaction === 'dock') setFlightMode('dock');
        else if (reaction === 'evade') setFlightMode('evade');
        else setFlightMode('cruise');
        triggerCockpitFx(reaction);

        const isFinalStep = stepIndex >= currentMission.steps.length - 1;
        playRpgSfx(isFinalStep ? 'warp' : 'pal_chime');

        // Score & Officer Perks
        const immersionMult =
          immersionMode === 'immersion' ? 1.25 : immersionMode === 'pinyin' ? 1.1 : 1.0;
        const firstTryBonus = wrongOptionIds.length === 0 ? 150 : 95;
        const captainMult =
          heroClassId === 'paladin'
            ? 1.1
            : heroClassId === 'counselor' && currentStep.discussionMeta
              ? 1.15
              : 1.0;
        const pointsEarned = Math.round(firstTryBonus * immersionMult * captainMult);
        const engineerBonus =
          isFinalStep && heroClassId === 'archer'
            ? 6
            : isFinalStep && heroClassId === 'counselor'
              ? 4
              : 0;

        // Record Chinese word mastery in shared persistent Starfleet rank
        recordMasteredOdysseyTerm(`odyssey_${currentStep.id}`);

        updateAndPersistProgress((prev) => {
          const nextHull = Math.min(
            100,
            Math.max(0, prev.hull + option.hullDelta + (isFinalStep ? 5 : 0))
          );
          const nextEnergy = Math.min(
            100,
            Math.max(0, prev.energy + option.energyDelta + engineerBonus)
          );
          const nextOxygen = Math.min(
            100,
            Math.max(0, prev.oxygen + option.oxygenDelta + engineerBonus)
          );
          const nextHighest = isFinalStep
            ? Math.min(ODYSSEY_MISSIONS.length, Math.max(prev.highestLevelUnlocked, currentMission.level + 1))
            : prev.highestLevelUnlocked;
          const nextCompleted = isFinalStep
            ? Array.from(new Set([...prev.completedMissionIds, currentMission.id]))
            : prev.completedMissionIds;

          return {
            ...prev,
            currentLevel: isFinalStep ? nextHighest : currentMission.level,
            highestLevelUnlocked: nextHighest,
            completedMissionIds: nextCompleted,
            hull: nextHull,
            energy: nextEnergy,
            oxygen: nextOxygen,
            score: prev.score + pointsEarned,
            masteredCommandIds: Array.from(new Set([...prev.masteredCommandIds, option.id])),
            readTransmissionIds: Array.from(
              new Set([...prev.readTransmissionIds, currentMission.hqTransmission.id])
            ),
          };
        });
      } else {
        if (wrongOptionIds.includes(option.id)) return;
        playRpgSfx('alarm');
        triggerCockpitFx('alert');
        setPalMood('alert');
        setWrongOptionIds((prev) => [...prev, option.id]);

        const hullPenalty =
          option.hullDelta < 0 && heroClassId === 'barbarian'
            ? Math.round(option.hullDelta * 0.65)
            : option.hullDelta || -6;

        updateAndPersistProgress((prev) => ({
          ...prev,
          hull: Math.min(100, Math.max(0, prev.hull + hullPenalty)),
          energy: Math.min(100, Math.max(0, prev.energy + (option.energyDelta || -3))),
          oxygen: Math.min(100, Math.max(0, prev.oxygen + option.oxygenDelta)),
        }));

        setPalFeedback({
          zh: option.feedbackZh,
          sr: option.feedbackSr,
          en: option.feedbackEn,
          tone: 'warning',
        });
      }
    },
    [
      isShipDisabled,
      missionCleared,
      solvedOptionId,
      sfxMuted,
      stepIndex,
      currentMission,
      currentStep.id,
      immersionMode,
      wrongOptionIds,
      heroClassId,
      triggerCockpitFx,
      recordMasteredOdysseyTerm,
      updateAndPersistProgress,
    ]
  );

  const handleNextStep = useCallback(() => {
    if (!solvedOptionId) return;
    setPairConnectScope('closed');
    const isFinalStep = stepIndex >= currentMission.steps.length - 1;
    if (isFinalStep) {
      setMissionCleared(true);
      setFlightMode('warp');
      triggerCockpitFx('warp');
      playRpgSfx('warp');
    } else {
      playRpgSfx('console');
      setStepIndex((idx) => Math.min(currentMission.steps.length - 1, idx + 1));
      setFlightMode('cruise');
      resetQuestionUi();
    }
  }, [solvedOptionId, stepIndex, currentMission.steps.length, triggerCockpitFx, resetQuestionUi]);

  const handleEmergencyReboot = () => {
    playRpgSfx('warp');
    setStepIndex(0);
    setMissionCleared(false);
    setPairConnectScope('closed');
    setFlightMode('cruise');
    resetQuestionUi();
    updateAndPersistProgress((prev) => ({
      ...prev,
      hull: 100,
      energy: 100,
      oxygen: 100,
    }));
  };

  // Keyboard shortcuts: A/B/C/D or 1-4 to pick answer, Enter/Space for Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        isOfficerModalOpen ||
        isHqModalOpen ||
        isIntroModalOpen ||
        isDialogueModalOpen ||
        isPhotoLightboxOpen ||
        pairConnectScope !== 'closed'
      ) {
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (solvedOptionId && !missionCleared && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNextStep();
        return;
      }

      if (!solvedOptionId && !missionCleared && !isShipDisabled) {
        const keyMap: Record<string, number> = {
          a: 0,
          '1': 0,
          b: 1,
          '2': 1,
          c: 2,
          '3': 2,
          d: 3,
          '4': 3,
        };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined && currentStep.options[idx]) {
          e.preventDefault();
          handleSelectOption(currentStep.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isOfficerModalOpen,
    isHqModalOpen,
    isIntroModalOpen,
    isDialogueModalOpen,
    isPhotoLightboxOpen,
    pairConnectScope,
    solvedOptionId,
    missionCleared,
    isShipDisabled,
    currentStep.options,
    handleSelectOption,
    handleNextStep,
  ]);

  // Exact word-by-word breakdown for both the inline "Translate Words" button and Post-Answer card
  const situationWords = useMemo(
    () =>
      currentStep.words && currentStep.words.length > 0
        ? currentStep.words
        : extractSituationWords(currentStep.situationZh),
    [currentStep.words, currentStep.situationZh]
  );

  // Build deduplicated Spoji Parove word pools for the active Task AND the entire active Sol
  const taskPairWords = useMemo<PairConnectWord[]>(() => {
    const map = new Map<string, PairConnectWord>();
    const addEntry = (
      zh: string,
      pinyin: string,
      vuk: string,
      sr: string,
      en: string,
      emoji?: string
    ) => {
      const cleanZh = (zh || '').trim();
      if (!cleanZh || map.has(cleanZh)) return;
      map.set(cleanZh, {
        id: `odyssey_pair_${cleanZh}`,
        targetText: cleanZh,
        phonetic: pinyin,
        vuk,
        serbian: sr || en,
        english: en || sr,
        emoji,
      });
    };
    situationWords.forEach((w) => addEntry(w.zh, w.pinyin, w.vuk, w.sr, w.en, w.emoji));
    currentStep.options.forEach((opt) =>
      addEntry(opt.zh, opt.pinyin, opt.vuk, opt.sr, opt.en, opt.emoji)
    );
    return Array.from(map.values());
  }, [situationWords, currentStep.options]);

  const solAllPairWords = useMemo<PairConnectWord[]>(() => {
    const map = new Map<string, PairConnectWord>();
    const addEntry = (
      zh: string,
      pinyin: string,
      vuk: string,
      sr: string,
      en: string,
      emoji?: string
    ) => {
      const cleanZh = (zh || '').trim();
      if (!cleanZh || map.has(cleanZh)) return;
      map.set(cleanZh, {
        id: `odyssey_pair_${cleanZh}`,
        targetText: cleanZh,
        phonetic: pinyin,
        vuk,
        serbian: sr || en,
        english: en || sr,
        emoji,
      });
    };
    currentMission.steps.forEach((step) => {
      const stepWords =
        step.words && step.words.length > 0
          ? step.words
          : extractSituationWords(step.situationZh);
      stepWords.forEach((w) => addEntry(w.zh, w.pinyin, w.vuk, w.sr, w.en, w.emoji));
      step.options.forEach((opt) =>
        addEntry(opt.zh, opt.pinyin, opt.vuk, opt.sr, opt.en, opt.emoji)
      );
    });
    return Array.from(map.values());
  }, [currentMission.steps]);

  const activeSolPairWords = useMemo<PairConnectWord[]>(() => {
    if (solPairShowAll || solAllPairWords.length <= 15) {
      return solAllPairWords;
    }
    // Deterministic seeded shuffle per batch so "Nova Serija" gives a fresh 15-word drill from the Sol
    const copy = [...solAllPairWords];
    let seed = (activeLevel * 997 + solPairBatchSeed * 7919 + 1337) >>> 0;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 0x100000000;
    };
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, 15);
  }, [solAllPairWords, solPairShowAll, activeLevel, solPairBatchSeed]);

  const activePairWords = pairConnectScope === 'task' ? taskPairWords : activeSolPairWords;

  // Check if an unread/new Crew Dialogue is ready at the player's unlocked level
  const nextReadyDialogue = useMemo(
    () =>
      CREW_DIALOGUES.find(
        (dlg) =>
          effectiveHighestLevel >= dlg.unlockAtLevel &&
          !dlg.choices.some((c) => (progress.unlockedChapterIds || []).includes(c.createdChapter.id))
      ) || null,
    [effectiveHighestLevel, progress.unlockedChapterIds]
  );

  const unlockedChapterCount = (progress.unlockedChapterIds || []).length;

  // Quiz Progress Math (dynamically across current Sol + entire 50-question Mars Odyssey)
  const totalQuestions = ODYSSEY_MISSIONS.reduce((acc, m) => acc + m.steps.length, 0);
  const questionsBeforeCurrent = ODYSSEY_MISSIONS
    .filter((m) => m.level < activeLevel)
    .reduce((acc, m) => acc + m.steps.length, 0);
  const currentQuestionNumber = questionsBeforeCurrent + stepIndex + 1;
  const sectorSolvedCount = missionCleared
    ? currentMission.steps.length
    : stepIndex + (solvedOptionId ? 1 : 0);
  const sectorPct = Math.round((sectorSolvedCount / currentMission.steps.length) * 100);
  const completedOtherQuestions = ODYSSEY_MISSIONS
    .filter((m) => m.level !== activeLevel && progress.completedMissionIds.includes(m.id))
    .reduce((acc, m) => acc + m.steps.length, 0);
  const totalCompletedCount = Math.min(
    totalQuestions,
    completedOtherQuestions +
      (progress.completedMissionIds.includes(currentMission.id)
        ? currentMission.steps.length
        : sectorSolvedCount)
  );
  const campaignPct = Math.round((totalCompletedCount / totalQuestions) * 100);

  return (
    <div className="min-h-screen w-full bg-[#05070C] text-slate-100 rounded-2xl border border-slate-800/90 overflow-hidden shadow-2xl">
      {/* Subtle Kubrick Architectural Top Trim */}
      <div className="h-1 w-full bg-gradient-to-r from-slate-300 via-white to-slate-300" />

      {/* ================================================================== */}
      {/* SLIM TOP FLIGHT & MODE RIBBON                                      */}
      {/* ================================================================== */}
      <div className="border-b border-slate-800/90 bg-[#0A0E17] px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Station Title + Sol Jump Numbers (1-10) */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-white whitespace-nowrap shrink-0">
              Ares-9 Mars Station · 火星九号基地{' '}
              <span className="font-mono text-xs font-semibold text-cyan-300">HSK 1</span>
            </h1>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {ODYSSEY_MISSIONS.map((m) => {
                const unlocked = m.level <= effectiveHighestLevel;
                const completed = progress.completedMissionIds.includes(m.id);
                const isCurrent = m.level === activeLevel;
                const isMystery = m.level >= 9;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => selectSector(m.level)}
                    title={`${m.sectorCode}: ${m.titleZh} (${m.titleEn})`}
                    className={cn(
                      'inline-flex items-center justify-center gap-0.5 rounded-md px-2 py-1 font-mono text-xs tabular-nums transition-colors whitespace-nowrap shrink-0',
                      isCurrent
                        ? isMystery
                          ? 'bg-amber-300 text-slate-950 font-bold cursor-pointer'
                          : 'bg-[#F4F5F7] text-slate-950 font-bold cursor-pointer'
                        : unlocked
                          ? completed
                            ? 'text-emerald-400 hover:bg-slate-800 cursor-pointer'
                            : isMystery
                              ? 'text-amber-300 hover:bg-slate-800 cursor-pointer'
                              : 'text-slate-300 hover:bg-slate-800 cursor-pointer'
                          : 'text-slate-600 cursor-not-allowed'
                    )}
                  >
                    {!unlocked ? <Lock className="h-2.5 w-2.5" /> : completed ? <Check className="h-2.5 w-2.5" /> : null}
                    <span>{isMystery ? `Sol ${m.level} 📡` : `Sol ${m.level}`}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Compact Inline Mars Station Telemetry */}
          <div className="hidden xl:flex items-center gap-4 font-mono text-xs tabular-nums text-slate-400">
            <span>
              舱体 <strong className={getMetricTone(progress.hull)}>{progress.hull}%</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              电力 <strong className={getMetricTone(progress.energy)}>{progress.energy}%</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span>
              氧气 <strong className={getMetricTone(progress.oxygen)}>{progress.oxygen}%</strong>
            </span>
            <span className="text-slate-700" aria-hidden="true">·</span>
            <span className="text-cyan-300 font-semibold">{progress.score.toLocaleString()} pts</span>
          </div>

          {/* Compact Controls: Immersion + Emoji Hints + Audio + Officer */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5"
              role="group"
              aria-label="Chinese language mode"
            >
              {(
                [
                  { id: 'immersion', label: '纯中文' },
                  { id: 'pinyin', label: '拼音' },
                  { id: 'helper', label: '翻译' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setImmersionMode(m.id);
                    playRpgSfx('console');
                  }}
                  className={cn(
                    'px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    immersionMode === m.id
                      ? 'bg-[#F4F5F7] text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-100'
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setShowEmojiHints((v) => !v);
                playRpgSfx('console');
              }}
              aria-pressed={showEmojiHints}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                showEmojiHints
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-100'
              )}
            >
              <span aria-hidden="true">💡</span>
              <span>{showEmojiHints ? 'Emoji On' : 'Emoji Off'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={sfxMuted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {sfxMuted ? (
                <VolumeX className="h-4 w-4 text-rose-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-cyan-400" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOfficerModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-amber-400" />
              <span>Crew · 船员</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* UNOBSTRUCTED MARS & STATION PHOTO GALLERY (CLICK TO ENLARGE)       */}
      {/* ================================================================== */}
      <SpaceCockpitViewport
        vista={currentStep.sceneVista || currentMission.vista}
        flightMode={flightMode}
        effectTrigger={cockpitFx}
        hullPct={progress.hull}
        sectorCode={currentMission.sectorCode}
        missionTitleZh={currentMission.titleZh}
        onLightboxChange={setIsPhotoLightboxOpen}
      />

      {/* ================================================================== */}
      {/* STATION COMMAND DOCK (MOVED CLEANLY OFF THE PHOTOGRAPH)            */}
      {/* Crew Bio · Story · Dialogues · Station Log                         */}
      {/* ================================================================== */}
      <div className="border-b border-slate-800/90 bg-[#0B101B] px-4 py-3 sm:px-6">
        <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-2.5">
          {/* Active Commander Card + Cryo Pod Status */}
          <div className="flex flex-wrap items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsOfficerModalOpen(true)}
              className="flex items-center gap-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 px-2.5 py-1.5 transition-colors cursor-pointer"
            >
              <div
                className={cn(
                  'h-9 w-9 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-950',
                  activeOfficer.ringClass
                )}
              >
                <img
                  src={getOfficerPortrait(activeOfficer.id, officerGender)}
                  alt={getCrewMemberName(activeOfficer.id, officerGender)}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="text-left leading-tight">
                <div className="text-xs font-semibold text-white whitespace-nowrap">
                  {getCrewMemberName(activeOfficer.id, officerGender)} ·{' '}
                  <span className={activeOfficer.badgeTextClass}>{activeOfficer.nameZh}</span>
                </div>
                <div className="font-mono text-[10px] text-slate-300 tabular-nums whitespace-nowrap">
                  {battleTag} · Lv.{officerLevelInfo.level} · Crew Bio
                </div>
              </div>
            </button>

            <span className="hidden lg:inline font-mono text-[11px] text-slate-400 whitespace-nowrap">
              {activeLevel < 6
                ? 'Crew Pods 2–4: Hibernating · 休眠中'
                : 'All Crew Awake · 全员苏醒'}
            </span>
          </div>

          {/* Story, Dialogues & Station Log Buttons (Cleanly Below Image) */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsIntroModalOpen(true);
                playRpgSfx('console');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-3 py-2 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
              <span>Story · 剧情</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDialogueInitialTab('dialogues');
                setDialogueInitialId(nextReadyDialogue?.id);
                setIsDialogueModalOpen(true);
                playRpgSfx('transmission');
              }}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                nextReadyDialogue
                  ? 'border-cyan-400/70 text-cyan-200'
                  : 'border-slate-700/80 text-slate-200'
              )}
            >
              <MessageSquare className="h-3.5 w-3.5 text-cyan-300" />
              <span className="tabular-nums">
                Dialogues · 章节{unlockedChapterCount > 0 ? ` (${unlockedChapterCount})` : ''}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsHqModalOpen(true);
                playRpgSfx('transmission');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-3 py-2 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Radio className="h-3.5 w-3.5" />
              <span>Station Log</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================== */}
      {/* COMPACT QUIZ FLIGHT CONSOLE (MINIMAL TEXT · A–D WITH EMOJI HINTS)  */}
      {/* ================================================================== */}
      <div className="bg-[#080C14] px-4 py-4 sm:px-6 sm:py-5">
        <div className="mx-auto max-w-5xl space-y-4">
          {/* Quiz Progress Header Bar */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums whitespace-nowrap shrink-0">
                Q{currentQuestionNumber}/{totalQuestions}
              </span>

              {/* Clean Segmented Quiz Progress Bar */}
              <div className="flex-1 h-2 bg-slate-800/90 rounded-full overflow-hidden max-w-md">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.max(4, campaignPct)}%` }}
                />
              </div>

              <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap shrink-0">
                Sol {activeLevel} ({sectorPct}%)
              </span>
            </div>

            {/* Study All 4 Words Toggle + Mobile Telemetry */}
            <div className="flex items-center justify-between sm:justify-end gap-3">
              <div className="flex xl:hidden items-center gap-2 font-mono text-[11px] tabular-nums text-slate-400">
                <span className={getMetricTone(progress.hull)}>Hab {progress.hull}%</span>
                <span aria-hidden="true">·</span>
                <span className={getMetricTone(progress.energy)}>⚡ {progress.energy}%</span>
                <span aria-hidden="true">·</span>
                <span className={getMetricTone(progress.oxygen)}>O₂ {progress.oxygen}%</span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    playRpgSfx('console');
                    setPairConnectScope((prev) =>
                      prev === 'closed' ? (missionCleared ? 'sol' : 'task') : 'closed'
                    );
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                    pairConnectScope !== 'closed'
                      ? 'border-orange-400 bg-orange-500/20 text-orange-200'
                      : 'border-orange-500/45 bg-orange-500/10 hover:bg-orange-500/20 text-orange-300'
                  )}
                >
                  <span>🧩</span>
                  <span>
                    {pairConnectScope !== 'closed'
                      ? 'Nazad na Misiju'
                      : `Spoji Parove (${missionCleared ? solAllPairWords.length : taskPairWords.length})`}
                  </span>
                </button>

                {!missionCleared && !isShipDisabled && pairConnectScope === 'closed' && (
                  <button
                    type="button"
                    onClick={() => {
                      setStudyAllWords((v) => !v);
                      playRpgSfx('console');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/90 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {studyAllWords ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{studyAllWords ? 'Hide Meanings' : '4-Word Meanings'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* MAIN INTERACTION AREA: Spoji Parove / Failure / Mission Complete / Active A–D Quiz */}
          {pairConnectScope !== 'closed' ? (
            <div className="space-y-3">
              {/* Scope Switcher: Current Task Words vs Entire Sol Words */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-500/30 bg-[#0D1320] px-3.5 py-2.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      playRpgSfx('console');
                      setPairConnectScope('task');
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
                      pairConnectScope === 'task'
                        ? 'bg-orange-500 border-orange-300 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-orange-400/60 hover:text-white'
                    )}
                  >
                    Zadatak {stepIndex + 1} ({taskPairWords.length} reči)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playRpgSfx('console');
                      setPairConnectScope('sol');
                    }}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer',
                      pairConnectScope === 'sol'
                        ? 'bg-orange-500 border-orange-300 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-orange-400/60 hover:text-white'
                    )}
                  >
                    Ceo Sol {activeLevel} ({solAllPairWords.length} reči)
                  </button>
                </div>

                {pairConnectScope === 'sol' && solAllPairWords.length > 15 && (
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSolPairShowAll(false)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer',
                        !solPairShowAll
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                      )}
                    >
                      Set od 15 Reči
                    </button>
                    <button
                      type="button"
                      onClick={() => setSolPairShowAll(true)}
                      className={cn(
                        'px-2.5 py-1 rounded-lg font-bold border transition-colors cursor-pointer',
                        solPairShowAll
                          ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                      )}
                    >
                      Svih {solAllPairWords.length} Reči
                    </button>
                  </div>
                )}
              </div>

              <WordPairConnectGame
                key={`${pairConnectScope}-${currentMission.id}-${currentStep.id}-${solPairBatchSeed}-${solPairShowAll}`}
                words={activePairWords}
                language="chinese"
                isDarkMode={true}
                isGirlyMode={false}
                onSpeak={(text) => speakMandarin(text, sfxMuted)}
                onBackToQuiz={() => {
                  playRpgSfx('console');
                  setPairConnectScope('closed');
                }}
                onWordMatched={(wordId) => {
                  playRpgSfx('pal_chime');
                  recordMasteredOdysseyTerm(wordId);
                }}
                title={
                  pairConnectScope === 'task'
                    ? `🧩 Spoji Parove · Sol ${activeLevel} · Zadatak ${stepIndex + 1} (${activePairWords.length} Reči)`
                    : `🧩 Spoji Parove · Sol ${activeLevel} (${activePairWords.length} Reči)`
                }
                subtitle={
                  pairConnectScope === 'task'
                    ? 'Vežbaj reči iz ovog zadatka — klikni kinesku reč sa leve, pa njen prevod sa desne strane!'
                    : `Vežbaj naučene reči iz misije Sol ${activeLevel} (${currentMission.titleZh})!`
                }
                backLabel={missionCleared ? `Nazad na Sol ${activeLevel}` : 'Nazad na Zadatak'}
                onRepeatQuizSameSet={
                  pairConnectScope === 'task' && solvedOptionId
                    ? () => handleNextStep()
                    : pairConnectScope === 'sol' && missionCleared && activeLevel < ODYSSEY_MISSIONS.length
                      ? () => selectSector(activeLevel + 1)
                      : () => setPairConnectScope('closed')
                }
                repeatQuizLabel={
                  pairConnectScope === 'task' && solvedOptionId
                    ? stepIndex >= currentMission.steps.length - 1
                      ? `Završi Sol ${activeLevel}`
                      : 'Sledeći Zadatak →'
                    : pairConnectScope === 'sol' && missionCleared && activeLevel < ODYSSEY_MISSIONS.length
                      ? `Sledeći Sol (Sol ${activeLevel + 1}) →`
                      : 'Nastavi Misiju'
                }
                onNewBatchQuiz={
                  pairConnectScope === 'task'
                    ? () => {
                        playRpgSfx('console');
                        setPairConnectScope('sol');
                      }
                    : solAllPairWords.length > 15 && !solPairShowAll
                      ? () => {
                          playRpgSfx('console');
                          setSolPairBatchSeed((s) => s + 1);
                        }
                      : undefined
                }
                newBatchLabel={
                  pairConnectScope === 'task'
                    ? `Vežbaj Ceo Sol ${activeLevel} (${solAllPairWords.length} Reči)`
                    : `Nova Serija (15 Reči iz Sol ${activeLevel})`
                }
              />
            </div>
          ) : isShipDisabled ? (
            <div className="rounded-xl border border-rose-500/40 bg-[#10090E] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-6 w-6 text-rose-400 shrink-0" />
                <div>
                  <div className="text-sm font-bold text-white">
                    紧急休眠保护 · Emergency Stasis
                  </div>
                  <div className="text-xs text-slate-300">
                    Your Chinese progress and unlocked sectors are safe. Reboot to retry at 100%.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleEmergencyReboot}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F4F5F7] hover:bg-white px-4 py-2 text-xs font-bold text-slate-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reboot Sector</span>
              </button>
            </div>
          ) : missionCleared ? (
            <div className="rounded-xl border border-emerald-500/40 bg-[#0A1412] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <CheckCircle2 className="h-7 w-7 text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold text-white">
                    {currentMission.completionPalZh}
                  </div>
                  <div className="text-xs mt-0.5 leading-relaxed">
                    <span className="font-bold text-sky-300">{currentMission.completionPalEn}</span>
                    <span className="mx-1.5 text-slate-600">·</span>
                    <span className="font-bold text-emerald-300">{currentMission.completionPalSr}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playRpgSfx('console');
                    setPairConnectScope('sol');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-orange-400/60 bg-orange-500/20 hover:bg-orange-500/30 px-3.5 py-2 text-xs font-bold text-orange-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>🧩 Spoji Parove (Sol {activeLevel})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDialogueInitialTab('dialogues');
                    setDialogueInitialId(nextReadyDialogue?.id);
                    setIsDialogueModalOpen(true);
                    playRpgSfx('transmission');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-500/15 hover:bg-cyan-500/25 px-3.5 py-2 text-xs font-semibold text-cyan-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>{nextReadyDialogue ? 'Crew Dialogue Ready' : 'Crew Dialogues'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => selectSector(activeLevel)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Replay</span>
                </button>
                {activeLevel < ODYSSEY_MISSIONS.length && (
                  <button
                    type="button"
                    onClick={() => selectSector(activeLevel + 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F5F7] hover:bg-white px-4 py-2 text-xs font-bold text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Next: Sol {activeLevel + 1}</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {/* COMPACT PAL / CREW COUNSELOR / MYSTERY SITUATION PROMPT + WORD-BY-WORD TRANSLATOR */}
              <div
                className={cn(
                  'rounded-xl border bg-[#0D1320] overflow-hidden',
                  currentStep.discussionMeta
                    ? 'border-violet-500/40'
                    : currentStep.questKind === 'mystery'
                      ? 'border-amber-400/50 shadow-[0_0_24px_rgba(245,158,11,0.08)]'
                      : currentStep.questKind === 'daily'
                        ? 'border-emerald-500/30'
                        : 'border-slate-800'
                )}
              >
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 px-4 py-3">
                  {/* Station Psychologist Portrait on Crew Discussion Tasks, or PAL-9000 Optical Lens */}
                  {currentStep.discussionMeta ? (
                    <div
                      className={cn(
                        'h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-950 transition-all duration-300',
                        palMood === 'alert'
                          ? 'border-rose-500'
                          : palMood === 'success'
                            ? 'border-emerald-400'
                            : 'border-violet-400/80'
                      )}
                    >
                      <img
                        src={getOfficerPortrait(currentStep.discussionMeta.speakerClassId, officerGender)}
                        alt="Dr. Sofia Lin · Station Psychologist"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        'h-11 w-11 shrink-0 overflow-hidden rounded-lg border-2 bg-black transition-all duration-300',
                        palMood === 'alert'
                          ? 'border-rose-500 shadow-[0_0_16px_rgba(225,29,72,0.5)]'
                          : palMood === 'success'
                            ? 'border-emerald-500 shadow-[0_0_14px_rgba(16,185,129,0.35)]'
                            : currentStep.questKind === 'mystery'
                              ? 'border-amber-400/85 shadow-[0_0_14px_rgba(245,158,11,0.38)]'
                              : 'border-red-700/80 shadow-[0_0_12px_rgba(220,38,38,0.35)]'
                      )}
                    >
                      <img
                        src={palEyeImg}
                        alt="PAL-9000 lens"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  {/* HSK 1 Situation Text + Always-Visible Untruncated Pinyin */}
                  <div className="flex-1 min-w-[200px]">
                    {currentStep.discussionMeta ? (
                      <div className="font-mono text-[11px] text-violet-300 mb-0.5 truncate">
                        Crew Discussion · Dr. Sofia Lin (林心怡) · {currentStep.discussionMeta.scenarioTagEn}
                      </div>
                    ) : currentStep.questKind === 'mystery' ? (
                      <div className="font-mono text-[11px] text-amber-300 mb-0.5 truncate">
                        Mystery Signal Quest · 神秘信号任务 · {currentMission.distanceLabel}
                      </div>
                    ) : currentStep.questKind === 'daily' ? (
                      <div className="font-mono text-[11px] text-emerald-300/90 mb-0.5 truncate">
                        Mars Station Daily Routine · 火星日常任务
                      </div>
                    ) : null}
                    <div className="flex items-start gap-2">
                      {showEmojiHints && (
                        <span className="text-lg leading-snug shrink-0" aria-hidden="true">
                          {currentStep.situationEmoji}
                        </span>
                      )}
                      <p className="text-base sm:text-lg font-bold text-white leading-snug">
                        {currentStep.situationZh}
                      </p>
                    </div>

                    <p className="font-mono text-xs font-bold text-amber-300 mt-1 leading-relaxed break-words">
                      {currentStep.situationPinyin}
                    </p>
                    {!showQuestionWords && (immersionMode === 'helper' || studyAllWords || Boolean(solvedOptionId)) && (
                      <p className="text-xs mt-1 leading-relaxed">
                        <span className="font-bold text-sky-300">{currentStep.situationEn}</span>
                        <span className="mx-1.5 text-slate-600">·</span>
                        <span className="font-bold text-emerald-300">{currentStep.situationSr}</span>
                      </p>
                    )}
                  </div>

                  {/* Question Actions: Translate Each Word + Pronounce Full Sentence */}
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setShowQuestionWords((v) => !v);
                        playRpgSfx('console');
                      }}
                      aria-expanded={showQuestionWords}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg border px-3 h-10 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        showQuestionWords
                          ? 'border-cyan-400/70 bg-cyan-500/15 text-cyan-200'
                          : 'border-slate-700 bg-slate-900 hover:border-cyan-500/50 hover:bg-slate-800 text-slate-100'
                      )}
                    >
                      <Languages className="h-3.5 w-3.5 text-cyan-300" />
                      <span>{showQuestionWords ? 'Hide Words' : 'Translate Words'}</span>
                      <span className="hidden md:inline font-normal text-cyan-300/80">· 逐词</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => speakMandarin(currentStep.situationZh, sfxMuted)}
                      aria-label="Hear PAL speak Chinese situation"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 h-10 w-10 shrink-0 text-cyan-300 transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Inline Word-by-Word HSK 1 Translator Drawer (Toggled via "Translate Words") */}
                <AnimatePresence initial={false}>
                  {showQuestionWords && (
                    <motion.div
                      key={`qwords_${currentStep.id}`}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="border-t border-slate-800/90 bg-[#090E19] overflow-hidden"
                    >
                      <div className="px-4 py-3 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                            Word-by-Word HSK 1 Breakdown · 逐词翻译
                          </span>
                          <span className="font-mono text-[11px] text-slate-400">
                            Tap any word to hear Mandarin
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {situationWords.map((w, idx) => (
                            <button
                              key={`qword_${w.zh}_${idx}`}
                              type="button"
                              onClick={() => speakMandarin(w.zh, sfxMuted)}
                              className="group flex flex-col rounded-lg border border-slate-800 bg-[#0E1525] hover:border-cyan-400/60 hover:bg-[#121C30] px-2.5 py-2 text-left transition-colors cursor-pointer min-w-[96px]"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm leading-none" aria-hidden="true">
                                    {w.emoji}
                                  </span>
                                  <span className="text-sm font-bold text-white">{w.zh}</span>
                                </div>
                                <Volume2 className="h-3 w-3 text-slate-500 group-hover:text-cyan-300 shrink-0" />
                              </div>
                              <div className="font-mono text-[11px] font-bold text-amber-300 mt-0.5">
                                {w.pinyin} <span className="text-slate-400 font-normal">({w.vuk})</span>
                              </div>
                              <div className="text-[11px] mt-0.5 leading-snug">
                                <span className="font-bold text-sky-300">{w.en}</span>
                                <span className="mx-1 text-slate-600">·</span>
                                <span className="font-bold text-emerald-300">{w.sr}</span>
                              </div>
                            </button>
                          ))}
                        </div>

                        <div className="border-t border-slate-800/80 pt-2.5 space-y-1 text-xs">
                          <div className="leading-relaxed">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-sky-400 mr-2">
                              🇬🇧 EN
                            </span>
                            <span className="text-sky-200 font-bold">{currentStep.situationEn}</span>
                          </div>
                          <div className="leading-relaxed">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-emerald-400 mr-2">
                              🇭🇷 HR/SR
                            </span>
                            <span className="text-emerald-200 font-bold">{currentStep.situationSr}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* 4 QUIZ OPTIONS GRID (A, B, C, D) WITH VOCABULARY EMOJI HINTS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentStep.options.map((opt) => {
                  const isWrong = wrongOptionIds.includes(opt.id);
                  const isSolvedCorrect = solvedOptionId === opt.id;
                  const isSolved = Boolean(solvedOptionId);
                  // Show concise meaning when: Helper mode, Study toggle ON, this option was guessed wrong, OR question is solved (so player learns all 4 words!)
                  const showTranslation =
                    immersionMode === 'helper' || studyAllWords || isWrong || isSolved;
                  const showPinyin =
                    immersionMode !== 'immersion' || studyAllWords || isWrong || isSolved;

                  return (
                    <div
                      key={opt.id}
                      onClick={() => handleSelectOption(opt)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectOption(opt);
                        }
                      }}
                      className={cn(
                        'group relative flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-all duration-150 select-none',
                        isSolvedCorrect
                          ? 'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50 cursor-default'
                          : isWrong
                            ? 'border-rose-500/60 bg-rose-500/10 opacity-85 cursor-not-allowed'
                            : isSolved
                              ? 'border-slate-800 bg-[#0C111C]/75 opacity-80 cursor-default'
                              : 'border-slate-700/80 bg-[#0E1422] hover:border-cyan-400/70 hover:bg-[#121A2C] cursor-pointer active:scale-[0.99]'
                      )}
                    >
                      {/* A / B / C / D Keycap */}
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold border',
                          isSolvedCorrect
                            ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                            : isWrong
                              ? 'border-rose-500 bg-rose-500/20 text-rose-300'
                              : 'border-slate-700 bg-slate-900 text-slate-300 group-hover:border-cyan-400/60 group-hover:text-white'
                        )}
                      >
                        {isSolvedCorrect ? '✓' : isWrong ? '✕' : opt.letter}
                      </div>

                      {/* Vocabulary Emoji Hint (matches WiseFit flashcards!) */}
                      {showEmojiHints && (
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-900/90 border border-slate-800 text-2xl leading-none"
                          aria-hidden="true"
                        >
                          {opt.emoji}
                        </div>
                      )}

                      {/* Chinese Word + Pinyin + Meaning Breakdown */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-lg sm:text-xl font-bold text-white tracking-tight">
                            {opt.zh}
                          </span>
                          {showPinyin && (
                            <span className="font-mono text-xs font-bold text-amber-300">
                              {opt.pinyin}
                            </span>
                          )}
                        </div>

                        {showTranslation ? (
                          <div className="text-xs mt-0.5 leading-snug">
                            <span className="font-bold text-sky-300">{opt.en}</span>
                            <span className="mx-1.5 text-slate-600">·</span>
                            <span className="font-bold text-emerald-300">{opt.sr}</span>
                          </div>
                        ) : (
                          <div className="font-mono text-[11px] text-slate-400 mt-0.5">
                            {opt.vuk}
                          </div>
                        )}
                      </div>

                      {/* Pronounce Option Without Submitting */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakMandarin(opt.zh, sfxMuted);
                        }}
                        aria-label={`Hear pronunciation of ${opt.zh}`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-950/80 text-slate-400 hover:border-cyan-500/50 hover:text-cyan-300 transition-colors cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* COMPACT INLINE FEEDBACK + NEXT BUTTON BAR */}
              <AnimatePresence mode="wait">
                {palFeedback && (
                  <motion.div
                    key={palFeedback.zh}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className={cn(
                      'flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border px-4 py-3',
                      palFeedback.tone === 'success'
                        ? 'border-emerald-500/40 bg-emerald-500/10'
                        : 'border-rose-500/40 bg-rose-500/10'
                    )}
                  >
                    <div className="min-w-0">
                      <div
                        className={cn(
                          'text-sm font-semibold',
                          palFeedback.tone === 'success' ? 'text-emerald-200' : 'text-rose-200'
                        )}
                      >
                        {palFeedback.tone === 'success' ? '✓ ' : '▲ '}
                        {palFeedback.zh}
                      </div>
                      <div className="text-xs mt-0.5 leading-relaxed">
                        <span className="font-bold text-sky-300">{palFeedback.en}</span>
                        <span className="mx-1.5 text-slate-600">·</span>
                        <span className="font-bold text-emerald-300">{palFeedback.sr}</span>
                      </div>
                    </div>

                    {solvedOptionId && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            playRpgSfx('console');
                            setPairConnectScope('task');
                          }}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-orange-400/60 bg-orange-500/20 hover:bg-orange-500/30 px-3.5 py-2 text-xs font-bold text-orange-200 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>🧩 Spoji Parove ({taskPairWords.length})</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleNextStep}
                          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F4F5F7] hover:bg-white px-5 py-2 text-xs font-bold text-slate-950 transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span>
                            {stepIndex >= currentMission.steps.length - 1
                              ? `Finish Sol ${activeLevel}`
                              : 'Next Task'}
                          </span>
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* DR. SOFIA LIN — PSYCHOLOGY & PHILOSOPHY WISDOM CARD (POST-ANSWER) */}
              <AnimatePresence>
                {solvedOptionId && currentStep.discussionMeta && (
                  <motion.div
                    key={`wisdom_${currentStep.id}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="rounded-xl border border-violet-500/35 bg-[#100D1E] p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex items-center gap-3 border-b border-violet-500/20 pb-3">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border-2 border-violet-400/70 bg-slate-950">
                        <img
                          src={getOfficerPortrait(currentStep.discussionMeta.speakerClassId, officerGender)}
                          alt="Dr. Sofia Lin"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs sm:text-sm font-bold text-white">
                          Dr. Sofia Lin (林心怡) · Station Psychologist
                        </div>
                        <div className="font-mono text-[11px] text-violet-300 mt-0.5">
                          {currentStep.discussionMeta.traditionLabel} · {currentStep.discussionMeta.scenarioTagSr}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 pl-3 border-l-2 border-violet-400/70">
                      {currentStep.discussionMeta.quoteOriginal && (
                        <div className="text-sm sm:text-base font-semibold text-amber-200 tracking-wide">
                          {currentStep.discussionMeta.quoteOriginal}
                        </div>
                      )}
                      <p className="text-sm font-medium text-white leading-relaxed">
                        “{currentStep.discussionMeta.quoteEn}”
                      </p>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        „{currentStep.discussionMeta.quoteSr}“
                      </p>
                      <div className="font-mono text-[11px] text-violet-300 pt-0.5">
                        — {currentStep.discussionMeta.quoteAuthor}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-800/90 bg-[#0A0E19] px-3.5 py-2.5 text-xs leading-relaxed">
                      <div className="text-slate-200">{currentStep.discussionMeta.psychologyNoteEn}</div>
                      <div className="text-slate-400 mt-1">{currentStep.discussionMeta.psychologyNoteSr}</div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* POST-ANSWER FULL SENTENCE & ALL-WORDS TRANSLATION BREAKDOWN */}
              <AnimatePresence>
                {solvedOptionId && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.22 }}
                    className="rounded-xl border border-slate-800 bg-[#0B111E] p-4 space-y-4"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-cyan-300" />
                        <span className="text-xs font-bold text-white">
                          Full Sentence & All Words Translation · 全句翻译与词汇表
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400">
                        Tap any word to hear Mandarin
                      </span>
                    </div>

                    {/* Full Situation Sentence Translation */}
                    <div className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/90 bg-[#0F1729] px-3.5 py-2.5">
                      <div className="min-w-0 space-y-0.5">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-amber-300">
                          Situation Sentence · 情境原句
                        </div>
                        <div className="text-sm sm:text-base font-bold text-white">
                          {currentStep.situationZh}
                        </div>
                        <div className="font-mono text-xs font-bold text-amber-300">
                          {currentStep.situationPinyin}
                        </div>
                        <div className="text-xs pt-0.5 leading-relaxed">
                          <span className="font-mono text-[10px] font-bold text-sky-400 mr-1">🇬🇧 EN:</span>
                          <span className="font-bold text-sky-200">{currentStep.situationEn}</span>
                          <span className="mx-2 text-slate-600">|</span>
                          <span className="font-mono text-[10px] font-bold text-emerald-400 mr-1">🇭🇷 HR/SR:</span>
                          <span className="font-bold text-emerald-200">{currentStep.situationSr}</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakMandarin(currentStep.situationZh, sfxMuted)}
                        aria-label="Listen to full Chinese situation sentence"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-cyan-300 hover:bg-slate-800 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Key Words Extracted from the Situation Sentence */}
                    {situationWords.length > 0 && (
                      <div className="space-y-2">
                        <div className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
                          Words in the Situation · 句子中的关键词
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                          {situationWords.map((w, idx) => (
                            <button
                              key={`${w.zh}_${idx}`}
                              type="button"
                              onClick={() => speakMandarin(w.zh, sfxMuted)}
                              className="rounded-lg border border-slate-800 bg-[#0E1422] hover:border-cyan-500/50 px-3 py-2 text-left transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <span className="text-base leading-none" aria-hidden="true">
                                    {w.emoji}
                                  </span>
                                  <span className="text-sm font-bold text-white truncate">
                                    {w.zh}
                                  </span>
                                </div>
                                <Volume2 className="h-3 w-3 text-slate-500 shrink-0" />
                              </div>
                              <div className="font-mono text-[11px] font-bold text-amber-300 mt-0.5 truncate">
                                {w.pinyin} <span className="text-slate-400 font-normal">({w.vuk})</span>
                              </div>
                              <div className="text-[11px] mt-0.5 leading-snug">
                                <span className="font-bold text-sky-300">{w.en}</span>
                                <span className="mx-1 text-slate-600">·</span>
                                <span className="font-bold text-emerald-300">{w.sr}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* All 4 Option Words (A–D) Full Translations */}
                    <div className="space-y-2">
                      <div className="font-mono text-[11px] text-slate-400 uppercase tracking-wider">
                        All 4 Command Words · 四个选项完整翻译 (A–D)
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {currentStep.options.map((opt) => (
                          <button
                            key={`gloss_${opt.id}`}
                            type="button"
                            onClick={() => speakMandarin(opt.zh, sfxMuted)}
                            className={cn(
                              'rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer',
                              opt.isCorrect
                                ? 'border-emerald-500/50 bg-emerald-500/10 hover:border-emerald-400'
                                : 'border-slate-800 bg-[#0E1422] hover:border-cyan-500/50'
                            )}
                          >
                            <div className="flex items-center justify-between gap-1.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={cn(
                                    'font-mono text-[10px] font-bold px-1.5 py-0.5 rounded',
                                    opt.isCorrect
                                      ? 'bg-emerald-400 text-slate-950'
                                      : 'bg-slate-800 text-slate-300'
                                  )}
                                >
                                  {opt.isCorrect ? `${opt.letter} ✓` : opt.letter}
                                </span>
                                <span className="text-base leading-none" aria-hidden="true">
                                  {opt.emoji}
                                </span>
                                <span className="text-sm font-bold text-white truncate">
                                  {opt.zh}
                                </span>
                              </div>
                              <Volume2 className="h-3 w-3 text-slate-500 shrink-0" />
                            </div>
                            <div className="font-mono text-[11px] font-bold text-amber-300 mt-1 truncate">
                              {opt.pinyin} <span className="text-slate-400 font-normal">({opt.vuk})</span>
                            </div>
                            <div className="text-[11px] mt-0.5 leading-snug">
                              <span className="font-bold text-sky-300">{opt.en}</span>
                              <span className="mx-1 text-slate-600">·</span>
                              <span className="font-bold text-emerald-300">{opt.sr}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* ================================================================== */}
      {/* HQ TRANSMISSION BRIEFING MODAL (On-Demand — Zero Main-Screen Bloat)*/}
      {/* ================================================================== */}
      <AnimatePresence>
        {isHqModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsHqModalOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-700 bg-[#0B0F18] text-white shadow-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between bg-[#F4F5F7] text-slate-950 px-5 py-3 border-b border-slate-300">
                <div className="flex items-center gap-2">
                  <Radio className="h-4 w-4 text-slate-800" />
                  <span className="text-sm font-bold">
                    总部电报 · {currentMission.hqTransmission.senderZh}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsHqModalOpen(false)}
                  aria-label="Close HQ message"
                  className="rounded-lg p-1 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 font-mono text-xs text-slate-400">
                  <span>{currentMission.hqTransmission.stardate}</span>
                  <button
                    type="button"
                    onClick={() => speakMandarin(currentMission.hqTransmission.bodyZh, sfxMuted)}
                    className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                <div className="text-sm font-bold text-amber-300">
                  {currentMission.hqTransmission.subjectZh}
                </div>
                <p className="text-sm text-white leading-relaxed">
                  {currentMission.hqTransmission.bodyZh}
                </p>
                <p className="font-mono text-xs text-cyan-300 leading-relaxed">
                  {currentMission.hqTransmission.bodyPinyin}
                </p>
                <div className="text-xs text-slate-300 space-y-1 border-t border-slate-800 pt-3">
                  <p>{currentMission.hqTransmission.bodyEn}</p>
                  <p className="text-slate-400">{currentMission.hqTransmission.bodySr}</p>
                </div>

                <div className="border-t border-slate-800 pt-3 space-y-2">
                  <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                    <span>Key Sector Words</span>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {currentMission.hqTransmission.keyTerms.map((term) => (
                      <button
                        key={term.zh}
                        type="button"
                        onClick={() => speakMandarin(term.zh, sfxMuted)}
                        className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/80 hover:border-cyan-500/40 px-3 py-2 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-base" aria-hidden="true">{term.emoji}</span>
                          <span className="text-sm font-bold text-white">{term.zh}</span>
                          <span className="font-mono text-xs text-cyan-300">{term.pinyin}</span>
                        </div>
                        <span className="text-xs text-slate-400 truncate">
                          {term.en} · {term.sr}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================================================================== */}
      {/* MISSION STORY INTRO, CREW BIOGRAPHIES & BRANCHING DIALOGUES MODALS */}
      {/* ================================================================== */}
      <MissionIntroModal
        isOpen={isIntroModalOpen}
        level={activeLevel}
        sfxMuted={sfxMuted}
        onSpeak={(text) => speakMandarin(text, sfxMuted)}
        onClose={() => setIsIntroModalOpen(false)}
      />

      <CrewBiographiesModal
        isOpen={isOfficerModalOpen}
        heroClassId={heroClassId}
        officerGender={officerGender}
        tagDraft={tagDraft}
        officerLevel={officerLevelInfo.level}
        officerTierEn={officerLevelInfo.tierTitleEn}
        officerTierZh={officerLevelInfo.tierTitleZh}
        onChangeTagDraft={setTagDraft}
        onSaveBattleTag={handleSaveBattleTag}
        onSelectOfficer={handleSelectOfficer}
        onSelectGender={handleSelectOfficerGender}
        onSpeak={(text) => speakMandarin(text, sfxMuted)}
        onOpenDialogueForCrew={handleOpenDialogueForCrew}
        onClose={() => setIsOfficerModalOpen(false)}
      />

      <CrewDialoguesModal
        isOpen={isDialogueModalOpen}
        initialTab={dialogueInitialTab}
        initialDialogueId={dialogueInitialId}
        highestLevelUnlocked={effectiveHighestLevel}
        unlockedChapterIds={progress.unlockedChapterIds || []}
        officerGender={officerGender}
        battleTag={battleTag}
        onUnlockChapter={handleUnlockChapter}
        onSpeak={(text) => speakMandarin(text, sfxMuted)}
        onClose={() => setIsDialogueModalOpen(false)}
      />
    </div>
  );
};

export default SpaceOdysseyGame;

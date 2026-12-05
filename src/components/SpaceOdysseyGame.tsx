import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Radio,
  Compass,
  Shield,
  Cpu,
  BookOpen,
  RotateCcw,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  UserCheck,
  Terminal,
  Eye,
  Lock,
  Play,
  Award,
  Layers,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  SpaceCockpitViewport,
  type CockpitFlightMode,
  type CockpitEffectTrigger,
} from './SpaceCockpitViewport';
import palEyeImg from '../assets/images/pal_9000_eye_1796501201428.jpg';
import {
  BRIDGE_COMMANDS,
  BRIDGE_COMMAND_MAP,
  ODYSSEY_MISSIONS,
  type BridgeCommand,
  type DashboardCommandGroup,
  type TerminalChoiceOption,
} from '../data/spaceOdysseyMissions';
import {
  HERO_CLASSES,
  HERO_CLASS_LIST,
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
type BridgeBottomTab = 'dictionary' | 'hq_archive' | 'flight_log';
type PalMood = 'nominal' | 'awaiting' | 'alert' | 'success';

interface FlightLogEntry {
  id: string;
  timestamp: string;
  actor: 'PAL-9000' | 'COMMANDER' | 'HQ';
  zh: string;
  translation: string;
  tone: 'info' | 'success' | 'warning';
}

interface SpaceOdysseyGameProps {
  user: User | null;
  isDarkMode: boolean;
  onNavigateQuiz?: () => void;
}

const COMMAND_GROUPS: Array<{
  id: DashboardCommandGroup;
  zh: string;
  en: string;
  accentClass: string;
}> = [
  { id: 'propulsion', zh: '推进系统', en: 'Propulsion', accentClass: 'text-amber-400' },
  { id: 'defense', zh: '防御装甲', en: 'Defense', accentClass: 'text-rose-400' },
  { id: 'science', zh: '科学探测', en: 'Science', accentClass: 'text-cyan-400' },
  { id: 'systems', zh: '舰桥维生', en: 'Systems', accentClass: 'text-emerald-400' },
];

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

function getMetricStatus(value: number): { label: string; colorClass: string; barClass: string } {
  if (value >= 65) {
    return { label: 'Nominal', colorClass: 'text-emerald-400', barClass: 'bg-emerald-500' };
  }
  if (value >= 35) {
    return { label: 'Caution', colorClass: 'text-amber-400', barClass: 'bg-amber-500' };
  }
  return { label: 'Critical', colorClass: 'text-rose-400', barClass: 'bg-rose-500' };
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
  const [tagDraft, setTagDraft] = useState(battleTag);

  // Live Cockpit Space Flight Motion & Asteroid Visual FX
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

  // Interactive Bridge UI State
  const [immersionMode, setImmersionMode] = useState<ImmersionMode>('pinyin');
  const [sfxMuted, setSfxMutedState] = useState<boolean>(() => getRpgSfxMuted());
  const [hintRevealed, setHintRevealed] = useState<boolean>(false);
  const [scienceFreeScanUsed, setScienceFreeScanUsed] = useState<boolean>(false);
  const [palMood, setPalMood] = useState<PalMood>('awaiting');
  const [palFeedback, setPalFeedback] = useState<{
    zh: string;
    pinyin: string;
    sr: string;
    en: string;
    tone: 'success' | 'warning';
  } | null>(null);
  const [bridgeFlash, setBridgeFlash] = useState<'none' | 'success' | 'alert' | 'warp'>('none');
  const [bottomTab, setBottomTab] = useState<BridgeBottomTab>('dictionary');
  const [selectedArchiveLevel, setSelectedArchiveLevel] = useState<number>(1);
  const [flightLog, setFlightLog] = useState<FlightLogEntry[]>([
    {
      id: 'boot_01',
      timestamp: '00:00:01',
      actor: 'PAL-9000',
      zh: '探索九号计算机主控已启动。欢迎回到舰桥，指挥官。',
      translation: 'Discovery IX main computer online. Welcome back to the bridge, Commander.',
      tone: 'info',
    },
  ]);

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

  // Hydrate Starfleet Officer, Chinese vocabulary mastery, and Odyssey progress on login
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
      setSelectedArchiveLevel(Math.min(ODYSSEY_MISSIONS.length, Math.max(1, synced.currentLevel)));
    });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const appendLog = useCallback(
    (actor: FlightLogEntry['actor'], zh: string, translation: string, tone: FlightLogEntry['tone']) => {
      const now = new Date();
      const ts = now.toTimeString().slice(0, 8);
      setFlightLog((prev) => [
        { id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, timestamp: ts, actor, zh, translation, tone },
        ...prev.slice(0, 29),
      ]);
    },
    []
  );

  const triggerFlash = useCallback((kind: 'success' | 'alert' | 'warp') => {
    setBridgeFlash(kind);
    window.setTimeout(() => setBridgeFlash('none'), 520);
  }, []);

  const triggerCockpitFx = useCallback((type: CockpitEffectTrigger['type']) => {
    setCockpitFx({ id: Date.now() + Math.random(), type });
  }, []);

  const applyCommandFlightFx = useCallback(
    (cmdId: BridgeCommand['id']) => {
      switch (cmdId) {
        case 'start_engine':
          setFlightMode('boost');
          triggerCockpitFx('boost');
          break;
        case 'shields_up':
          triggerCockpitFx('shield');
          break;
        case 'scan_radar':
          triggerCockpitFx('radar');
          break;
        case 'launch_probe':
          triggerCockpitFx('probe');
          break;
        case 'adjust_course':
          setFlightMode('evade');
          triggerCockpitFx('evade');
          break;
        case 'decelerate_dock':
          setFlightMode('dock');
          triggerCockpitFx('dock');
          break;
        case 'warp_jump':
          setFlightMode('warp');
          triggerCockpitFx('warp');
          break;
        default:
          break;
      }
    },
    [triggerCockpitFx]
  );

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

  const selectSector = (level: number) => {
    if (level > progress.highestLevelUnlocked) return;
    playRpgSfx('transmission');
    setActiveLevel(level);
    setSelectedArchiveLevel(level);
    setStepIndex(0);
    setMissionCleared(false);
    setHintRevealed(false);
    setScienceFreeScanUsed(false);
    setPalFeedback(null);
    setPalMood('awaiting');
    setFlightMode(level === 8 ? 'warp' : level === 4 ? 'dock' : 'cruise');
    triggerCockpitFx('boost');
    const targetMission = ODYSSEY_MISSIONS.find((m) => m.level === level);
    if (targetMission) {
      appendLog(
        'HQ',
        targetMission.hqTransmission.subjectZh,
        targetMission.hqTransmission.subjectEn,
        'info'
      );
      updateAndPersistProgress((prev) => ({
        ...prev,
        currentLevel: level,
        readTransmissionIds: Array.from(new Set([...prev.readTransmissionIds, targetMission.hqTransmission.id])),
      }));
    }
  };

  const advanceStepOrCompleteMission = useCallback(
    (bonusPoints: number, masteredCmdId?: string, extraDeltas?: { hull?: number; energy?: number; oxygen?: number }) => {
      const immersionMultiplier = immersionMode === 'immersion' ? 1.25 : immersionMode === 'pinyin' ? 1.1 : 1.0;
      const captainMultiplier = heroClassId === 'paladin' ? 1.1 : 1.0;
      const pointsEarned = Math.round(bonusPoints * immersionMultiplier * captainMultiplier);

      const isFinalStep = stepIndex >= currentMission.steps.length - 1;
      const engineerBonus = isFinalStep && heroClassId === 'archer' ? 6 : 0;

      if (masteredCmdId) {
        recordMasteredOdysseyTerm(`odyssey_${masteredCmdId}`);
      } else {
        recordMasteredOdysseyTerm(`odyssey_${currentStep.id}`);
      }

      updateAndPersistProgress((prev) => {
        const nextHull = Math.min(100, Math.max(0, prev.hull + (extraDeltas?.hull ?? 0) + (isFinalStep ? 4 : 0)));
        const nextEnergy = Math.min(
          100,
          Math.max(0, prev.energy + (extraDeltas?.energy ?? 0) + engineerBonus)
        );
        const nextOxygen = Math.min(
          100,
          Math.max(0, prev.oxygen + (extraDeltas?.oxygen ?? 0) + engineerBonus)
        );
        const nextHighest = isFinalStep
          ? Math.min(ODYSSEY_MISSIONS.length, Math.max(prev.highestLevelUnlocked, currentMission.level + 1))
          : prev.highestLevelUnlocked;
        const nextCompleted = isFinalStep
          ? Array.from(new Set([...prev.completedMissionIds, currentMission.id]))
          : prev.completedMissionIds;
        const nextMasteredCmds = masteredCmdId
          ? Array.from(new Set([...prev.masteredCommandIds, masteredCmdId]))
          : prev.masteredCommandIds;

        return {
          ...prev,
          currentLevel: isFinalStep ? nextHighest : currentMission.level,
          highestLevelUnlocked: nextHighest,
          completedMissionIds: nextCompleted,
          hull: nextHull,
          energy: nextEnergy,
          oxygen: nextOxygen,
          score: prev.score + pointsEarned,
          masteredCommandIds: nextMasteredCmds,
          readTransmissionIds: Array.from(
            new Set([...prev.readTransmissionIds, currentMission.hqTransmission.id])
          ),
        };
      });

      if (isFinalStep) {
        setMissionCleared(true);
        setPalMood('success');
        setFlightMode('warp');
        playRpgSfx('warp');
        triggerFlash('warp');
        triggerCockpitFx('warp');
        appendLog(
          'PAL-9000',
          currentMission.completionPalZh,
          currentMission.completionPalEn,
          'success'
        );
      } else {
        setPalMood('success');
        playRpgSfx('pal_chime');
        triggerFlash('success');
        window.setTimeout(() => {
          setStepIndex((idx) => Math.min(currentMission.steps.length - 1, idx + 1));
          setHintRevealed(false);
          setPalMood('awaiting');
        }, 900);
      }
    },
    [
      immersionMode,
      heroClassId,
      stepIndex,
      currentMission,
      currentStep.id,
      recordMasteredOdysseyTerm,
      updateAndPersistProgress,
      triggerFlash,
      triggerCockpitFx,
      appendLog,
    ]
  );

  const handleDashboardCommand = (cmd: BridgeCommand) => {
    if (isShipDisabled) return;
    playRpgSfx('console');

    // If mission already cleared or current step expects a screen decision, give helpful interactive feedback!
    if (missionCleared) {
      speakMandarin(cmd.zh, sfxMuted);
      applyCommandFlightFx(cmd.id);
      setPalFeedback({
        zh: `仪表盘测试：「${cmd.zh}」(${cmd.en}) 响应正常。随时可以进入下一个星区。`,
        pinyin: `Yíbiǎopán cèshì: "${cmd.pinyin}" xiǎngyìng zhèngcháng.`,
        sr: `Test table: „${cmd.zh}“ (${cmd.sr}) radi ispravno. Spremni ste za sledeći sektor.`,
        en: `Console test: "${cmd.zh}" (${cmd.en}) responded nominally. Ready for next sector jump.`,
        tone: 'success',
      });
      return;
    }

    if (currentStep.kind === 'terminal_choice') {
      speakMandarin(cmd.zh, sfxMuted);
      setPalMood('awaiting');
      setPalFeedback({
        zh: `指挥官，您按下了「${cmd.zh}」，但当前需要您在上方 PAL 计算机屏幕中选择一个中文回答。`,
        pinyin: `Zhǐhuīguān, nín àn xià le "${cmd.pinyin}", dàn dāngqián xūyào zài shàngfāng PAL píngmù zhōng xuǎnzé huídá.`,
        sr: `Komandante, pritisnuli ste „${cmd.zh}“ (${cmd.sr}), ali sada je potrebno izabrati jednu od 3 opcije na PAL ekranu iznad.`,
        en: `Commander, you pressed "${cmd.zh}" (${cmd.en}), but PAL currently awaits your choice on the main screen above.`,
        tone: 'warning',
      });
      return;
    }

    // Current step expects a specific Chinese dashboard command!
    if (cmd.id === currentStep.requiredCommandId) {
      speakMandarin(cmd.zh, sfxMuted);
      applyCommandFlightFx(cmd.id);
      const replyZh = currentStep.palSuccessZh || `指令「${cmd.zh}」执行成功。`;
      const replyPinyin = currentStep.palSuccessPinyin || cmd.pinyin;
      const replySr = currentStep.palSuccessSr || `Komanda „${cmd.sr}“ uspešno izvršena.`;
      const replyEn = currentStep.palSuccessEn || `Command "${cmd.en}" executed nominally.`;

      setPalFeedback({
        zh: replyZh,
        pinyin: replyPinyin,
        sr: replySr,
        en: replyEn,
        tone: 'success',
      });
      appendLog('COMMANDER', `执行仪表盘指令：${cmd.zh}`, `Executed dashboard command: ${cmd.en}`, 'success');

      // Realistic system effects for maintenance commands
      const extraDeltas =
        cmd.id === 'repair_hull'
          ? { hull: 18, energy: -4 }
          : cmd.id === 'oxygen_cycle'
            ? { oxygen: 18, energy: -3 }
            : cmd.id === 'conserve_energy'
              ? { energy: 16 }
              : { energy: -2 };

      advanceStepOrCompleteMission(120, cmd.id, extraDeltas);
    } else {
      // Wrong Chinese button pressed — apply realistic Kubrick consequence + teach what the button means!
      playRpgSfx('alarm');
      triggerFlash('alert');
      triggerCockpitFx('alert');
      setPalMood('alert');
      speakMandarin(cmd.zh, sfxMuted);

      const rawHullLoss = 10;
      const hullLoss = heroClassId === 'barbarian' ? Math.round(rawHullLoss * 0.65) : rawHullLoss;

      updateAndPersistProgress((prev) => ({
        ...prev,
        hull: Math.max(0, prev.hull - hullLoss),
        energy: Math.max(0, prev.energy - 5),
      }));

      setPalFeedback({
        zh: `抱歉，指挥官。您按下的是「${cmd.zh}」(${cmd.en})，并非当前指令。请重新阅读屏幕上的中文提示。`,
        pinyin: `Bàoqiàn, zhǐhuīguān. Nín àn xià de shì "${cmd.pinyin}", bìngfēi dāngqián zhǐlìng.`,
        sr: `Žao mi je, komandante. Pritisnuli ste „${cmd.zh}“ (${cmd.sr} / ${cmd.en}), što nije tražena komanda. Pokušajte ponovo!`,
        en: `I am sorry, Commander. You pressed "${cmd.zh}" (${cmd.en}), which does not match the active directive. Try again.`,
        tone: 'warning',
      });

      appendLog(
        'PAL-9000',
        `误操作：「${cmd.zh}」未匹配当前任务。船体 -${hullLoss}%`,
        `Mismatch: pressed "${cmd.en}" instead of target directive. Hull -${hullLoss}%`,
        'warning'
      );
    }
  };

  const handleTerminalChoice = (option: TerminalChoiceOption) => {
    if (isShipDisabled || missionCleared) return;
    speakMandarin(option.zh, sfxMuted);

    if (option.isCorrect) {
      triggerCockpitFx('radar');
      setPalFeedback({
        zh: option.palReplyZh,
        pinyin: option.palReplyPinyin,
        sr: option.palReplySr,
        en: option.palReplyEn,
        tone: 'success',
      });
      appendLog('COMMANDER', option.zh, option.en, 'success');
      advanceStepOrCompleteMission(150, undefined, {
        hull: option.hullDelta,
        energy: option.energyDelta,
        oxygen: option.oxygenDelta,
      });
    } else {
      playRpgSfx('alarm');
      triggerFlash('alert');
      triggerCockpitFx('alert');
      setPalMood('alert');

      const hullPenalty =
        option.hullDelta < 0 && heroClassId === 'barbarian'
          ? Math.round(option.hullDelta * 0.65)
          : option.hullDelta;

      updateAndPersistProgress((prev) => ({
        ...prev,
        hull: Math.min(100, Math.max(0, prev.hull + hullPenalty)),
        energy: Math.min(100, Math.max(0, prev.energy + option.energyDelta)),
        oxygen: Math.min(100, Math.max(0, prev.oxygen + option.oxygenDelta)),
      }));

      setPalFeedback({
        zh: option.palReplyZh,
        pinyin: option.palReplyPinyin,
        sr: option.palReplySr,
        en: option.palReplyEn,
        tone: 'warning',
      });
      appendLog('PAL-9000', option.palReplyZh, option.palReplyEn, 'warning');
    }
  };

  const handleEmergencyReboot = () => {
    playRpgSfx('warp');
    setStepIndex(0);
    setMissionCleared(false);
    setHintRevealed(false);
    setPalFeedback(null);
    setPalMood('nominal');
    setFlightMode('cruise');
    updateAndPersistProgress((prev) => ({
      ...prev,
      hull: 100,
      energy: 100,
      oxygen: 100,
    }));
    appendLog(
      'PAL-9000',
      '紧急重启完成。船体、能源与氧气已恢复至 100%。',
      'Emergency reboot complete. Hull, energy, and oxygen restored to 100%.',
      'info'
    );
  };

  const handleUsePalDecoder = () => {
    playRpgSfx('pal_chime');
    setHintRevealed(true);
    if (heroClassId === 'wizard' && !scienceFreeScanUsed) {
      setScienceFreeScanUsed(true);
    }
  };

  const hullMeta = getMetricStatus(progress.hull);
  const energyMeta = getMetricStatus(progress.energy);
  const oxygenMeta = getMetricStatus(progress.oxygen);

  const selectedArchiveMission =
    ODYSSEY_MISSIONS.find((m) => m.level === selectedArchiveLevel) || currentMission;

  const sectorProgressPct = Math.round((progress.completedMissionIds.length / ODYSSEY_MISSIONS.length) * 100);

  return (
    <div className="min-h-screen w-full bg-[#07090E] text-slate-100 rounded-2xl border border-slate-800/90 overflow-hidden shadow-2xl">
      {/* Subtle Kubrick architectural top stripe */}
      <div className="h-1.5 w-full bg-gradient-to-r from-slate-200 via-white to-slate-300" />

      {/* ================================================================ */}
      {/* TOP TELEMETRY RIBBON (Precision Aerospace Header)                */}
      {/* ================================================================ */}
      <div className="border-b border-slate-800 bg-[#0B0F18] px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* Vessel & Sector Identity */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-white whitespace-nowrap">
              Discovery IX · 探索九号
            </h1>
            <span className="text-slate-600" aria-hidden="true">/</span>
            <span className="font-mono text-xs text-amber-400 tabular-nums whitespace-nowrap">
              {currentMission.sectorCode}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
              Level {activeLevel} of {ODYSSEY_MISSIONS.length}
            </span>
            <span className="text-slate-600" aria-hidden="true">·</span>
            <span className="font-mono text-xs text-cyan-400 tabular-nums whitespace-nowrap">
              Score {progress.score.toLocaleString()}
            </span>
          </div>

          {/* Real Ship Telemetry Meters */}
          <div className="grid grid-cols-3 gap-3 sm:gap-5 xl:min-w-[380px]">
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-300">船体 Hull</span>
                <span className={cn('tabular-nums font-semibold', hullMeta.colorClass)}>
                  {progress.hull}% · {hullMeta.label}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-slate-800 overflow-hidden rounded-sm">
                <div
                  className={cn('h-full transition-all duration-300', hullMeta.barClass)}
                  style={{ width: `${progress.hull}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-300">能源 Energy</span>
                <span className={cn('tabular-nums font-semibold', energyMeta.colorClass)}>
                  {progress.energy}% · {energyMeta.label}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-slate-800 overflow-hidden rounded-sm">
                <div
                  className={cn('h-full transition-all duration-300', energyMeta.barClass)}
                  style={{ width: `${progress.energy}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="text-slate-300">氧气 Oxygen</span>
                <span className={cn('tabular-nums font-semibold', oxygenMeta.colorClass)}>
                  {progress.oxygen}% · {oxygenMeta.label}
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full bg-slate-800 overflow-hidden rounded-sm">
                <div
                  className={cn('h-full transition-all duration-300', oxygenMeta.barClass)}
                  style={{ width: `${progress.oxygen}%` }}
                />
              </div>
            </div>
          </div>

          {/* Immersion Scaffolding Controls + Audio + Officer */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 p-0.5"
              role="group"
              aria-label="Chinese dashboard difficulty mode"
            >
              {(
                [
                  { id: 'immersion', label: '纯中文 Pure' },
                  { id: 'pinyin', label: '拼音 Pinyin' },
                  { id: 'helper', label: '翻译 Helper' },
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
                    'px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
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
              onClick={toggleMute}
              aria-label={sfxMuted ? 'Unmute audio' : 'Mute audio'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sfxMuted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-cyan-400" />}
              <span>{sfxMuted ? 'Muted' : 'Audio'}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsOfficerModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCheck className="h-3.5 w-3.5 text-amber-400" />
              <span>Switch Officer</span>
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* PANORAMIC LIVE KUBRICK BRIDGE VIEWPORT (Moving Space & Asteroids)*/}
      {/* ================================================================ */}
      <div className="relative w-full h-[280px] sm:h-[340px] lg:h-[380px] overflow-hidden border-b border-slate-800 bg-black">
        <SpaceCockpitViewport
          orbitalBody={currentMission.orbitalBody}
          flightMode={flightMode}
          effectTrigger={cockpitFx}
          hullPct={progress.hull}
          className="absolute inset-0"
        />

        {/* Dynamic Feedback Scrim (Compositor-only opacity) */}
        <div
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-300',
            bridgeFlash === 'alert'
              ? 'bg-rose-600/25 opacity-100'
              : bridgeFlash === 'warp'
                ? 'bg-cyan-400/25 opacity-100'
                : bridgeFlash === 'success'
                  ? 'bg-emerald-500/15 opacity-100'
                  : 'opacity-0'
          )}
        />

        {/* Light Bottom Edge Scrim so Center Space Window Stays Unobstructed */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090E]/90 via-transparent to-black/25" />

        {/* Top-Left Sector Telemetry Coordinate Overlay */}
        <div className="absolute top-3 left-4 right-4 flex items-start justify-between gap-4">
          <div className="bg-black/75 border border-slate-700/80 px-3.5 py-2 rounded-lg backdrop-blur-sm">
            <div className="font-mono text-[11px] text-amber-400 tabular-nums flex flex-wrap items-center gap-x-2">
              <span>{currentMission.sectorCode} · {currentMission.distanceLabel}</span>
              <span className="text-slate-600" aria-hidden="true">|</span>
              <span className="text-cyan-300">
                {flightMode === 'warp'
                  ? 'WARP · 0.42c'
                  : flightMode === 'boost'
                    ? 'IMPULSE · 62,800 km/h'
                    : flightMode === 'dock'
                      ? 'DOCKING · 1,400 km/h'
                      : flightMode === 'evade'
                        ? 'EVASIVE · 34,200 km/h'
                        : 'CRUISE · 28,400 km/h'}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
              <span className="text-base sm:text-xl font-bold text-white tracking-tight">
                {currentMission.titleZh}
              </span>
              {immersionMode !== 'immersion' && (
                <span className="font-mono text-xs text-cyan-300">
                  {currentMission.titlePinyin}
                </span>
              )}
              {immersionMode === 'helper' && (
                <span className="text-xs text-slate-300">
                  · {currentMission.titleEn}
                </span>
              )}
            </div>
          </div>

          {/* Orbital Sector Radar Vector */}
          <div className="hidden sm:flex items-center gap-3 bg-black/75 border border-slate-700/80 px-3.5 py-2 rounded-lg backdrop-blur-sm">
            <svg viewBox="0 0 120 44" className="h-9 w-28" aria-label="Orbital trajectory vector">
              <line x1="8" y1="22" x2="112" y2="22" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
              {ODYSSEY_MISSIONS.map((m, idx) => {
                const cx = 10 + idx * 14.2;
                const isDone = progress.completedMissionIds.includes(m.id);
                const isCurr = m.level === activeLevel;
                return (
                  <g key={m.id}>
                    <circle
                      cx={cx}
                      cy={22}
                      r={isCurr ? 4.5 : 2.6}
                      fill={isCurr ? '#F59E0B' : isDone ? '#10B981' : '#334155'}
                      stroke={isCurr ? '#FEF3C7' : 'none'}
                      strokeWidth="1"
                    />
                  </g>
                );
              })}
            </svg>
            <div className="text-right font-mono">
              <div className="text-[11px] text-slate-400">Odyssey Route</div>
              <div className="text-xs font-semibold text-white tabular-nums">
                {progress.completedMissionIds.length}/{ODYSSEY_MISSIONS.length} Sectors ({sectorProgressPct}%)
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Viewport Bar: Active Starfleet Officer + Sector Jump Strip */}
        <div className="absolute bottom-3 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          {/* Active Starfleet Officer Lockup */}
          <button
            type="button"
            onClick={() => setIsOfficerModalOpen(true)}
            className="flex items-center gap-3 bg-[#0B0F18]/90 border border-slate-700/90 hover:border-slate-500 rounded-xl px-3 py-2 text-left transition-colors cursor-pointer max-w-sm"
          >
            <div className={cn('h-11 w-11 shrink-0 overflow-hidden rounded-lg border-2 bg-slate-900', activeOfficer.ringClass)}>
              <img
                src={getOfficerPortrait(activeOfficer.id, officerGender)}
                alt={activeOfficer.nameEn}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-bold text-white truncate">
                <span>{battleTag}</span>
                <span className={cn('font-mono text-[11px]', activeOfficer.badgeTextClass)}>
                  {activeOfficer.nameZh} · {activeOfficer.nameEn}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-400 tabular-nums truncate">
                Level {officerLevelInfo.level} {officerLevelInfo.tierTitleEn} ({officerLevelInfo.tierTitleZh}) · {chineseMasteredIds.length} words mastered
              </div>
            </div>
          </button>

          {/* Sector Selector Buttons (Levels 1-8) */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar bg-[#0B0F18]/90 border border-slate-700/90 rounded-xl p-1">
            {ODYSSEY_MISSIONS.map((m) => {
              const unlocked = m.level <= progress.highestLevelUnlocked;
              const completed = progress.completedMissionIds.includes(m.id);
              const isCurrent = m.level === activeLevel;
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => selectSector(m.level)}
                  title={`${m.sectorCode}: ${m.titleZh} (${m.titleEn})`}
                  className={cn(
                    'flex items-center gap-1 rounded-lg px-2.5 py-1.5 font-mono text-xs transition-colors whitespace-nowrap shrink-0 tabular-nums',
                    isCurrent
                      ? 'bg-[#F4F5F7] text-slate-950 font-bold cursor-pointer'
                      : unlocked
                        ? completed
                          ? 'text-emerald-400 hover:bg-slate-800 cursor-pointer'
                          : 'text-slate-300 hover:bg-slate-800 cursor-pointer'
                        : 'text-slate-600 cursor-not-allowed'
                  )}
                >
                  {!unlocked ? (
                    <Lock className="h-3 w-3" />
                  ) : completed ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : null}
                  <span>L{m.level}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ================================================================ */}
      {/* ASYMMETRIC SPLIT BRIDGE CONSOLE                                  */}
      {/* Left: PAL-9000 Optical Unit + Headquarters Comms                 */}
      {/* Right: PAL Main Computer Screen + 12-Button Chinese Dashboard    */}
      {/* ================================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        {/* LEFT COLUMN (4 cols): PAL-9000 AI Core & HQ Transmission */}
        <aside className="lg:col-span-4 bg-[#0B0F18] p-4 sm:p-5 space-y-5">
          {/* PAL-9000 Kubrick Optical Core Unit */}
          <section className="rounded-xl border border-slate-700/80 bg-[#0E1320] overflow-hidden">
            {/* Kubrick Ivory-White Faceplate Header */}
            <div className="flex items-center justify-between bg-[#F4F5F7] px-4 py-2 text-slate-950 border-b border-slate-300">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold tracking-wider">PAL 9000</span>
                <span className="text-slate-400" aria-hidden="true">·</span>
                <span className="text-xs font-semibold text-slate-700">主控人工智能</span>
              </div>
              <span
                className={cn(
                  'font-mono text-[11px] font-bold',
                  palMood === 'alert'
                    ? 'text-rose-700'
                    : palMood === 'success'
                      ? 'text-emerald-700'
                      : 'text-slate-700'
                )}
              >
                {palMood === 'alert'
                  ? '▲ Alert'
                  : palMood === 'success'
                    ? '● Verified'
                    : '● Listening'}
              </span>
            </div>

            <div className="p-4 flex items-center gap-4">
              {/* Iconic Red Optical Lens */}
              <div
                className={cn(
                  'relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-black transition-all duration-300',
                  palMood === 'alert'
                    ? 'border-rose-500 shadow-[0_0_24px_rgba(225,29,72,0.55)]'
                    : palMood === 'success'
                      ? 'border-emerald-500/80 shadow-[0_0_18px_rgba(16,185,129,0.3)]'
                      : 'border-red-700/80 shadow-[0_0_18px_rgba(220,38,38,0.35)]'
                )}
              >
                <img
                  src={palEyeImg}
                  alt="PAL-9000 optical lens"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="text-xs font-semibold text-slate-300">
                  Optical Logic Core · PAL
                </div>
                <p className="text-xs leading-relaxed text-slate-400">
                  {activeOfficer.bridgePerkEn}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => speakMandarin(currentStep.palPromptZh, sfxMuted)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-100 hover:bg-slate-800 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
                    <span>Hear PAL (中文)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleUsePalDecoder}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>{hintRevealed ? 'Decoded' : 'Decode Hint'}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Headquarters Incoming Transmission Panel */}
          <section className="rounded-xl border border-slate-800 bg-[#0E1320] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4 text-amber-400 shrink-0" />
                <h2 className="text-sm font-semibold text-white">总部来电 · HQ Message</h2>
              </div>
              <button
                type="button"
                onClick={() => speakMandarin(currentMission.hqTransmission.bodyZh, sfxMuted)}
                className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300 whitespace-nowrap cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Play HQ</span>
              </button>
            </div>

            <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono">
              <span className="text-slate-200 font-sans font-medium">
                {currentMission.hqTransmission.senderZh}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentMission.hqTransmission.stardate}</span>
              <span aria-hidden="true">·</span>
              <span
                className={cn(
                  currentMission.hqTransmission.priority === 'EYES ONLY'
                    ? 'text-rose-400'
                    : currentMission.hqTransmission.priority === 'PRIORITY'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                )}
              >
                {currentMission.hqTransmission.priority}
              </span>
            </div>

            <div className="text-sm font-semibold text-amber-300 leading-snug">
              {currentMission.hqTransmission.subjectZh}
              {immersionMode === 'helper' && (
                <span className="block text-xs font-normal text-slate-400 mt-0.5">
                  {currentMission.hqTransmission.subjectEn} · {currentMission.hqTransmission.subjectSr}
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-100">
              {currentMission.hqTransmission.bodyZh}
            </p>

            {immersionMode !== 'immersion' && (
              <p className="font-mono text-xs leading-relaxed text-cyan-300/90">
                {currentMission.hqTransmission.bodyPinyin}
              </p>
            )}

            {(immersionMode === 'helper' || hintRevealed) && (
              <div className="space-y-1 pt-2 border-t border-slate-800/80 text-xs leading-relaxed text-slate-300">
                <p>{currentMission.hqTransmission.bodyEn}</p>
                <p className="text-slate-400">{currentMission.hqTransmission.bodySr}</p>
              </div>
            )}

            {/* Key Chinese Vocabulary Terms from HQ Briefing */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="text-[11px] font-medium text-slate-400">
                Key Mission Vocabulary (tap to pronounce)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5">
                {currentMission.hqTransmission.keyTerms.map((term) => (
                  <button
                    key={term.zh}
                    type="button"
                    onClick={() => speakMandarin(term.zh, sfxMuted)}
                    className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900/70 hover:border-cyan-500/40 px-2.5 py-1.5 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="text-sm font-bold text-white">{term.zh}</span>
                      {immersionMode !== 'immersion' && (
                        <span className="ml-2 font-mono text-[11px] text-cyan-300">
                          {term.pinyin}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 truncate">
                      {immersionMode === 'immersion' ? '🔊' : `${term.en} / ${term.sr}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </aside>

        {/* RIGHT COLUMN (8 cols): MAIN COMPUTER SCREEN + CHINESE DASHBOARD */}
        <div className="lg:col-span-8 bg-[#07090E] p-4 sm:p-6 space-y-6">
          {/* ============================================================== */}
          {/* PAL-9000 MAIN COMPUTER MONITOR (Mission Updates & Choices)     */}
          {/* ============================================================== */}
          <section className="rounded-xl border border-slate-700/90 bg-[#0A0F1A] overflow-hidden">
            {/* Kubrick Computer Screen Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-[#111827] px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-cyan-400 shrink-0" />
                <span className="text-xs font-semibold text-white">
                  PAL-9000 舰桥计算机屏幕 · Bridge Computer
                </span>
              </div>

              {/* 3-Step Mission Phase Progress */}
              <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                {currentMission.steps.map((st, idx) => {
                  const done = missionCleared || idx < stepIndex;
                  const active = !missionCleared && idx === stepIndex;
                  return (
                    <span
                      key={st.id}
                      className={cn(
                        'px-2 py-0.5 rounded',
                        done
                          ? 'text-emerald-400 font-semibold'
                          : active
                            ? 'bg-amber-500/20 text-amber-300 font-bold'
                            : 'text-slate-500'
                      )}
                    >
                      {done ? '●' : active ? '▸' : '○'} {idx + 1}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Computer Screen Content */}
            <div className="p-5 sm:p-6 space-y-5">
              {isShipDisabled ? (
                /* Ship Failure Recovery State (No Dead-End Loops) */
                <div className="space-y-4 py-4">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-sm">
                    <AlertTriangle className="h-5 w-5" />
                    <span>系统紧急保护启动 · Critical Hull or Life-Support Breach</span>
                  </div>
                  <p className="text-base text-slate-200 leading-relaxed">
                    探索九号因多次错误指令进入休眠保护模式。PAL 已保留你的已学词汇与星区进度，点击下方按钮立即重启舰桥系统。
                  </p>
                  <p className="text-sm text-slate-400">
                    Discovery IX entered emergency stasis after misread commands. Your vocabulary progress and unlocked levels are safe—reboot the bridge to retry this sector at 100% integrity.
                  </p>
                  <button
                    type="button"
                    onClick={handleEmergencyReboot}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F4F5F7] hover:bg-white px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Reboot & Retry Sector</span>
                  </button>
                </div>
              ) : missionCleared ? (
                /* Mission Sector Complete View */
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
                    <Award className="h-5 w-5" />
                    <span>
                      星区任务完成 · Sector {currentMission.level} Cleared ({currentMission.titleEn})
                    </span>
                  </div>

                  <div className="space-y-2">
                    <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                      {currentMission.completionPalZh}
                    </p>
                    <p className="font-mono text-xs text-cyan-300">
                      {currentMission.completionPalPinyin}
                    </p>
                    <p className="text-sm text-slate-300">{currentMission.completionPalEn}</p>
                    <p className="text-xs text-slate-400">{currentMission.completionPalSr}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {activeLevel < ODYSSEY_MISSIONS.length ? (
                      <button
                        type="button"
                        onClick={() => selectSector(activeLevel + 1)}
                        className="inline-flex items-center gap-2 rounded-lg bg-amber-400 hover:bg-amber-300 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Next Sector (Level {activeLevel + 1})</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => selectSector(1)}
                        className="inline-flex items-center gap-2 rounded-lg bg-cyan-400 hover:bg-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Play className="h-4 w-4" />
                        <span>Play Campaign Again (Pure Chinese)</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => selectSector(activeLevel)}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Replay Sector</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* Active Mission Step on PAL Computer Screen */
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentMission.id}_${currentStep.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18 }}
                    className="space-y-4"
                  >
                    {/* Step Metadata Line (Unboxed Zero-Pill Discipline) */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-amber-400">
                          {currentStep.phaseLabelZh}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{currentStep.phaseLabelEn}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-cyan-300">
                          {currentStep.kind === 'dashboard'
                            ? 'Action: Press Chinese Dashboard Control'
                            : 'Action: Choose Reply on Screen'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakMandarin(currentStep.palPromptZh, sfxMuted)}
                        className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium whitespace-nowrap cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>
                    </div>

                    {/* PAL's Primary Chinese Mission Update */}
                    <div className="space-y-2">
                      <p className="text-lg sm:text-2xl font-bold leading-snug text-white tracking-wide">
                        {currentStep.palPromptZh}
                      </p>

                      {immersionMode !== 'immersion' && (
                        <div className="space-y-0.5">
                          <p className="font-mono text-xs sm:text-sm text-cyan-300 leading-relaxed">
                            {currentStep.palPromptPinyin}
                          </p>
                          <p className="text-xs text-emerald-300/85">
                            Vuk: {currentStep.palPromptVuk}
                          </p>
                        </div>
                      )}

                      {(immersionMode === 'helper' || hintRevealed) && (
                        <div className="pt-2 border-t border-slate-800 space-y-1 text-sm leading-relaxed">
                          <p className="text-slate-200">{currentStep.palPromptEn}</p>
                          <p className="text-xs text-slate-400">{currentStep.palPromptSr}</p>
                        </div>
                      )}
                    </div>

                    {/* Optional Decoded Hint Box */}
                    {hintRevealed && (
                      <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200 space-y-0.5">
                        <div className="font-semibold text-amber-300">PAL Linguistic Hint · 提示</div>
                        <p>{currentStep.hintZh}</p>
                        <p className="text-amber-100/90">
                          {currentStep.hintEn} — {currentStep.hintSr}
                        </p>
                      </div>
                    )}

                    {/* Branching Options if Terminal Choice Step */}
                    {currentStep.kind === 'terminal_choice' && currentStep.options ? (
                      <div className="space-y-2.5 pt-1">
                        {currentStep.options.map((opt, idx) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleTerminalChoice(opt)}
                            className="group w-full rounded-xl border border-slate-700/90 bg-slate-900/80 hover:border-cyan-400/70 hover:bg-slate-800/90 px-4 py-3.5 text-left transition-all cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-baseline gap-2.5">
                                  <span className="font-mono text-xs font-bold text-amber-400 shrink-0">
                                    0{idx + 1}.
                                  </span>
                                  <span className="text-base font-bold text-white group-hover:text-cyan-200 transition-colors">
                                    {opt.zh}
                                  </span>
                                </div>
                                {immersionMode !== 'immersion' && (
                                  <div className="pl-7 font-mono text-xs text-cyan-300/90">
                                    {opt.pinyin}{' '}
                                    <span className="text-slate-500">· {opt.vuk}</span>
                                  </div>
                                )}
                                {(immersionMode === 'helper' || hintRevealed) && (
                                  <div className="pl-7 text-xs text-slate-300">
                                    {opt.en} · <span className="text-slate-400">{opt.sr}</span>
                                  </div>
                                )}
                              </div>
                              <ChevronRight className="h-4 w-4 text-slate-500 group-hover:text-cyan-400 shrink-0 mt-1" />
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      /* Dashboard Step Callout */
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-4 py-3 text-xs text-cyan-200">
                        <div className="flex items-center gap-2">
                          <Compass className="h-4 w-4 text-cyan-400 shrink-0" />
                          <span>
                            请点击下方驾驶舱中文仪表盘上的对应按钮 · Press the matching Chinese switch on the ship console below.
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {currentStep.vocabFocus.map((v) => (
                            <button
                              key={v.zh}
                              type="button"
                              onClick={() => speakMandarin(v.zh, sfxMuted)}
                              className="font-mono text-xs text-white hover:text-amber-300 underline decoration-slate-600 underline-offset-4 cursor-pointer"
                            >
                              {v.zh}
                              {immersionMode !== 'immersion' ? ` (${v.pinyin})` : ''}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Live PAL Feedback Strip */}
              <AnimatePresence>
                {palFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={cn(
                      'rounded-lg border px-4 py-3 space-y-1 text-xs',
                      palFeedback.tone === 'success'
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span>
                        {palFeedback.tone === 'success'
                          ? '● PAL-9000 Telemetry Confirmed'
                          : '▲ PAL-9000 Command Warning'}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakMandarin(palFeedback.zh, sfxMuted)}
                        className="inline-flex items-center gap-1 opacity-80 hover:opacity-100 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Speak</span>
                      </button>
                    </div>
                    <p className="text-sm font-semibold text-white">{palFeedback.zh}</p>
                    {immersionMode !== 'immersion' && (
                      <p className="font-mono text-[11px] opacity-85">{palFeedback.pinyin}</p>
                    )}
                    <p className="opacity-90">{palFeedback.en}</p>
                    <p className="opacity-75">{palFeedback.sr}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* ============================================================== */}
          {/* PHYSICAL CHINESE SPACESHIP DASHBOARD CONSOLE (12 Controls)     */}
          {/* ============================================================== */}
          <section className="rounded-xl border border-slate-700/90 bg-[#0D121D] overflow-hidden">
            {/* Kubrick Matte-White Control Deck Bezel */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F4F5F7] px-4 py-2.5 text-slate-950 border-b border-slate-300">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-slate-800 shrink-0" />
                <h2 className="text-xs sm:text-sm font-bold tracking-tight">
                  驾驶舱中文控制台 · Spaceship Chinese Command Deck
                </h2>
              </div>
              <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                {progress.masteredCommandIds.length}/{BRIDGE_COMMANDS.length} Controls Mastered
              </span>
            </div>

            <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              {COMMAND_GROUPS.map((group) => {
                const cmds = BRIDGE_COMMANDS.filter((c) => c.group === group.id);
                return (
                  <div
                    key={group.id}
                    className="rounded-lg border border-slate-800 bg-[#090D16] p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                      <span className={cn('text-xs font-bold', group.accentClass)}>
                        {group.zh}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {immersionMode === 'immersion' ? group.id.toUpperCase() : group.en}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {cmds.map((cmd) => {
                        const isMastered = progress.masteredCommandIds.includes(cmd.id);
                        const isHintedTarget =
                          hintRevealed &&
                          !missionCleared &&
                          currentStep.kind === 'dashboard' &&
                          currentStep.requiredCommandId === cmd.id;

                        return (
                          <div key={cmd.id} className="flex items-stretch gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDashboardCommand(cmd)}
                              disabled={isShipDisabled}
                              className={cn(
                                'flex-1 min-h-[48px] rounded-lg border px-3 py-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2',
                                isHintedTarget
                                  ? 'border-amber-400 bg-amber-500/15 ring-1 ring-amber-400/60'
                                  : 'border-slate-700/80 bg-[#121928] hover:border-slate-500 hover:bg-[#172135] active:scale-[0.99]'
                              )}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-base font-bold text-white tracking-wide">
                                    {cmd.zh}
                                  </span>
                                  {isMastered && (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                  )}
                                </div>
                                {immersionMode !== 'immersion' && (
                                  <div className="font-mono text-[11px] text-cyan-300/90 truncate">
                                    {cmd.pinyin}
                                  </div>
                                )}
                                {immersionMode === 'helper' && (
                                  <div className="text-[11px] text-slate-400 truncate">
                                    {cmd.en} · {cmd.sr}
                                  </div>
                                )}
                              </div>
                              <span className="font-mono text-[10px] text-slate-500 shrink-0 tabular-nums">
                                {cmd.code}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => speakMandarin(cmd.zh, sfxMuted)}
                              aria-label={`Pronounce ${cmd.zh}`}
                              title={`Pronounce ${cmd.zh} (${cmd.pinyin})`}
                              className="w-10 shrink-0 rounded-lg border border-slate-800 bg-slate-900/90 hover:border-cyan-500/50 hover:text-cyan-300 text-slate-400 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ============================================================== */}
          {/* BOTTOM BRIDGE TABS: Dictionary / HQ Archive / Flight Log       */}
          {/* ============================================================== */}
          <section className="rounded-xl border border-slate-800 bg-[#0B0F18] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
              <div className="flex items-center gap-1" role="tablist">
                {(
                  [
                    { id: 'dictionary', label: '驾驶舱词典 · Bridge Dictionary', icon: BookOpen },
                    { id: 'hq_archive', label: '总部档案 · HQ Archive', icon: Radio },
                    { id: 'flight_log', label: '航行日志 · Ship Log', icon: Layers },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={bottomTab === tab.id}
                      onClick={() => setBottomTab(tab.id)}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer',
                        bottomTab === tab.id
                          ? 'bg-slate-800 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-4">
              {bottomTab === 'dictionary' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {BRIDGE_COMMANDS.map((cmd) => {
                    const learned = progress.masteredCommandIds.includes(cmd.id);
                    return (
                      <button
                        key={cmd.id}
                        type="button"
                        onClick={() => speakMandarin(cmd.zh, sfxMuted)}
                        className="rounded-lg border border-slate-800 bg-[#0E1422] hover:border-cyan-500/40 p-3 text-left transition-colors cursor-pointer space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-base font-bold text-white">{cmd.zh}</span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {learned ? '● Mastered' : cmd.code}
                          </span>
                        </div>
                        <div className="font-mono text-xs text-cyan-300">
                          {cmd.pinyin} · <span className="text-emerald-300/80">{cmd.vuk}</span>
                        </div>
                        <div className="text-xs text-slate-300">
                          {cmd.en} · <span className="text-slate-400">{cmd.sr}</span>
                        </div>
                        <div className="text-[11px] text-slate-500">{cmd.breakdown}</div>
                      </button>
                    );
                  })}
                </div>
              )}

              {bottomTab === 'hq_archive' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {ODYSSEY_MISSIONS.map((m) => {
                      const unlocked = m.level <= progress.highestLevelUnlocked;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => setSelectedArchiveLevel(m.level)}
                          className={cn(
                            'rounded-md border px-2.5 py-1 font-mono text-xs transition-colors whitespace-nowrap',
                            selectedArchiveLevel === m.level
                              ? 'border-amber-400 bg-amber-500/15 text-amber-300 font-semibold cursor-pointer'
                              : unlocked
                                ? 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600 cursor-pointer'
                                : 'border-slate-900 bg-slate-950 text-slate-600 cursor-not-allowed'
                          )}
                        >
                          HQ-0{m.level} {unlocked ? '' : '🔒'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-[#0E1422] p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-sm font-bold text-amber-300">
                        {selectedArchiveMission.hqTransmission.subjectZh}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakMandarin(selectedArchiveMission.hqTransmission.bodyZh, sfxMuted)
                        }
                        className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Listen</span>
                      </button>
                    </div>
                    <p className="text-sm text-white leading-relaxed">
                      {selectedArchiveMission.hqTransmission.bodyZh}
                    </p>
                    <p className="font-mono text-xs text-cyan-300">
                      {selectedArchiveMission.hqTransmission.bodyPinyin}
                    </p>
                    <p className="text-xs text-slate-300">
                      {selectedArchiveMission.hqTransmission.bodyEn}
                    </p>
                    <p className="text-xs text-slate-400">
                      {selectedArchiveMission.hqTransmission.bodySr}
                    </p>
                  </div>
                </div>
              )}

              {bottomTab === 'flight_log' && (
                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {flightLog.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-start justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0E1422] px-3 py-2 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-slate-500 tabular-nums">{entry.timestamp}</span>
                          <span
                            className={cn(
                              'font-semibold',
                              entry.tone === 'warning'
                                ? 'text-rose-400'
                                : entry.tone === 'success'
                                  ? 'text-emerald-400'
                                  : 'text-cyan-400'
                            )}
                          >
                            {entry.actor}
                          </span>
                        </div>
                        <p className="text-slate-100 font-medium">{entry.zh}</p>
                        <p className="text-slate-400">{entry.translation}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* ================================================================ */}
      {/* STARFLEET OFFICER QUARTERS MODAL (Change Officer & Callsign)     */}
      {/* ================================================================ */}
      <AnimatePresence>
        {isOfficerModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOfficerModalOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#0B0F18] text-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
            >
              <div className="flex items-center justify-between bg-[#F4F5F7] text-slate-950 px-5 py-3.5 border-b border-slate-300">
                <div>
                  <div className="font-mono text-[11px] font-semibold text-slate-600">
                    Starfleet Personnel Registry · 船员档案
                  </div>
                  <h3 className="text-lg font-bold tracking-tight">
                    Select Bridge Officer
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleSaveBattleTag();
                    setIsOfficerModalOpen(false);
                  }}
                  className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Save & Return
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-xl border border-slate-800 bg-[#0F1524] p-3.5">
                  <div className="flex-1 min-w-[200px]">
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Commander Callsign
                    </label>
                    <input
                      type="text"
                      maxLength={20}
                      value={tagDraft}
                      onChange={(e) => setTagDraft(e.target.value)}
                      onBlur={handleSaveBattleTag}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveBattleTag();
                      }}
                      placeholder="Enter callsign..."
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-cyan-400"
                    />
                  </div>

                  {/* Male / Female Starfleet Crew Toggle */}
                  <div>
                    <div className="text-xs font-medium text-slate-400 mb-1">
                      Crew Roster · 军官形象
                    </div>
                    <div
                      className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5"
                      role="group"
                      aria-label="Select male or female Starfleet officers"
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectOfficerGender('male')}
                        className={cn(
                          'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                          officerGender === 'male'
                            ? 'bg-[#F4F5F7] text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-slate-100'
                        )}
                      >
                        Male Officers · 男军官
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectOfficerGender('female')}
                        className={cn(
                          'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                          officerGender === 'female'
                            ? 'bg-[#F4F5F7] text-slate-950 font-semibold'
                            : 'text-slate-400 hover:text-slate-100'
                        )}
                      >
                        Female Officers · 女军官
                      </button>
                    </div>
                  </div>

                  <div className="font-mono md:text-right">
                    <div className="text-[11px] text-slate-400">Current Starfleet Rank</div>
                    <div className="text-base font-bold text-amber-400 tabular-nums">
                      Lv.{officerLevelInfo.level} {officerLevelInfo.tierTitleEn} ({officerLevelInfo.tierTitleZh})
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {HERO_CLASS_LIST.map((officer) => {
                    const selected = officer.id === heroClassId;
                    return (
                      <button
                        key={officer.id}
                        type="button"
                        onClick={() => handleSelectOfficer(officer.id)}
                        className={cn(
                          'group flex flex-col overflow-hidden rounded-xl border text-left transition-all cursor-pointer',
                          selected
                            ? cn(officer.ringClass, 'ring-2 bg-slate-900')
                            : 'border-slate-800 bg-[#0F1524] hover:border-slate-600'
                        )}
                      >
                        <div className="relative aspect-square w-full overflow-hidden bg-black">
                          <img
                            src={getOfficerPortrait(officer.id, officerGender)}
                            alt={`${officerGender === 'male' ? 'Male' : 'Female'} ${officer.nameEn}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          />
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                          <div className="absolute bottom-2.5 inset-x-3">
                            <div className={cn('font-mono text-[11px] font-semibold', officer.badgeTextClass)}>
                              {officer.nameZh} · {officer.pinyinZh}
                            </div>
                            <div className="text-base font-bold text-white leading-tight">
                              {officer.nameEn}
                            </div>
                          </div>
                        </div>

                        <div className="flex-1 p-3 space-y-1.5">
                          <div className="text-[11px] font-medium text-slate-400">
                            {officer.divisionEn}
                          </div>
                          <p className="text-xs text-slate-200 leading-snug">
                            {officer.bridgePerkEn}
                          </p>
                          <div className="pt-2 text-xs font-semibold flex items-center justify-between">
                            <span className={selected ? 'text-emerald-400' : 'text-slate-400'}>
                              {selected ? 'Active Officer' : 'Assign to Bridge'}
                            </span>
                            {selected && <Shield className="h-3.5 w-3.5 text-emerald-400" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SpaceOdysseyGame;

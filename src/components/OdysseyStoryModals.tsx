import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Compass,
  Heart,
  Lock,
  MessageSquare,
  ScrollText,
  Shield,
  Sparkles,
  Volume2,
  X,
  Check,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  CREW_DOSSIERS,
  CREW_DIALOGUES,
  CREATED_CHAPTER_BY_ID,
  MISSION_INTROS,
  getCrewMemberName,
  type CrewDialogueChoice,
  type CrewDialogueScene,
} from '../data/spaceOdysseyStory';
import {
  HERO_CLASSES,
  HERO_CLASS_LIST,
  getOfficerPortrait,
  playRpgSfx,
  type HeroClassId,
  type OfficerGender,
} from '../lib/rpgHeroSystem';
import { cn } from '../lib/utils';

// ============================================================================
// 1. MISSION STORY INTRO MODAL
// ============================================================================
interface MissionIntroModalProps {
  isOpen: boolean;
  level: number;
  sfxMuted: boolean;
  onSpeak: (text: string) => void;
  onClose: () => void;
}

export const MissionIntroModal: React.FC<MissionIntroModalProps> = ({
  isOpen,
  level,
  sfxMuted,
  onSpeak,
  onClose,
}) => {
  const intro = MISSION_INTROS[level] || MISSION_INTROS[1];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/82 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-slate-700/90 bg-[#0A0F1A] text-slate-100 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
          >
            {/* Architectural White Header */}
            <div className="flex items-center justify-between bg-[#F4F5F7] text-slate-950 px-5 py-3.5 border-b border-slate-300">
              <div className="flex items-center gap-2.5 min-w-0">
                <BookOpen className="h-4 w-4 text-slate-800 shrink-0" />
                <div className="min-w-0">
                  <div className="font-mono text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    {intro.chapterLabel} · {intro.stardate}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight truncate">
                    {intro.titleZh} · {intro.titleEn}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close mission intro"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
              {/* Bilingual Subtitle */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-800 pb-3">
                <span className="font-mono text-xs text-cyan-300">{intro.titlePinyin}</span>
                <span className="text-xs text-slate-400">{intro.titleSr}</span>
              </div>

              {/* Mission Story Narrative */}
              <div className="space-y-2.5">
                <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">
                  {intro.narrativeEn}
                </p>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                  {intro.narrativeSr}
                </p>
              </div>

              {/* Opening Chinese Bridge Transmission */}
              <div className="rounded-xl border border-cyan-500/25 bg-[#0D1626] p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-amber-300">
                    Bridge Log · 舰桥序言
                  </span>
                  <button
                    type="button"
                    disabled={sfxMuted}
                    onClick={() => onSpeak(intro.openingLineZh)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-xs font-medium text-cyan-300 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                </div>
                <p className="text-base sm:text-lg font-bold text-white leading-snug">
                  “{intro.openingLineZh}”
                </p>
                <p className="font-mono text-xs text-cyan-300">{intro.openingLinePinyin}</p>
                <p className="text-xs text-slate-300">
                  {intro.openingLineEn} · <span className="text-slate-400">{intro.openingLineSr}</span>
                </p>
              </div>

              {/* 3 Key Story Words */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                  <span>Mission Story Vocabulary · 本章关键词</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {intro.keyWords.map((word) => (
                    <button
                      key={word.zh}
                      type="button"
                      onClick={() => onSpeak(word.zh)}
                      className="rounded-xl border border-slate-800 bg-[#0E1524] hover:border-cyan-500/50 p-3 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-lg leading-none" aria-hidden="true">
                            {word.emoji}
                          </span>
                          <span className="text-base font-bold text-white">{word.zh}</span>
                        </div>
                        <Volume2 className="h-3.5 w-3.5 text-slate-500" />
                      </div>
                      <div className="font-mono text-[11px] text-cyan-300 mt-1">
                        {word.pinyin} <span className="text-slate-500">({word.vuk})</span>
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        {word.en} · <span className="text-slate-400">{word.sr}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Launch Action */}
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playRpgSfx('console');
                    onClose();
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#F4F5F7] hover:bg-white px-5 py-2.5 text-xs font-bold text-slate-950 transition-colors cursor-pointer"
                >
                  <span>Begin Sol {intro.level} · 开始任务</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// 2. CREW BIOGRAPHIES & OFFICER QUARTERS MODAL
// ============================================================================
interface CrewBiographiesModalProps {
  isOpen: boolean;
  heroClassId: HeroClassId;
  officerGender: OfficerGender;
  tagDraft: string;
  officerLevel: number;
  officerTierEn: string;
  officerTierZh: string;
  onChangeTagDraft: (val: string) => void;
  onSaveBattleTag: () => void;
  onSelectOfficer: (id: HeroClassId) => void;
  onSelectGender: (gender: OfficerGender) => void;
  onSpeak: (text: string) => void;
  onOpenDialogueForCrew: (classId: HeroClassId) => void;
  onClose: () => void;
}

export const CrewBiographiesModal: React.FC<CrewBiographiesModalProps> = ({
  isOpen,
  heroClassId,
  officerGender,
  tagDraft,
  officerLevel,
  officerTierEn,
  officerTierZh,
  onChangeTagDraft,
  onSaveBattleTag,
  onSelectOfficer,
  onSelectGender,
  onSpeak,
  onOpenDialogueForCrew,
  onClose,
}) => {
  const [inspectedId, setInspectedId] = useState<HeroClassId>(heroClassId);

  useEffect(() => {
    if (isOpen) {
      setInspectedId(heroClassId);
    }
  }, [isOpen, heroClassId]);

  const inspectedOfficer = HERO_CLASSES[inspectedId] || HERO_CLASSES.paladin;
  const dossier = CREW_DOSSIERS[inspectedId] || CREW_DOSSIERS.paladin;
  const memberName = getCrewMemberName(inspectedId, officerGender);
  const hasDialogue = CREW_DIALOGUES.some((d) => d.crewClassId === inspectedId);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            onSaveBattleTag();
            onClose();
          }}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/82 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl rounded-2xl border border-slate-700 bg-[#0A0F18] text-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#F4F5F7] text-slate-950 px-5 py-3.5 border-b border-slate-300">
              <div>
                <div className="font-mono text-[11px] font-semibold text-slate-600">
                  Ares-9 Mars Station Crew Files · 火星基地船员档案
                </div>
                <h3 className="text-lg font-bold tracking-tight">
                  Mars Crew Biographies & Active Officer
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSaveBattleTag();
                  onClose();
                }}
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Save & Return
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {/* Commander Profile & Gender Toggle Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 rounded-xl border border-slate-800 bg-[#0F1524] p-3.5">
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-xs font-medium text-slate-400 mb-1">
                    Chief Commander Callsign · 总指挥代号
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={tagDraft}
                    onChange={(e) => onChangeTagDraft(e.target.value)}
                    onBlur={onSaveBattleTag}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') onSaveBattleTag();
                    }}
                    placeholder="Enter callsign..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-semibold text-white outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-400 mb-1">
                    Crew Roster · 军官形象
                  </div>
                  <div
                    className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-950 p-0.5"
                    role="group"
                    aria-label="Select male or female crew portraits"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectGender('male')}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        officerGender === 'male'
                          ? 'bg-[#F4F5F7] text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-100'
                      )}
                    >
                      Male · 男军官
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectGender('female')}
                      className={cn(
                        'px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer',
                        officerGender === 'female'
                          ? 'bg-[#F4F5F7] text-slate-950 font-semibold'
                          : 'text-slate-400 hover:text-slate-100'
                      )}
                    >
                      Female · 女军官
                    </button>
                  </div>
                </div>

                <div className="font-mono md:text-right">
                  <div className="text-[11px] text-slate-400">Starfleet Rank</div>
                  <div className="text-base font-bold text-amber-400 tabular-nums">
                    Lv.{officerLevel} {officerTierEn} ({officerTierZh})
                  </div>
                </div>
              </div>

              {/* 5 Crew Selector Cards (Includes Dr. Sofia Lin — Female Team Psychologist) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {HERO_CLASS_LIST.map((officer) => {
                  const isInspected = officer.id === inspectedId;
                  const isActive = officer.id === heroClassId;
                  const name = getCrewMemberName(officer.id, officerGender);
                  return (
                    <button
                      key={officer.id}
                      type="button"
                      onClick={() => {
                        setInspectedId(officer.id);
                        playRpgSfx('console');
                      }}
                      className={cn(
                        'flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer',
                        isInspected
                          ? cn(officer.ringClass, 'ring-2 bg-[#131B2E]')
                          : 'border-slate-800 bg-[#0E1422] hover:border-slate-600'
                      )}
                    >
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-700 bg-black">
                        <img
                          src={getOfficerPortrait(officer.id, officerGender)}
                          alt={name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-white truncate">{name}</div>
                        <div className={cn('font-mono text-[10px] truncate', officer.badgeTextClass)}>
                          {officer.nameZh} · {officer.nameEn}
                        </div>
                        {isActive ? (
                          <div className="text-[10px] font-semibold text-emerald-400 mt-0.5 truncate">
                            ✓ Active on Bridge
                          </div>
                        ) : officer.femaleTeamOnly ? (
                          <div className="text-[10px] font-medium text-violet-300 mt-0.5 truncate">
                            Female Team · Mind
                          </div>
                        ) : null}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Full Selected Crew Member Biography Dossier */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-slate-800 bg-[#0D1322] p-4 sm:p-5">
                {/* Left Portrait & Assignment Column */}
                <div className="lg:col-span-4 space-y-3.5">
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-slate-700 bg-black">
                    <img
                      src={getOfficerPortrait(inspectedOfficer.id, officerGender)}
                      alt={memberName}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 inset-x-3.5">
                      <div className={cn('font-mono text-xs font-semibold', inspectedOfficer.badgeTextClass)}>
                        {dossier.callsignZh} · {dossier.callsignPinyin}
                      </div>
                      <div className="text-lg font-bold text-white leading-tight mt-0.5">
                        {memberName}
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">{dossier.rankEn}</div>
                    </div>
                  </div>

                  {/* Bridge Perk */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3 space-y-1">
                    <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                      Bridge Ability · 舰桥专长
                    </div>
                    <p className="text-xs text-slate-200 leading-relaxed">
                      {inspectedOfficer.bridgePerkEn}
                    </p>
                  </div>

                  {/* Assign & Dialogue Buttons */}
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectOfficer(inspectedOfficer.id)}
                      className={cn(
                        'w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer',
                        inspectedOfficer.id === heroClassId
                          ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                          : 'bg-[#F4F5F7] hover:bg-white text-slate-950'
                      )}
                    >
                      <Shield className="h-3.5 w-3.5" />
                      <span>
                        {inspectedOfficer.id === heroClassId
                          ? 'Active Bridge Officer'
                          : 'Assign to Bridge'}
                      </span>
                    </button>

                    {hasDialogue && (
                      <button
                        type="button"
                        onClick={() => onOpenDialogueForCrew(inspectedOfficer.id)}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 px-4 py-2 text-xs font-semibold text-cyan-200 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="h-3.5 w-3.5" />
                        <span>Speak with {memberName.split(' ')[0]} · 对话</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Right Biography, Hobbies, Philosophy & Motto Column */}
                <div className="lg:col-span-8 space-y-4">
                  {/* Origin & Biography */}
                  <div className="space-y-1.5">
                    <div className="font-mono text-[11px] text-amber-300 uppercase tracking-wider">
                      Origin · {dossier.originEn}
                    </div>
                    <div className="text-xs text-slate-400">{dossier.originSr}</div>
                    <p className="text-sm text-slate-100 leading-relaxed pt-1">{dossier.bioEn}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{dossier.bioSr}</p>
                  </div>

                  {/* Hobbies */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300">
                      <Heart className="h-3.5 w-3.5" />
                      <span>Hobbies & Off-Duty Rituals · 兴趣与爱好</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {dossier.hobbiesEn.map((hobbyEn, idx) => (
                        <div
                          key={hobbyEn}
                          className="rounded-lg border border-slate-800/90 bg-[#0F1627] px-3 py-2"
                        >
                          <div className="text-xs font-medium text-slate-100">{hobbyEn}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {dossier.hobbiesSr[idx]}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Philosophy */}
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                      <Compass className="h-3.5 w-3.5" />
                      <span>Philosophy · {dossier.philosophyTitleEn}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {dossier.philosophyEn}
                    </p>
                    <p className="text-xs text-slate-400 leading-relaxed">{dossier.philosophySr}</p>
                  </div>

                  {/* Personal Chinese Motto */}
                  <button
                    type="button"
                    onClick={() => onSpeak(dossier.mottoZh)}
                    className="w-full flex items-center justify-between gap-4 rounded-xl border border-cyan-500/25 bg-[#0E182B] hover:border-cyan-400/60 px-4 py-3 text-left transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5 flex-wrap">
                        <span className="text-lg font-bold text-white">{dossier.mottoZh}</span>
                        <span className="font-mono text-xs text-cyan-300">
                          {dossier.mottoPinyin}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          ({dossier.mottoVuk})
                        </span>
                      </div>
                      <div className="text-xs text-slate-300 mt-0.5">
                        “{dossier.mottoEn}” ·{' '}
                        <span className="text-slate-400">„{dossier.mottoSr}”</span>
                      </div>
                    </div>
                    <Volume2 className="h-4 w-4 text-cyan-300 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// ============================================================================
// 3. CHIEF COMMANDER ↔ CREW DIALOGUES & CREATED CHAPTERS CHRONICLE MODAL
// ============================================================================
interface CrewDialoguesModalProps {
  isOpen: boolean;
  initialTab?: 'dialogues' | 'chapters';
  initialDialogueId?: string;
  highestLevelUnlocked: number;
  unlockedChapterIds: string[];
  officerGender: OfficerGender;
  battleTag: string;
  onUnlockChapter: (chapterId: string, dialogueChoiceId: string) => void;
  onSpeak: (text: string) => void;
  onClose: () => void;
}

export const CrewDialoguesModal: React.FC<CrewDialoguesModalProps> = ({
  isOpen,
  initialTab = 'dialogues',
  initialDialogueId,
  highestLevelUnlocked,
  unlockedChapterIds,
  officerGender,
  battleTag,
  onUnlockChapter,
  onSpeak,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'dialogues' | 'chapters'>(initialTab);
  const [selectedDialogueId, setSelectedDialogueId] = useState<string>(
    initialDialogueId || CREW_DIALOGUES[0].id
  );
  const [selectedChoice, setSelectedChoice] = useState<CrewDialogueChoice | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    if (initialDialogueId) {
      const target = CREW_DIALOGUES.find((d) => d.id === initialDialogueId);
      if (target && highestLevelUnlocked >= target.unlockAtLevel) {
        setSelectedDialogueId(target.id);
        setSelectedChoice(null);
      }
    }
  }, [isOpen, initialTab, initialDialogueId, highestLevelUnlocked]);

  const currentScene: CrewDialogueScene =
    CREW_DIALOGUES.find((d) => d.id === selectedDialogueId) || CREW_DIALOGUES[0];
  const crewName = getCrewMemberName(currentScene.crewClassId, officerGender);
  const crewOfficer = HERO_CLASSES[currentScene.crewClassId] || HERO_CLASSES.wizard;

  const unlockedChapters = unlockedChapterIds
    .map((id) => CREATED_CHAPTER_BY_ID[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const handleSelectScene = (scene: CrewDialogueScene) => {
    if (highestLevelUnlocked < scene.unlockAtLevel) return;
    playRpgSfx('console');
    setSelectedDialogueId(scene.id);
    setSelectedChoice(null);
  };

  const handlePickChoice = (choice: CrewDialogueChoice) => {
    setSelectedChoice(choice);
    onSpeak(choice.zh);
    playRpgSfx('pal_chime');
    onUnlockChapter(choice.createdChapter.id, choice.id);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[125] flex items-center justify-center bg-black/82 backdrop-blur-sm p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl border border-slate-700 bg-[#0A0F18] text-white shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
          >
            {/* Header + Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F4F5F7] text-slate-950 px-5 py-3 border-b border-slate-300">
              <div className="flex items-center gap-2.5">
                <ScrollText className="h-4 w-4 text-slate-800 shrink-0" />
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                    Chief Commander {battleTag} · 总指挥对话与章节
                  </div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight">
                    Crew Dialogues & Story Chapters
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="inline-flex rounded-lg border border-slate-300 bg-slate-200/80 p-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('dialogues')}
                    className={cn(
                      'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer',
                      activeTab === 'dialogues'
                        ? 'bg-slate-950 text-white'
                        : 'text-slate-700 hover:text-slate-950'
                    )}
                  >
                    Dialogues · 对话
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('chapters')}
                    className={cn(
                      'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer tabular-nums',
                      activeTab === 'chapters'
                        ? 'bg-slate-950 text-white'
                        : 'text-slate-700 hover:text-slate-950'
                    )}
                  >
                    My Chapters ({unlockedChapters.length}/{Object.keys(CREATED_CHAPTER_BY_ID).length})
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialogues modal"
                  className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto">
              {activeTab === 'dialogues' ? (
                <>
                  {/* Dialogue Scene Selector Strip */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {CREW_DIALOGUES.map((scene) => {
                      const unlocked = highestLevelUnlocked >= scene.unlockAtLevel;
                      const isSelected = scene.id === currentScene.id;
                      const sceneName = getCrewMemberName(scene.crewClassId, officerGender);
                      const hasCreated = scene.choices.some((c) =>
                        unlockedChapterIds.includes(c.createdChapter.id)
                      );
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => handleSelectScene(scene)}
                          className={cn(
                            'rounded-xl border p-3 text-left transition-all',
                            isSelected
                              ? 'border-cyan-400 bg-[#121C30] ring-1 ring-cyan-400/50 cursor-pointer'
                              : unlocked
                                ? 'border-slate-800 bg-[#0E1422] hover:border-slate-600 cursor-pointer'
                                : 'border-slate-800/60 bg-[#0A0E17] opacity-55 cursor-not-allowed'
                          )}
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                            <span>DIALOGUE 0{scene.order}</span>
                            {!unlocked ? (
                              <span className="inline-flex items-center gap-1 text-slate-500">
                                <Lock className="h-2.5 w-2.5" />
                                Sector {scene.unlockAtLevel}
                              </span>
                            ) : hasCreated ? (
                              <span className="inline-flex items-center gap-0.5 text-emerald-400">
                                <Check className="h-3 w-3" />
                                Created
                              </span>
                            ) : (
                              <span className="text-amber-300">Ready</span>
                            )}
                          </div>
                          <div className="text-xs font-bold text-white mt-1 truncate">
                            {scene.titleEn}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate">{sceneName}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Crew Member Prompt Card */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0E1525] p-4 sm:p-5 space-y-4">
                    <div className="flex items-start gap-3.5">
                      <div
                        className={cn(
                          'h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-black',
                          crewOfficer.ringClass
                        )}
                      >
                        <img
                          src={getOfficerPortrait(currentScene.crewClassId, officerGender)}
                          alt={crewName}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-white">{crewName}</div>
                            <div className="font-mono text-[11px] text-slate-400">
                              {currentScene.settingEn} · {currentScene.settingSr}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSpeak(currentScene.crewLineZh)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-cyan-300 cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                            <span>Hear Officer</span>
                          </button>
                        </div>

                        <div className="mt-3 space-y-1">
                          <p className="text-base sm:text-lg font-bold text-white leading-snug">
                            <span className="mr-1.5" aria-hidden="true">
                              {currentScene.crewLineEmoji}
                            </span>
                            “{currentScene.crewLineZh}”
                          </p>
                          <p className="font-mono text-xs text-cyan-300">
                            {currentScene.crewLinePinyin}
                          </p>
                          <p className="text-xs text-slate-300">
                            {currentScene.crewLineEn} ·{' '}
                            <span className="text-slate-400">{currentScene.crewLineSr}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* 4 Branching Options (A–D) to Create New Story Chapters */}
                    <div className="space-y-2.5 pt-2 border-t border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-amber-300">
                          Chief Commander’s Response · 选择你的回答，开启不同新章节 (A–D)
                        </span>
                        {selectedChoice && (
                          <button
                            type="button"
                            onClick={() => setSelectedChoice(null)}
                            className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Explore Another Branch</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {currentScene.choices.map((choice) => {
                          const isPicked = selectedChoice?.id === choice.id;
                          const alreadyUnlocked = unlockedChapterIds.includes(
                            choice.createdChapter.id
                          );
                          return (
                            <div
                              key={choice.id}
                              role="button"
                              tabIndex={0}
                              onClick={() => handlePickChoice(choice)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  handlePickChoice(choice);
                                }
                              }}
                              className={cn(
                                'group flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer',
                                isPicked
                                  ? 'border-emerald-400 bg-emerald-500/15 ring-1 ring-emerald-400/50'
                                  : 'border-slate-700/80 bg-[#0B101D] hover:border-cyan-400/70 hover:bg-[#111A2E]'
                              )}
                            >
                              <div
                                className={cn(
                                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold border mt-0.5',
                                  isPicked
                                    ? 'border-emerald-400 bg-emerald-400 text-slate-950'
                                    : 'border-slate-700 bg-slate-900 text-slate-300'
                                )}
                              >
                                {choice.letter}
                              </div>

                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex items-start gap-1.5">
                                  <span className="text-base leading-none mt-0.5" aria-hidden="true">
                                    {choice.emoji}
                                  </span>
                                  <span className="text-sm font-bold text-white leading-snug">
                                    {choice.zh}
                                  </span>
                                </div>
                                <div className="font-mono text-[11px] text-cyan-300">
                                  {choice.pinyin}
                                </div>
                                {selectedChoice ? (
                                  <div className="text-xs text-slate-300">
                                    {choice.en} ·{' '}
                                    <span className="text-slate-400">{choice.sr}</span>
                                  </div>
                                ) : (
                                  <div className="font-mono text-[11px] text-slate-500">
                                    {choice.vuk}
                                  </div>
                                )}
                                <div className="flex items-center justify-between pt-1">
                                  <span className="font-mono text-[10px] text-amber-300/90">
                                    → {choice.createdChapter.chapterCode}: {choice.createdChapter.toneLabel}
                                  </span>
                                  {alreadyUnlocked && (
                                    <span className="font-mono text-[10px] text-emerald-400">
                                      Unlocked
                                    </span>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSpeak(choice.zh);
                                }}
                                aria-label={`Pronounce option ${choice.letter}`}
                                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-slate-800 bg-slate-950 text-slate-400 hover:text-cyan-300 cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* POST-CHOICE REVEAL: Crew Reply + New Created Chapter + Full Vocabulary Breakdown */}
                    <AnimatePresence mode="wait">
                      {selectedChoice && (
                        <motion.div
                          key={selectedChoice.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className="space-y-4 pt-3 border-t border-slate-800"
                        >
                          {/* Crew Member Reply */}
                          <div className="rounded-xl border border-slate-700/80 bg-[#0B1220] p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-cyan-300">
                                {crewName} replies · 船员回应
                              </span>
                              <button
                                type="button"
                                onClick={() => onSpeak(selectedChoice.crewReplyZh)}
                                className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 cursor-pointer"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                                <span>Listen</span>
                              </button>
                            </div>
                            <p className="text-sm sm:text-base font-bold text-white">
                              “{selectedChoice.crewReplyZh}”
                            </p>
                            <p className="font-mono text-xs text-cyan-300">
                              {selectedChoice.crewReplyPinyin}
                            </p>
                            <p className="text-xs text-slate-300">
                              {selectedChoice.crewReplyEn} ·{' '}
                              <span className="text-slate-400">{selectedChoice.crewReplySr}</span>
                            </p>
                          </div>

                          {/* Newly Created Chapter Card */}
                          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <Sparkles className="h-4 w-4 text-emerald-400" />
                                <span className="font-mono text-xs font-bold text-emerald-300 uppercase tracking-wider">
                                  New Story Chapter Created · {selectedChoice.createdChapter.chapterCode}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveTab('chapters')}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-white hover:text-emerald-200 cursor-pointer"
                              >
                                <span>Open Chronicle</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div>
                              <div className="text-base sm:text-lg font-bold text-white">
                                {selectedChoice.createdChapter.titleZh} ·{' '}
                                {selectedChoice.createdChapter.titleEn}
                              </div>
                              <div className="font-mono text-xs text-emerald-200/90">
                                {selectedChoice.createdChapter.titlePinyin} ·{' '}
                                <span className="font-sans text-slate-300">
                                  {selectedChoice.createdChapter.titleSr}
                                </span>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                              {selectedChoice.createdChapter.summaryEn}
                            </p>
                            <p className="text-xs text-slate-400 leading-relaxed">
                              {selectedChoice.createdChapter.summarySr}
                            </p>

                            <button
                              type="button"
                              onClick={() => onSpeak(selectedChoice.createdChapter.epilogueZh)}
                              className="w-full flex items-center justify-between gap-3 rounded-lg border border-emerald-500/25 bg-black/30 hover:bg-black/45 px-3.5 py-2.5 text-left transition-colors cursor-pointer"
                            >
                              <div className="min-w-0">
                                <div className="text-sm font-semibold text-white">
                                  “{selectedChoice.createdChapter.epilogueZh}”
                                </div>
                                <div className="font-mono text-[11px] text-cyan-300">
                                  {selectedChoice.createdChapter.epiloguePinyin}
                                </div>
                                <div className="text-xs text-slate-300 mt-0.5">
                                  {selectedChoice.createdChapter.epilogueEn} ·{' '}
                                  <span className="text-slate-400">
                                    {selectedChoice.createdChapter.epilogueSr}
                                  </span>
                                </div>
                              </div>
                              <Volume2 className="h-4 w-4 text-emerald-300 shrink-0" />
                            </button>
                          </div>

                          {/* Key Words Learned in This Dialogue */}
                          <div className="space-y-2">
                            <div className="text-xs font-medium text-slate-400">
                              Key Words in This Dialogue · 本次对话核心词汇 (tap to listen)
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                              {currentScene.keyWords.map((word) => (
                                <button
                                  key={word.zh}
                                  type="button"
                                  onClick={() => onSpeak(word.zh)}
                                  className="rounded-lg border border-slate-800 bg-[#0B101D] hover:border-cyan-500/40 p-2.5 text-left transition-colors cursor-pointer"
                                >
                                  <div className="flex items-center gap-1.5">
                                    <span aria-hidden="true">{word.emoji}</span>
                                    <span className="text-sm font-bold text-white">{word.zh}</span>
                                  </div>
                                  <div className="font-mono text-[10px] text-cyan-300 mt-0.5">
                                    {word.pinyin}
                                  </div>
                                  <div className="text-[11px] text-slate-300 truncate">
                                    {word.en} · {word.sr}
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                /* MY CREATED CHAPTERS CHRONICLE TAB */
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                    <div>
                      <div className="text-sm font-bold text-white">
                        Captain’s Story Chronicle · 舰长编年史
                      </div>
                      <div className="text-xs text-slate-400">
                        Every choice you make with your crew permanently writes a new chapter into
                        your logbook.
                      </div>
                    </div>
                    <span className="font-mono text-xs font-semibold text-emerald-400 tabular-nums">
                      {unlockedChapters.length} / 16 Chapters Unlocked
                    </span>
                  </div>

                  {unlockedChapters.length === 0 ? (
                    <div className="rounded-xl border border-slate-800 bg-[#0D1322] p-8 text-center space-y-3">
                      <ScrollText className="h-8 w-8 text-slate-500 mx-auto" />
                      <div className="text-sm font-semibold text-white">
                        No Custom Chapters Written Yet
                      </div>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Open any Crew Dialogue and choose one of the 4 Chinese responses to forge
                        your first story chapter.
                      </p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('dialogues')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4F5F7] hover:bg-white px-4 py-2 text-xs font-bold text-slate-950 cursor-pointer"
                      >
                        <span>Start First Dialogue</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {unlockedChapters.map((chapter) => (
                        <div
                          key={chapter.id}
                          className="rounded-xl border border-slate-800 bg-[#0D1424] p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="text-amber-300 font-semibold">
                                {chapter.chapterCode}
                              </span>
                              <span className="text-cyan-300">{chapter.toneLabel}</span>
                            </div>
                            <div>
                              <div className="text-base font-bold text-white">
                                {chapter.titleZh} · {chapter.titleEn}
                              </div>
                              <div className="font-mono text-[11px] text-slate-400">
                                {chapter.titlePinyin} · {chapter.titleSr}
                              </div>
                            </div>
                            <p className="text-xs text-slate-200 leading-relaxed">
                              {chapter.summaryEn}
                            </p>
                            <p className="text-[11px] text-slate-400 leading-relaxed">
                              {chapter.summarySr}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSpeak(chapter.epilogueZh)}
                            className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-950/80 hover:border-cyan-500/40 px-3 py-2 text-left transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-white truncate">
                                “{chapter.epilogueZh}”
                              </div>
                              <div className="text-[11px] text-slate-400 truncate">
                                {chapter.epilogueEn}
                              </div>
                            </div>
                            <Volume2 className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

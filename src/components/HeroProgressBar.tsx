import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Sparkles,
  Swords,
  Check,
  X,
  Crown,
  BookOpen,
  UserCheck,
  ChevronRight,
} from 'lucide-react';
import {
  HERO_CLASSES,
  HERO_CLASS_LIST,
  HeroClassId,
  OfficerGender,
  calculateHeroLevel,
  getOfficerPortrait,
  getStoredOfficerGender,
  saveStoredOfficerGender,
  saveCloudHeroProfile,
  playRpgSfx,
} from '../lib/rpgHeroSystem';
import { auth } from '../firebase';
import { cn } from '../lib/utils';

interface HeroProgressBarProps {
  language: 'chinese' | 'hebrew';
  learnedCount: number;
  totalVocabCount: number;
  heroClassId: HeroClassId;
  onSelectHeroClass: (id: HeroClassId) => void;
  battleTag: string;
  onChangeBattleTag: (tag: string) => void;
  onOpenPvpArena?: () => void;
  isDarkMode: boolean;
  isGirlyMode?: boolean;
}

export const HeroProgressBar: React.FC<HeroProgressBarProps> = ({
  language,
  learnedCount,
  totalVocabCount,
  heroClassId,
  onSelectHeroClass,
  battleTag,
  onChangeBattleTag,
  onOpenPvpArena,
  isDarkMode,
}) => {
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);
  const [levelUpBanner, setLevelUpBanner] = useState<number | null>(null);
  const [tagDraft, setTagDraft] = useState(battleTag);
  const [officerGender, setOfficerGender] = useState<OfficerGender>(() =>
    getStoredOfficerGender(auth.currentUser?.uid)
  );

  const hero = HERO_CLASSES[heroClassId] || HERO_CLASSES.paladin;
  const heroPortrait = getOfficerPortrait(hero.id, officerGender);

  const handleToggleGender = (gender: OfficerGender) => {
    setOfficerGender(gender);
    const uid = auth.currentUser?.uid;
    saveStoredOfficerGender(gender, uid);
    playRpgSfx('console');
    if (uid) {
      saveCloudHeroProfile(uid, heroClassId, battleTag, gender);
    }
  };
  const levelInfo = calculateHeroLevel(learnedCount);
  const overallPct = totalVocabCount > 0 ? Math.min(100, Math.round((learnedCount / totalVocabCount) * 100)) : 0;

  const prevLevelRef = useRef<number>(levelInfo.level);
  const prevLearnedRef = useRef<number>(learnedCount);

  useEffect(() => {
    setTagDraft(battleTag);
  }, [battleTag]);

  useEffect(() => {
    const deltaWords = learnedCount - prevLearnedRef.current;
    // Trigger celebration only for genuine gameplay mastery gains (1-2 words at a time), not bulk cloud hydration on login
    if (levelInfo.level > prevLevelRef.current && deltaWords > 0 && deltaWords <= 2) {
      setLevelUpBanner(levelInfo.level);
      playRpgSfx('levelup');
      const timer = setTimeout(() => setLevelUpBanner(null), 4200);
      prevLevelRef.current = levelInfo.level;
      prevLearnedRef.current = learnedCount;
      return () => clearTimeout(timer);
    }
    prevLevelRef.current = levelInfo.level;
    prevLearnedRef.current = learnedCount;
  }, [levelInfo.level, learnedCount]);

  const handleSaveTag = () => {
    const cleaned = tagDraft.trim();
    if (cleaned) {
      onChangeBattleTag(cleaned.slice(0, 20));
    }
  };

  return (
    <div className="space-y-3">
      {/* Main RPG Hero & Learned-Words Progress Card */}
      <div
        className={cn(
          'relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all',
          isDarkMode
            ? 'bg-gradient-to-br from-zinc-950 via-zinc-900/95 to-zinc-950 border-white/10 shadow-xl'
            : 'bg-gradient-to-br from-stone-50 via-white to-stone-100 border-zinc-200 shadow-md',
          hero.cardGlowClass
        )}
      >
        {/* Subtle ambient class glow */}
        <div
          className="pointer-events-none absolute -top-20 -left-16 h-48 w-48 rounded-full opacity-15 blur-3xl"
          style={{ backgroundColor: hero.accentHex }}
        />

        {/* Level Up Celebration Banner */}
        <AnimatePresence>
          {levelUpBanner !== null && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-3 flex items-center justify-between gap-2 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2 text-xs font-black tracking-wide text-amber-300"
            >
              <span className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-amber-400" />
                UNAPREĐENJE ČINA! {hero.nameSr.toUpperCase()} — NIVO {levelUpBanner} ({levelInfo.tierTitleSr})
              </span>
              <Sparkles className="h-4 w-4 text-amber-400" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative z-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Left: Starfleet Officer Portrait + Division & Rank Info */}
          <div className="flex items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsSelectorOpen(true)}
              title="Promeni oficira posade"
              className={cn(
                'group relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-2xl border-2 bg-zinc-900 transition-transform hover:scale-105 cursor-pointer',
                hero.ringClass
              )}
            >
              <img
                src={heroPortrait}
                alt={hero.nameEn}
                referrerPolicy="no-referrer"
                className={cn(
                  'h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-110',
                  hero.portraitScaleClass
                )}
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-1 py-0.5 text-center">
                <span className="font-mono text-[10px] font-black tracking-wider text-amber-300 tabular-nums">
                  LV.{levelInfo.level}
                </span>
              </div>
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className={cn('text-sm sm:text-base font-black tracking-tight', isDarkMode ? 'text-white' : 'text-zinc-900')}>
                  {battleTag}
                </span>
                <span className={cn('text-xs font-bold', hero.badgeTextClass)}>
                  · {hero.nameSr} ({hero.nameZh})
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className={cn('inline-flex items-center gap-1 font-mono uppercase tracking-wider', hero.badgeTextClass)}>
                  <Shield className="h-3 w-3" />
                  Nivo {levelInfo.level} · {levelInfo.tierTitleSr}
                </span>
                <span className="opacity-40" aria-hidden="true">·</span>
                <span className={cn('tabular-nums', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
                  {language === 'chinese' ? 'Kineski Fond' : 'Hebrejski Fond'}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSelectorOpen(true)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap',
                isDarkMode
                  ? 'border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10'
                  : 'border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-100'
              )}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>Oficir / Divizija</span>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
            </button>

            {onOpenPvpArena && (
              <button
                type="button"
                onClick={onOpenPvpArena}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md whitespace-nowrap',
                  'border-amber-400/40 bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white hover:brightness-110'
                )}
              >
                <Swords className="h-3.5 w-3.5" />
                <span>PvP Duel (15 Reči)</span>
              </button>
            )}
          </div>
        </div>

        {/* Learned-Words Level Progress Bar */}
        <div className="relative z-10 mt-4 space-y-2">
          <div className="flex flex-wrap items-end justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 font-bold">
              <BookOpen className={cn('h-3.5 w-3.5', hero.badgeTextClass)} />
              <span className={isDarkMode ? 'text-zinc-200' : 'text-zinc-800'}>
                Naučeno:{' '}
                <span className="font-mono font-black tabular-nums text-emerald-400">
                  {learnedCount}
                </span>{' '}
                / <span className="font-mono tabular-nums opacity-75">{totalVocabCount}</span> reči
              </span>
              <span className={cn('text-[11px] font-mono tabular-nums', isDarkMode ? 'text-zinc-500' : 'text-zinc-500')}>
                ({overallPct}%)
              </span>
            </div>

            <div className={cn('text-[11px] font-bold tabular-nums', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
              Nivo {levelInfo.level} → {levelInfo.level + 1}:{' '}
              <span className={cn('font-mono font-black', hero.badgeTextClass)}>
                {levelInfo.wordsInCurrentLevel}/{levelInfo.wordsNeededForNextLevel}
              </span>{' '}
              <span className="opacity-80">
                (još {levelInfo.remainingToNextLevel} {levelInfo.remainingToNextLevel === 1 ? 'reč' : 'reči'})
              </span>
            </div>
          </div>

          {/* Officer Rank Progress Track */}
          <div
            className={cn(
              'relative h-3.5 w-full overflow-hidden rounded-full border p-0.5',
              isDarkMode ? 'border-white/10 bg-black/70' : 'border-zinc-300 bg-zinc-200/90'
            )}
          >
            <motion.div
              initial={false}
              animate={{ width: `${Math.max(4, levelInfo.levelProgressPct)}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              className={cn(
                'relative h-full rounded-full bg-gradient-to-r',
                hero.barGradientClass
              )}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent rounded-full" />
            </motion.div>

            {/* Subtle milestone ticks */}
            <div className="pointer-events-none absolute inset-0 flex justify-between px-[20%] opacity-25">
              <div className="h-full w-px bg-white" />
              <div className="h-full w-px bg-white" />
              <div className="h-full w-px bg-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Starfleet Crew Officer Selection Modal */}
      <AnimatePresence>
        {isSelectorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
            onClick={() => setIsSelectorOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                'relative w-full max-w-4xl rounded-3xl border p-5 sm:p-7 shadow-2xl my-auto max-h-[92vh] overflow-y-auto',
                isDarkMode
                  ? 'border-sky-500/25 bg-gradient-to-b from-slate-900 via-zinc-950 to-black text-white'
                  : 'border-zinc-300 bg-white text-zinc-900'
              )}
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
                <div>
                  <p className="text-xs font-semibold tracking-wide text-sky-400">
                    Zvezdana Flota · Izbor Oficira Posade
                  </p>
                  <h3 className="mt-1 text-xl sm:text-2xl font-black tracking-tight">
                    Izaberi Svog Oficira Zvezdanog Broda
                  </h3>
                  <p className={cn('mt-1 text-xs sm:text-sm', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
                    Više naučenih reči = viši čin oficira. Tvoj oficir te predstavlja u PvP duelima i na komandnom mostu Space Odyssey misije.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsSelectorOpen(false)}
                  className={cn(
                    'rounded-xl border p-2 transition-colors cursor-pointer',
                    isDarkMode
                      ? 'border-white/10 bg-white/5 text-zinc-400 hover:text-white'
                      : 'border-zinc-200 bg-zinc-100 text-zinc-600 hover:text-zinc-900'
                  )}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Officer Callsign Row */}
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold tracking-wide text-zinc-400 mb-1">
                    Pozivni Znak Oficira (Callsign)
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onBlur={handleSaveTag}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTag();
                    }}
                    placeholder="Unesi ime oficira..."
                    className={cn(
                      'w-full rounded-xl border px-3 py-2 text-sm font-bold outline-none transition-colors',
                      isDarkMode
                        ? 'border-white/15 bg-black/60 text-white focus:border-sky-400'
                        : 'border-zinc-300 bg-white text-zinc-900 focus:border-sky-500'
                    )}
                  />
                </div>
                <div className="flex items-center gap-3 sm:pt-4">
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-zinc-400">
                      Trenutni Čin
                    </div>
                    <div className="font-mono text-lg font-black text-amber-400 tabular-nums">
                      Nivo {levelInfo.level} · {levelInfo.tierTitleSr} ({learnedCount} reči)
                    </div>
                  </div>
                </div>
              </div>

              {/* Officer Gender Switcher */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <span className={cn('text-xs font-semibold', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
                  Izaberi posadu (Muški / Ženski oficiri):
                </span>
                <div className={cn('inline-flex rounded-xl border p-1', isDarkMode ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-zinc-100')}>
                  <button
                    type="button"
                    onClick={() => handleToggleGender('male')}
                    className={cn(
                      'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                      officerGender === 'male'
                        ? 'bg-sky-500 text-slate-950'
                        : isDarkMode ? 'text-zinc-300 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'
                    )}
                  >
                    Muški Oficiri · Male
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleGender('female')}
                    className={cn(
                      'px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer',
                      officerGender === 'female'
                        ? 'bg-sky-500 text-slate-950'
                        : isDarkMode ? 'text-zinc-300 hover:text-white' : 'text-zinc-600 hover:text-zinc-900'
                    )}
                  >
                    Ženski Oficiri · Female
                  </button>
                </div>
              </div>

              {/* 4 Starfleet Officer Cards */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {HERO_CLASS_LIST.map((cls) => {
                  const isSelected = cls.id === heroClassId;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => {
                        onSelectHeroClass(cls.id);
                        handleSaveTag();
                        playRpgSfx('console');
                      }}
                      className={cn(
                        'group relative flex flex-col overflow-hidden rounded-2xl border text-left transition-all cursor-pointer',
                        isSelected
                          ? cn(cls.ringClass, 'ring-2 scale-[1.01]', cls.cardGlowClass)
                          : isDarkMode
                            ? 'border-white/10 bg-zinc-900/70 hover:border-white/25'
                            : 'border-zinc-200 bg-zinc-50 hover:border-zinc-400'
                      )}
                    >
                      {/* Portrait */}
                      <div className="relative aspect-square w-full overflow-hidden bg-black">
                        <img
                          src={getOfficerPortrait(cls.id, officerGender)}
                          alt={cls.nameEn}
                          referrerPolicy="no-referrer"
                          className={cn(
                            'h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105',
                            cls.portraitScaleClass
                          )}
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

                        {/* Level Crest */}
                        <div className="absolute top-2.5 left-2.5 rounded-lg border border-white/20 bg-black/75 px-2 py-0.5 font-mono text-[10px] font-black text-amber-300 backdrop-blur-sm tabular-nums">
                          LV.{levelInfo.level} · {cls.nameZh}
                        </div>

                        {isSelected && (
                          <div className="absolute top-2.5 right-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-black shadow-lg">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </div>
                        )}

                        <div className="absolute bottom-2.5 inset-x-3">
                          <div className="text-[11px] font-semibold text-zinc-300">
                            {cls.nameEn}
                          </div>
                          <div className="text-lg font-black text-white leading-tight">
                            {cls.nameSr}
                          </div>
                        </div>
                      </div>

                      {/* Division & Bridge Perk Details */}
                      <div className={cn('flex flex-1 flex-col justify-between p-3.5 space-y-2', isDarkMode ? 'bg-zinc-950/90' : 'bg-white')}>
                        <div className="space-y-1.5">
                          <div className={cn('text-[11px] font-bold', cls.badgeTextClass)}>
                            {cls.archetypeSr}
                          </div>
                          <p className={cn('text-xs leading-relaxed', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
                            “{cls.mottoSr}”
                          </p>
                          <p className={cn('text-[11px] leading-snug pt-1 border-t border-white/10', isDarkMode ? 'text-zinc-300' : 'text-zinc-700')}>
                            {cls.bridgePerkSr}
                          </p>
                        </div>

                        {/* Mini Progress Preview */}
                        <div className="pt-2 border-t border-white/10">
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                            <div
                              className={cn('h-full rounded-full bg-gradient-to-r', cls.barGradientClass)}
                              style={{ width: `${Math.max(8, levelInfo.levelProgressPct)}%` }}
                            />
                          </div>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold">
                            <span className={isSelected ? 'text-emerald-400 font-bold' : 'text-zinc-400'}>
                              {isSelected ? 'Aktivan Oficir' : 'Izaberi Oficira'}
                            </span>
                            <span className="font-mono text-zinc-500 tabular-nums">
                              {levelInfo.levelProgressPct}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Footer Confirm */}
              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleSaveTag();
                    setIsSelectorOpen(false);
                  }}
                  className="rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Potvrdi Oficira
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

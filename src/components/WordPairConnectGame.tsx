import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RotateCw,
  Shuffle,
  Volume2,
  Timer,
  CheckCircle2,
  ArrowLeft,
  Eye,
  EyeOff,
  Sparkles,
  Trophy,
  Zap,
  Languages
} from 'lucide-react';
import { cn } from '../lib/utils';

export interface PairConnectWord {
  id: string;
  targetText: string;
  phonetic?: string;
  vuk?: string;
  serbian: string;
  english: string;
  emoji?: string;
  isRtl?: boolean;
}

export interface WordPairConnectGameProps {
  words: PairConnectWord[];
  language: 'chinese' | 'hebrew';
  isDarkMode: boolean;
  isGirlyMode: boolean;
  onSpeak: (text: string, id?: string) => void;
  onBackToQuiz: () => void;
  onRepeatQuizSameSet?: () => void;
  onNewBatchQuiz?: () => void;
  onWordMatched?: (wordId: string) => void;
  title?: string;
  subtitle?: string;
  backLabel?: string;
  repeatQuizLabel?: string;
  newBatchLabel?: string;
  defaultShowPhonetic?: boolean;
}

function fisherYatesShuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WordPairConnectGame: React.FC<WordPairConnectGameProps> = ({
  words,
  language,
  isDarkMode,
  isGirlyMode,
  onSpeak,
  onBackToQuiz,
  onRepeatQuizSameSet,
  onNewBatchQuiz,
  onWordMatched,
  title,
  subtitle,
  backLabel,
  repeatQuizLabel,
  newBatchLabel,
  defaultShowPhonetic = false,
}) => {
  const [leftItems, setLeftItems] = useState<PairConnectWord[]>([]);
  const [rightItems, setRightItems] = useState<PairConnectWord[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [justMatchedId, setJustMatchedId] = useState<string | null>(null);
  const [wrongPair, setWrongPair] = useState<{ leftId: string; rightId: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [meaningLang, setMeaningLang] = useState<'sr' | 'en'>('sr');
  const [showPhonetic, setShowPhonetic] = useState(defaultShowPhonetic);
  const [roundNum, setRoundNum] = useState(1);

  const wrongTimerRef = useRef<any>(null);
  const matchTimerRef = useRef<any>(null);

  const clearTimers = useCallback(() => {
    if (wrongTimerRef.current) {
      clearTimeout(wrongTimerRef.current);
      wrongTimerRef.current = null;
    }
    if (matchTimerRef.current) {
      clearTimeout(matchTimerRef.current);
      matchTimerRef.current = null;
    }
  }, []);

  const initBoard = useCallback((incrementRound = false) => {
    clearTimers();
    const uniqueWords: PairConnectWord[] = [];
    const seen = new Set<string>();
    for (const w of words) {
      if (!seen.has(w.id)) {
        seen.add(w.id);
        uniqueWords.push(w);
      }
    }
    setLeftItems(fisherYatesShuffle(uniqueWords));
    setRightItems(fisherYatesShuffle(uniqueWords));
    setSelectedLeftId(null);
    setSelectedRightId(null);
    setMatchedIds(new Set());
    setJustMatchedId(null);
    setWrongPair(null);
    setMistakes(0);
    setStreak(0);
    setBestStreak(0);
    setElapsedSec(0);
    setIsCompleted(false);
    if (incrementRound) {
      setRoundNum(prev => prev + 1);
    }
  }, [words, clearTimers]);

  useEffect(() => {
    initBoard(false);
    return () => clearTimers();
  }, [initBoard, clearTimers]);

  useEffect(() => {
    if (isCompleted || leftItems.length === 0) return;
    const interval = setInterval(() => {
      setElapsedSec(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isCompleted, leftItems.length]);

  const evaluatePair = useCallback((leftId: string, rightId: string) => {
    const leftWord = leftItems.find(w => w.id === leftId);
    const rightWord = rightItems.find(w => w.id === rightId);
    if (!leftWord || !rightWord) return;

    // Also allow matching if two distinct entries happen to share identical displayed translation
    const leftDisplayMeaning = (meaningLang === 'sr' ? leftWord.serbian : leftWord.english).trim().toLowerCase();
    const rightDisplayMeaning = (meaningLang === 'sr' ? rightWord.serbian : rightWord.english).trim().toLowerCase();
    const isMatch = leftId === rightId || leftDisplayMeaning === rightDisplayMeaning;

    if (isMatch) {
      setJustMatchedId(leftId);
      onSpeak(leftWord.targetText, `pair-ok-${leftWord.id}`);
      if (onWordMatched) {
        onWordMatched(leftId);
      }
      setStreak(prev => {
        const next = prev + 1;
        setBestStreak(b => Math.max(b, next));
        return next;
      });

      matchTimerRef.current = setTimeout(() => {
        setMatchedIds(prev => {
          const next = new Set(prev);
          next.add(leftId);
          next.add(rightId);
          if (next.size >= leftItems.length) {
            setIsCompleted(true);
          }
          return next;
        });
        setJustMatchedId(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
        matchTimerRef.current = null;
      }, 280);
    } else {
      setWrongPair({ leftId, rightId });
      setMistakes(prev => prev + 1);
      setStreak(0);
      wrongTimerRef.current = setTimeout(() => {
        setWrongPair(null);
        setSelectedLeftId(null);
        setSelectedRightId(null);
        wrongTimerRef.current = null;
      }, 520);
    }
  }, [leftItems, rightItems, meaningLang, onSpeak, onWordMatched]);

  const handleSelectLeft = (word: PairConnectWord) => {
    if (matchedIds.has(word.id) || justMatchedId) return;
    if (wrongPair) {
      clearTimers();
      setWrongPair(null);
      setSelectedRightId(null);
    }

    onSpeak(word.targetText, `pair-tap-${word.id}`);

    if (selectedLeftId === word.id) {
      setSelectedLeftId(null);
      return;
    }

    setSelectedLeftId(word.id);
    if (selectedRightId) {
      evaluatePair(word.id, selectedRightId);
    }
  };

  const handleSelectRight = (word: PairConnectWord) => {
    if (matchedIds.has(word.id) || justMatchedId) return;
    if (wrongPair) {
      clearTimers();
      setWrongPair(null);
      setSelectedLeftId(null);
    }

    if (selectedRightId === word.id) {
      setSelectedRightId(null);
      return;
    }

    setSelectedRightId(word.id);
    if (selectedLeftId) {
      evaluatePair(selectedLeftId, word.id);
    }
  };

  const totalPairs = leftItems.length;
  const matchedCount = matchedIds.size;
  const progressPct = totalPairs > 0 ? Math.round((matchedCount / totalPairs) * 100) : 0;
  const accuracy = matchedCount + mistakes > 0
    ? Math.round((matchedCount / (matchedCount + mistakes)) * 100)
    : 100;

  const formattedTime = useMemo(() => {
    const mins = Math.floor(elapsedSec / 60);
    const secs = elapsedSec % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, [elapsedSec]);

  const targetFlag = language === 'chinese' ? '🇨🇳' : '🇮🇱';
  const targetLabel = language === 'chinese' ? 'Kineski (中文)' : 'Hebrejski (עִבְרִית)';
  const meaningFlag = meaningLang === 'sr' ? '🇭🇷' : '🇬🇧';
  const meaningLabel = meaningLang === 'sr' ? 'Srpski / Hrvatski' : 'English';
  const useTwoSubCols = totalPairs >= 10;

  return (
    <div className="space-y-4">
      {/* TOP CONTROL BAR */}
      <div className={cn(
        "p-4 rounded-3xl border space-y-3 shadow-xl",
        isDarkMode
          ? "bg-zinc-950/95 border-zinc-800"
          : "bg-white border-zinc-200"
      )}>
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={onBackToQuiz}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95",
                isDarkMode
                  ? "bg-zinc-900 border-zinc-700 text-zinc-300 hover:text-white hover:border-zinc-500"
                  : "bg-zinc-100 border-zinc-300 text-zinc-700 hover:bg-zinc-200"
              )}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{backLabel || 'Nazad na Kviz'}</span>
            </button>
            <div>
              <h3 className={cn(
                "text-sm sm:text-base font-black flex items-center gap-1.5 flex-wrap",
                isDarkMode ? "text-white" : "text-zinc-900"
              )}>
                <span>{title || `🧩 Spoji Parove (${totalPairs} Reči)`}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/30">
                  Krug #{roundNum}
                </span>
              </h3>
              <p className="text-[11px] text-zinc-400 italic">
                {subtitle || 'Repetitio est mater studiorum — poveži svaku reč sa njenim prevodom!'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Toggle Serbian vs English right column */}
            <button
              type="button"
              onClick={() => setMeaningLang(prev => prev === 'sr' ? 'en' : 'sr')}
              className={cn(
                "px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer",
                isDarkMode
                  ? "bg-blue-950/50 border-blue-500/40 text-sky-300 hover:bg-blue-900/50"
                  : "bg-blue-50 border-blue-300 text-blue-800 hover:bg-blue-100"
              )}
              title="Prebaci desnu kolonu između srpskog i engleskog jezika"
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{meaningLang === 'sr' ? '🇭🇷 Srpski' : '🇬🇧 English'}</span>
            </button>

            {/* Toggle phonetic reading hint */}
            <button
              type="button"
              onClick={() => setShowPhonetic(prev => !prev)}
              className={cn(
                "px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer",
                showPhonetic
                  ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                  : isDarkMode
                    ? "bg-zinc-900 border-zinc-700 text-zinc-400 hover:text-zinc-200"
                    : "bg-zinc-100 border-zinc-300 text-zinc-600"
              )}
              title="Prikaži ili sakrij izgovor ispod reči"
            >
              {showPhonetic ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{language === 'chinese' ? 'Pinyin' : 'Vuk'}</span>
            </button>

            {/* Repeat same 15-word set */}
            <button
              type="button"
              onClick={() => initBoard(true)}
              className={cn(
                "px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer active:scale-95",
                isDarkMode
                  ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/50"
                  : "bg-emerald-50 border-emerald-300 text-emerald-800"
              )}
              title="Promešaj i ponovi isti set reči"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Ponovi Isti Set</span>
            </button>
          </div>
        </div>

        {/* Live Stats + Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono flex-wrap gap-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1 text-sky-400 font-bold">
                <Timer className="w-3.5 h-3.5" /> {formattedTime}
              </span>
              <span className="text-emerald-400 font-bold">
                Spojeno: {matchedCount} / {totalPairs}
              </span>
              <span className="text-amber-400 font-bold">
                Niz: {streak} 🔥
              </span>
              <span className={cn("font-bold", mistakes === 0 ? "text-zinc-400" : "text-rose-400")}>
                Greške: {mistakes}
              </span>
            </div>
            <span className="text-[11px] font-bold text-zinc-400">
              Tačnost: <strong className="text-emerald-400">{accuracy}%</strong>
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-emerald-500 rounded-full"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* MAIN PAIR-CONNECT BOARD (ORANGE TARGET SIDE vs BLUE MEANING SIDE) */}
      {!isCompleted ? (
        <div className={cn(
          "p-3 sm:p-5 rounded-3xl border shadow-2xl space-y-3 sm:space-y-4",
          isDarkMode
            ? "bg-gradient-to-b from-zinc-950 via-[#0b101b] to-zinc-950 border-zinc-800"
            : "bg-gradient-to-b from-slate-50 via-white to-sky-50/40 border-zinc-200"
        )}>
          {/* Flag Header Banners (Inspired by reference image) */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5">
            <div className={cn(
              "p-2.5 sm:p-3 rounded-2xl border flex items-center justify-center gap-2 text-center shadow-sm",
              isDarkMode
                ? "bg-gradient-to-r from-orange-600/25 via-red-600/20 to-orange-600/25 border-orange-500/40"
                : "bg-gradient-to-r from-orange-100 to-red-100 border-orange-300"
            )}>
              <span className="text-2xl sm:text-3xl leading-none select-none">{targetFlag}</span>
              <div className="text-left min-w-0">
                <p className={cn("text-xs sm:text-sm font-black truncate", isDarkMode ? "text-orange-200" : "text-orange-950")}>
                  {targetLabel}
                </p>
                <p className={cn("text-[10px] font-mono hidden sm:block", isDarkMode ? "text-orange-300/80" : "text-orange-700")}>
                  1. Izaberi reč
                </p>
              </div>
            </div>

            <div className={cn(
              "p-2.5 sm:p-3 rounded-2xl border flex items-center justify-center gap-2 text-center shadow-sm",
              isDarkMode
                ? "bg-gradient-to-r from-blue-600/25 via-sky-600/20 to-blue-600/25 border-blue-500/40"
                : "bg-gradient-to-r from-blue-100 to-sky-100 border-blue-300"
            )}>
              <span className="text-2xl sm:text-3xl leading-none select-none">{meaningFlag}</span>
              <div className="text-left min-w-0">
                <p className={cn("text-xs sm:text-sm font-black truncate", isDarkMode ? "text-sky-200" : "text-blue-950")}>
                  {meaningLabel}
                </p>
                <p className={cn("text-[10px] font-mono hidden sm:block", isDarkMode ? "text-sky-300/80" : "text-blue-700")}>
                  2. Poveži prevod
                </p>
              </div>
            </div>
          </div>

          {/* Left Orange Pool + Right Blue Pool */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 items-start">
            {/* LEFT SIDE: TARGET LANGUAGE PILLS (ORANGE -> MAGENTA WHEN SELECTED) */}
            <div className={cn(
              "grid gap-2",
              useTwoSubCols ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            )}>
              {leftItems.map((word) => {
                const isMatched = matchedIds.has(word.id);
                const isSelected = selectedLeftId === word.id;
                const isJustMatched = justMatchedId === word.id;
                const isWrong = wrongPair?.leftId === word.id;

                return (
                  <motion.button
                    key={`left-${word.id}`}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleSelectLeft(word)}
                    animate={
                      isWrong
                        ? { x: [-6, 6, -5, 5, 0] }
                        : isJustMatched
                          ? { scale: [1, 1.07, 0.92] }
                          : { x: 0, scale: isSelected ? 1.03 : 1 }
                    }
                    transition={{ duration: isWrong ? 0.35 : 0.2 }}
                    className={cn(
                      "w-full min-h-[46px] sm:min-h-[50px] px-2.5 py-2 rounded-xl border-2 font-black transition-all flex flex-col items-center justify-center text-center relative select-none",
                      isMatched
                        ? "opacity-0 pointer-events-none border-transparent bg-transparent"
                        : isJustMatched
                          ? "bg-emerald-500 border-emerald-200 text-white shadow-lg shadow-emerald-500/40"
                          : isWrong
                            ? "bg-rose-600 border-rose-200 text-white shadow-lg shadow-rose-600/40"
                            : isSelected
                              ? "bg-gradient-to-b from-fuchsia-500 to-pink-600 border-pink-200 text-white ring-2 ring-fuchsia-400/70 shadow-lg shadow-fuchsia-500/35 cursor-pointer"
                              : "bg-gradient-to-b from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 border-orange-300/70 text-white shadow-md hover:shadow-orange-500/30 cursor-pointer active:scale-95"
                    )}
                  >
                    <span
                      dir={word.isRtl ? 'rtl' : 'ltr'}
                      className={cn(
                        "leading-tight tracking-wide break-words max-w-full",
                        language === 'chinese'
                          ? "text-base sm:text-lg font-sans"
                          : "text-lg sm:text-xl font-serif"
                      )}
                    >
                      {word.targetText}
                    </span>
                    {showPhonetic && (word.phonetic || word.vuk) && (
                      <span className="text-[10px] font-mono font-bold text-orange-100/95 leading-tight mt-0.5 truncate max-w-full">
                        {language === 'chinese' ? word.phonetic : `/${word.vuk || word.phonetic}/`}
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* RIGHT SIDE: TRANSLATION PILLS (BLUE -> CYAN WHEN SELECTED) */}
            <div className={cn(
              "grid gap-2",
              useTwoSubCols ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
            )}>
              {rightItems.map((word) => {
                const isMatched = matchedIds.has(word.id);
                const isSelected = selectedRightId === word.id;
                const isJustMatched = justMatchedId === word.id;
                const isWrong = wrongPair?.rightId === word.id;
                const labelText = meaningLang === 'sr' ? word.serbian : word.english;

                return (
                  <motion.button
                    key={`right-${word.id}`}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleSelectRight(word)}
                    animate={
                      isWrong
                        ? { x: [6, -6, 5, -5, 0] }
                        : isJustMatched
                          ? { scale: [1, 1.07, 0.92] }
                          : { x: 0, scale: isSelected ? 1.03 : 1 }
                    }
                    transition={{ duration: isWrong ? 0.35 : 0.2 }}
                    className={cn(
                      "w-full min-h-[46px] sm:min-h-[50px] px-2.5 py-2 rounded-xl border-2 font-extrabold transition-all flex items-center justify-center text-center relative select-none",
                      isMatched
                        ? "opacity-0 pointer-events-none border-transparent bg-transparent"
                        : isJustMatched
                          ? "bg-emerald-500 border-emerald-200 text-white shadow-lg shadow-emerald-500/40"
                          : isWrong
                            ? "bg-rose-600 border-rose-200 text-white shadow-lg shadow-rose-600/40"
                            : isSelected
                              ? "bg-gradient-to-b from-cyan-400 to-sky-600 border-white text-white ring-2 ring-cyan-300/80 shadow-lg shadow-cyan-500/35 cursor-pointer"
                              : "bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 border-sky-300/70 text-white shadow-md hover:shadow-blue-500/30 cursor-pointer active:scale-95"
                    )}
                  >
                    <span className="text-xs sm:text-[13px] leading-snug break-words line-clamp-2 max-w-full">
                      {labelText}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <p className="text-center text-[11px] text-zinc-400 font-mono pt-1">
            💡 Klikni reč sa leve ({targetFlag}) i njen prevod sa desne ({meaningFlag}) strane da ih povežeš.
          </p>
        </div>
      ) : (
        /* VICTORY CELEBRATION PANEL */
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            "p-6 sm:p-8 rounded-3xl border text-center space-y-5 shadow-2xl",
            isDarkMode
              ? "bg-gradient-to-b from-zinc-950 via-emerald-950/20 to-zinc-950 border-emerald-500/40"
              : "bg-white border-emerald-300"
          )}
        >
          <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-3xl shadow-lg">
            🏆
          </div>
          <div className="space-y-1">
            <h3 className={cn("text-2xl sm:text-3xl font-black", isDarkMode ? "text-white" : "text-zinc-900")}>
              Svi Parovi Povezani! ✨
            </h3>
            <p className="text-xs sm:text-sm text-emerald-400 font-semibold italic">
              „Repetitio est mater studiorum“ — ponavljanje je majka učenja!
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 max-w-md mx-auto font-mono">
            <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200")}>
              <span className="text-[10px] text-zinc-400 block">Vreme</span>
              <span className="text-base sm:text-lg font-black text-sky-400">{formattedTime}</span>
            </div>
            <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200")}>
              <span className="text-[10px] text-zinc-400 block">Tačnost</span>
              <span className="text-base sm:text-lg font-black text-emerald-400">{accuracy}%</span>
            </div>
            <div className={cn("p-3 rounded-2xl border", isDarkMode ? "bg-zinc-900 border-zinc-800" : "bg-zinc-50 border-zinc-200")}>
              <span className="text-[10px] text-zinc-400 block">Najduži Niz</span>
              <span className="text-base sm:text-lg font-black text-amber-400">{bestStreak} 🔥</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-2 flex-wrap">
            <button
              type="button"
              onClick={() => initBoard(true)}
              className="px-5 py-3 rounded-2xl font-black text-xs sm:text-sm bg-gradient-to-r from-orange-500 to-pink-600 hover:from-orange-400 hover:to-pink-500 text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 shrink-0" />
              <span>Ponovi Spoji Parove (Isti Set)</span>
            </button>

            {onRepeatQuizSameSet && (
              <button
                type="button"
                onClick={onRepeatQuizSameSet}
                className={cn(
                  "px-5 py-3 rounded-2xl font-black text-xs sm:text-sm text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer",
                  isGirlyMode ? "bg-pink-600 hover:bg-pink-500" : "bg-emerald-600 hover:bg-emerald-500"
                )}
              >
                <Zap className="w-4 h-4 shrink-0" />
                <span>{repeatQuizLabel || 'Ponovi Izazov Znanja (Isti Set)'}</span>
              </button>
            )}

            {onNewBatchQuiz && (
              <button
                type="button"
                onClick={onNewBatchQuiz}
                className="px-5 py-3 rounded-2xl font-black text-xs sm:text-sm bg-amber-600 hover:bg-amber-500 text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Shuffle className="w-4 h-4 shrink-0" />
                <span>{newBatchLabel || 'Nova Serija Reči'}</span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

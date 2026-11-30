import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Clock, 
  Trophy, 
  AlertCircle, 
  CheckCircle2, 
  XCircle,
  ArrowRight,
  Flame,
  Ghost,
  Sparkles,
  RefreshCw,
  Database,
  Languages,
  BookMarked
} from 'lucide-react';
import { cn } from '../lib/utils';
import { QuizQuestion, Article } from '../types';
import { INITIAL_QUESTIONS } from '../data/initialQuestions';
import { db } from '../firebase';
import { collection, getDocs, query, limit } from 'firebase/firestore';
import { ChineseVocabView } from './ChineseVocabView';
import { HebrewVocabView } from './HebrewVocabView';
import { PsychologyInsightsQuiz } from './PsychologyInsightsQuiz';

import { User } from 'firebase/auth';

interface QuizViewProps {
  isDarkMode: boolean;
  isGirlyMode: boolean;
  user: User | null;
  articles?: Article[];
  onCorrectAnswer?: () => void;
  onOpenArticle?: (articleId: string) => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  isDarkMode,
  isGirlyMode,
  user,
  articles,
  onCorrectAnswer,
  onOpenArticle
}) => {
  const [activeMode, setActiveMode] = useState<'chinese' | 'hebrew' | 'trivia'>('chinese');
  const [filozofijaSubMode, setFilozofijaSubMode] = useState<'psychology' | 'classic'>('psychology');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1);
  const [timeLeft, setTimeLeft] = useState(30);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [streak, setStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showWisdom, setShowWisdom] = useState(false);
  const [dataSource, setDataSource] = useState<'database' | 'local'>('local');

  // Load classic philosophy questions (from DB or Local)
  const initializeQuestions = useCallback(async () => {
    setIsLoading(true);
    let loadedQuestions: QuizQuestion[] = [];
    
    try {
      // GUEST PROTECTION: No Firestore reads for guests
      if (db && user) {
        const q = query(collection(db, 'questions'), limit(100));
        const querySnapshot = await getDocs(q);
        
        if (!querySnapshot.empty) {
          loadedQuestions = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as QuizQuestion));
          setDataSource('database');
        }
      }
    } catch (error) {
      console.error("Firestore quota or error, falling back to local wisdom:", error);
    }

    // Fallback or Merge
    if (loadedQuestions.length === 0) {
      loadedQuestions = [...INITIAL_QUESTIONS];
      setDataSource('local');
    }

    // Shuffle
    const shuffled = [...loadedQuestions].sort(() => Math.random() - 0.5);
    setQuestions(shuffled);
    setCurrentQuestionIndex(0);
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    initializeQuestions();
  }, [initializeQuestions]);

  const currentQuestion = useMemo(() => {
    if (currentQuestionIndex >= 0 && currentQuestionIndex < questions.length) {
      return questions[currentQuestionIndex];
    }
    return null;
  }, [questions, currentQuestionIndex]);

  const handleAnswer = useCallback((index: number) => {
    if (isAnswered) return;
    
    setSelectedAnswer(index);
    setIsAnswered(true);
    
    if (index === currentQuestion?.correctAnswer) {
      setStreak(prev => prev + 1);
      onCorrectAnswer?.();
    } else {
      setStreak(0);
    }
    
    setTimeout(() => setShowWisdom(true), 500);
  }, [isAnswered, currentQuestion, onCorrectAnswer]);

  useEffect(() => {
    if (activeMode !== 'trivia' || filozofijaSubMode !== 'classic') return;
    if (timeLeft > 0 && !isAnswered && currentQuestion) {
      const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !isAnswered && currentQuestion) {
      handleAnswer(-1); // Timeout
    }
  }, [activeMode, filozofijaSubMode, timeLeft, isAnswered, currentQuestion, handleAnswer]);

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setTimeLeft(30);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowWisdom(false);
    } else {
      // Re-shuffle and start over if we hit the end
      const reshuffled = [...questions].sort(() => Math.random() - 0.5);
      setQuestions(reshuffled);
      setCurrentQuestionIndex(0);
      setTimeLeft(30);
      setSelectedAnswer(null);
      setIsAnswered(false);
      setShowWisdom(false);
    }
  };

  const categoryColors = {
    latin: 'text-amber-500 bg-amber-500/10',
    jewish: 'text-blue-500 bg-blue-500/10',
    history: 'text-rose-500 bg-rose-500/10',
    psychology: 'text-purple-500 bg-purple-500/10'
  } as const;

  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 py-8">
      {/* Tab Switcher */}
      <div className="flex justify-center w-full">
        <div className={cn(
          "grid grid-cols-3 sm:flex p-1 rounded-2xl border border-zinc-500/10 shadow-sm w-full sm:w-auto max-w-lg gap-1",
          isDarkMode ? "bg-zinc-900/40" : "bg-zinc-100/80"
        )}>
          <button
            onClick={() => setActiveMode('chinese')}
            className={cn(
              "py-2.5 px-2 sm:px-5 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 text-center",
              activeMode === 'chinese'
                ? isGirlyMode 
                  ? "bg-pink-500 text-white shadow-md"
                  : "bg-emerald-500 text-white shadow-md"
                : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
          >
            <Languages className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">🏮 Kineski<span className="hidden sm:inline"> Jezik</span></span>
          </button>
          <button
            onClick={() => setActiveMode('hebrew')}
            className={cn(
              "py-2.5 px-2 sm:px-5 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 text-center",
              activeMode === 'hebrew'
                ? isGirlyMode 
                  ? "bg-pink-500 text-white shadow-md"
                  : "bg-blue-600 text-white shadow-md"
                : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
          >
            <BookMarked className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">🕎 Hebrejski<span className="hidden sm:inline"> Jezik</span></span>
          </button>
          <button
            onClick={() => setActiveMode('trivia')}
            className={cn(
              "py-2.5 px-2 sm:px-5 rounded-xl text-[11px] sm:text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 sm:gap-2 min-w-0 text-center",
              activeMode === 'trivia'
                ? isGirlyMode 
                  ? "bg-pink-500 text-white shadow-md"
                  : "bg-emerald-500 text-white shadow-md"
                : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            )}
          >
            <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="truncate">🧠 Kviz<span className="hidden sm:inline"> Filozofija</span></span>
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeMode === 'chinese' ? (
          <motion.div
            key="chinese-vocab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <ChineseVocabView isDarkMode={isDarkMode} isGirlyMode={isGirlyMode} user={user} />
          </motion.div>
        ) : activeMode === 'hebrew' ? (
          <motion.div
            key="hebrew-vocab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
          >
            <HebrewVocabView isDarkMode={isDarkMode} isGirlyMode={isGirlyMode} user={user} />
          </motion.div>
        ) : (
          <motion.div
            key="filozofija-psychology-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Sub-mode switcher: Psychology Insights Student Exam (Default) vs Classic Wisdom Archive */}
            <div className="flex justify-center">
              <div
                className={cn(
                  "inline-flex p-1 rounded-xl border gap-1",
                  isDarkMode ? "bg-zinc-900/60 border-zinc-800" : "bg-zinc-100 border-zinc-200"
                )}
              >
                <button
                  type="button"
                  onClick={() => setFilozofijaSubMode('psychology')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap",
                    filozofijaSubMode === 'psychology'
                      ? isGirlyMode
                        ? "bg-pink-600 text-white"
                        : isDarkMode
                          ? "bg-zinc-800 text-white"
                          : "bg-white text-zinc-900 shadow-sm"
                      : isDarkMode
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-zinc-600 hover:text-zinc-900"
                  )}
                >
                  Psychology Insights Exam
                </button>
                <button
                  type="button"
                  onClick={() => setFilozofijaSubMode('classic')}
                  className={cn(
                    "px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap",
                    filozofijaSubMode === 'classic'
                      ? isGirlyMode
                        ? "bg-pink-600 text-white"
                        : isDarkMode
                          ? "bg-zinc-800 text-white"
                          : "bg-white text-zinc-900 shadow-sm"
                      : isDarkMode
                        ? "text-zinc-400 hover:text-zinc-200"
                        : "text-zinc-600 hover:text-zinc-900"
                  )}
                >
                  Classic Philosophy Archive
                </button>
              </div>
            </div>

            {filozofijaSubMode === 'psychology' ? (
              <PsychologyInsightsQuiz
                isDarkMode={isDarkMode}
                isGirlyMode={isGirlyMode}
                articles={articles}
                onCorrectAnswer={onCorrectAnswer}
                onOpenArticle={onOpenArticle}
              />
            ) : (
              <div className="space-y-6 max-w-2xl mx-auto">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center min-h-[350px] gap-4">
                    <Brain className={cn("w-12 h-12 animate-pulse", isGirlyMode ? "text-pink-500" : "text-emerald-500")} />
                    <p className={isGirlyMode ? "text-pink-600/60" : isDarkMode ? "text-zinc-400" : "text-zinc-500"}>Architecting your next trial...</p>
                  </div>
                ) : !currentQuestion ? (
                  <div className="flex flex-col items-center justify-center min-h-[350px] gap-4">
                    <Ghost className="w-12 h-12 text-zinc-500" />
                    <p className={isGirlyMode ? "text-pink-600/60" : isDarkMode ? "text-zinc-400" : "text-zinc-500"}>No wisdom found in the scrolls.</p>
                    <button onClick={initializeQuestions} className={cn(
                      "px-6 py-2 rounded-xl text-white font-bold",
                      isGirlyMode ? "bg-pink-500" : "bg-emerald-500"
                    )}>Retry</button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Header Info */}
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                            categoryColors[currentQuestion.category as keyof typeof categoryColors] || 'text-zinc-500 bg-zinc-500/10'
                          )}>
                            {currentQuestion.category} Wisdom
                          </div>
                          <div className="flex items-center gap-2 text-orange-500">
                            <Flame className="w-4 h-4 fill-current" />
                            <span className="text-sm font-black italic">{streak}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 opacity-40">
                          {dataSource === 'database' ? <Database className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
                          <span className="text-[8px] font-bold uppercase tracking-tighter">
                            {dataSource === 'database' ? 'Cloud Stream' : 'Archive Mode'}
                          </span>
                        </div>
                      </div>
                      
                      <div className={cn(
                        "flex items-center gap-2 font-mono text-xl tabular-nums transition-colors",
                        timeLeft < 10 ? "text-rose-500 animate-pulse" : 
                        isGirlyMode ? "text-pink-400" : 
                        isDarkMode ? "text-zinc-400" : "text-zinc-500"
                      )}>
                        <Clock className="w-5 h-5" />
                        {timeLeft}s
                      </div>
                    </div>

                    {/* Question Card */}
                    <div className={cn(
                      "p-8 rounded-[40px] border relative overflow-hidden",
                      isGirlyMode ? "bg-white/60 border-pink-100 shadow-xl shadow-pink-500/5" :
                      isDarkMode ? "bg-zinc-900/50 border-zinc-800" : "bg-white border-zinc-200 shadow-xl shadow-zinc-200/50"
                    )}>
                      <h2 className={cn(
                        "text-2xl font-bold leading-tight mb-8",
                        isGirlyMode ? "text-pink-950" : isDarkMode ? "text-zinc-100" : "text-zinc-900"
                      )}>
                        {currentQuestion.question}
                      </h2>

                      <div className="grid gap-3">
                        {currentQuestion.options.map((option, idx) => {
                          const isCorrect = idx === currentQuestion.correctAnswer;
                          const isSelected = idx === selectedAnswer;
                          
                          let buttonStyle = isGirlyMode
                            ? "bg-white border-pink-50 text-pink-900 hover:bg-pink-50/50 shadow-sm" :
                            isDarkMode 
                            ? "bg-zinc-800/50 border-zinc-700/50 text-zinc-300 hover:bg-zinc-800" 
                            : "bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100";

                          if (isAnswered) {
                            if (isCorrect) buttonStyle = isGirlyMode ? "bg-pink-500/10 border-pink-500 text-pink-600" : "bg-emerald-500/20 border-emerald-500 text-emerald-500";
                            else if (isSelected) buttonStyle = "bg-rose-500/20 border-rose-500 text-rose-500";
                            else buttonStyle = "opacity-40 grayscale pointer-events-none";
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => handleAnswer(idx)}
                              disabled={isAnswered}
                              className={cn(
                                "w-full p-5 rounded-2xl border text-left font-medium transition-all duration-300 flex items-center justify-between group",
                                buttonStyle
                              )}
                            >
                              <span>{option}</span>
                              {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5" />}
                              {isAnswered && isSelected && !isCorrect && <XCircle className="w-5 h-5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Wisdom Reveal */}
                    <AnimatePresence>
                      {showWisdom && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className={cn(
                            "p-6 rounded-3xl border space-y-3",
                            isGirlyMode ? "bg-pink-500/5 border-pink-500/20" :
                            isDarkMode ? "bg-emerald-500/5 border-emerald-500/20" : "bg-emerald-50 border-emerald-100"
                          )}
                        >
                          <div className={cn(
                            "flex items-center gap-2",
                            isGirlyMode ? "text-pink-600" : "text-emerald-600 dark:text-emerald-400"
                          )}>
                            <Sparkles className="w-4 h-4" />
                            <span className="text-[10px] font-black uppercase tracking-widest">The Lesson</span>
                          </div>
                          <p className={cn(
                            "text-sm leading-relaxed italic",
                            isGirlyMode ? "text-pink-900/80" : isDarkMode ? "text-zinc-400" : "text-zinc-600"
                          )}>
                            "{currentQuestion.wisdom}"
                          </p>
                          
                          <button
                            onClick={nextQuestion}
                            className={cn(
                              "mt-4 w-full py-4 rounded-2xl text-white font-black uppercase tracking-tighter flex items-center justify-center gap-2 transition-colors",
                              isGirlyMode ? "bg-pink-500 hover:bg-pink-600" : "bg-emerald-500 hover:bg-emerald-600"
                            )}
                          >
                            Next Trial <ArrowRight className="w-4 h-4" />
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

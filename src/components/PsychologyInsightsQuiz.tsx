import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Brain,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  Search,
  Flag,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Loader2,
  GraduationCap,
  Check,
  ExternalLink,
  SlidersHorizontal
} from 'lucide-react';
import { cn } from '../lib/utils';
import type { Article } from '../types';
import { db } from '../firebase';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import {
  extractPsychologyInsightsFromArticles,
  buildDeterministicPsychologyQuiz,
  type PsychologyInsightSource,
  type PsychologyExamQuestion
} from '../lib/psychologyInsightsExtractor';

interface PsychologyInsightsQuizProps {
  isDarkMode: boolean;
  isGirlyMode: boolean;
  articles?: Article[];
  onCorrectAnswer?: () => void;
  onOpenArticle?: (articleId: string) => void;
}

type ExamStage = 'setup' | 'exam' | 'results';
type DifficultyLevel = 'foundational' | 'undergraduate' | 'clinical';
type FocusMode = 'mixed' | 'case-vignette' | 'research-methods' | 'conceptual';

interface AnswerRecord {
  questionId: string;
  selectedIndex: number; // -1 if timed out
  isCorrect: boolean;
  timeSpentSec: number;
}

const LAST_EXAM_STORAGE_KEY = 'wisefit_psych_insights_last_exam_v1';
const EXAM_HISTORY_STORAGE_KEY = 'wisefit_psych_insights_history_v1';

interface SavedExamStats {
  totalExams: number;
  totalAnswered: number;
  totalCorrect: number;
  bestScorePct: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PsychologyInsightsQuiz: React.FC<PsychologyInsightsQuizProps> = ({
  isDarkMode,
  isGirlyMode,
  articles: propArticles,
  onCorrectAnswer,
  onOpenArticle
}) => {
  // Articles source state (uses App.tsx live articles prop, or loads directly from Firestore/cache if empty)
  const [fallbackArticles, setFallbackArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(false);
  const [articlesLoadError, setArticlesLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (propArticles && propArticles.length > 0) return;

    let cancelled = false;
    const loadFromFirestoreOrCache = async () => {
      setIsLoadingArticles(true);
      setArticlesLoadError(null);
      try {
        // Check local cache first for zero-latency boot
        const cached = localStorage.getItem('wisefit_articles_backup');
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (Array.isArray(parsed) && parsed.length > 0 && !cancelled) {
              setFallbackArticles(parsed);
            }
          } catch {
            // ignore malformed cache
          }
        }

        if (db) {
          const q = query(collection(db, 'articles'), orderBy('date', 'desc'), limit(150));
          const snap = await getDocs(q);
          if (!cancelled && !snap.empty) {
            const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() } as Article));
            setFallbackArticles(fetched);
            localStorage.setItem('wisefit_articles_backup', JSON.stringify(fetched));
          }
        }
      } catch (err: any) {
        console.error('[PsychologyInsightsQuiz] Failed loading articles:', err);
        if (!cancelled) {
          setArticlesLoadError('Could not refresh Log articles from Firestore. Using locally cached articles if available.');
        }
      } finally {
        if (!cancelled) setIsLoadingArticles(false);
      }
    };

    loadFromFirestoreOrCache();
    return () => {
      cancelled = true;
    };
  }, [propArticles]);

  const effectiveArticles = useMemo(
    () => (propArticles && propArticles.length > 0 ? propArticles : fallbackArticles),
    [propArticles, fallbackArticles]
  );

  // Extract ONLY text and knowledge under Psychology Insights sections
  const insightSources: PsychologyInsightSource[] = useMemo(
    () => extractPsychologyInsightsFromArticles(effectiveArticles),
    [effectiveArticles]
  );

  const totalInsightWords = useMemo(
    () => insightSources.reduce((acc, s) => acc + s.wordCount, 0),
    [insightSources]
  );

  const availableDomains = useMemo(() => {
    const counts = new Map<string, number>();
    for (const src of insightSources) {
      counts.set(src.domain, (counts.get(src.domain) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [insightSources]);

  // Setup state
  const [stage, setStage] = useState<ExamStage>('setup');
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]); // empty = All Psychology Insights
  const [domainFilter, setDomainFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewArticleId, setPreviewArticleId] = useState<string | null>(null);
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15>(10);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('undergraduate');
  const [focusMode, setFocusMode] = useState<FocusMode>('mixed');
  const [isTimedMode, setIsTimedMode] = useState<boolean>(false); // Default to thoughtful study pace for students
  const [showSourceList, setShowSourceList] = useState<boolean>(true);

  // Generation & error state
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [examNotice, setExamNotice] = useState<string | null>(null);

  // Active exam state
  const [examQuestions, setExamQuestions] = useState<PsychologyExamQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [questionStartTs, setQuestionStartTs] = useState<number>(Date.now());
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [repeatRound, setRepeatRound] = useState(1);
  const [showSourceExcerpt, setShowSourceExcerpt] = useState(true);

  // Results review filter
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed' | 'flagged'>('missed');

  // Persisted cumulative student stats & last exam
  const [savedStats, setSavedStats] = useState<SavedExamStats>(() => {
    try {
      const raw = localStorage.getItem(EXAM_HISTORY_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return { totalExams: 0, totalAnswered: 0, totalCorrect: 0, bestScorePct: 0 };
  });

  const [lastCachedExam, setLastCachedExam] = useState<PsychologyExamQuestion[]>(() => {
    try {
      const raw = localStorage.getItem(LAST_EXAM_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Filtered source list for selection UI
  const visibleSources = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return insightSources.filter(src => {
      if (domainFilter !== 'all' && src.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        src.articleTitle.toLowerCase().includes(q) ||
        src.sectionHeading.toLowerCase().includes(q) ||
        src.theorists.some(t => t.toLowerCase().includes(q)) ||
        src.keyConcepts.some(c => c.toLowerCase().includes(q))
      );
    });
  }, [insightSources, domainFilter, searchQuery]);

  // Active sources targeted by the exam
  const activeTargetSources = useMemo(() => {
    if (selectedArticleIds.length > 0) {
      const idSet = new Set(selectedArticleIds);
      return insightSources.filter(s => idSet.has(s.articleId));
    }
    if (domainFilter !== 'all') {
      return insightSources.filter(s => s.domain === domainFilter);
    }
    return insightSources;
  }, [insightSources, selectedArticleIds, domainFilter]);

  const toggleArticleSelection = (articleId: string) => {
    setSelectedArticleIds(prev =>
      prev.includes(articleId) ? prev.filter(id => id !== articleId) : [...prev, articleId]
    );
  };

  const currentQuestion = examQuestions[currentIndex] || null;

  const launchExamWithQuestions = useCallback((qs: PsychologyExamQuestion[], round = 1, notice: string | null = null) => {
    setExamQuestions(qs);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setTimeLeft(45);
    setQuestionStartTs(Date.now());
    setAnswers([]);
    setFlaggedIds(new Set());
    setStreak(0);
    setBestStreak(0);
    setRepeatRound(round);
    setExamNotice(notice);
    setStage('exam');

    try {
      localStorage.setItem(LAST_EXAM_STORAGE_KEY, JSON.stringify(qs));
      setLastCachedExam(qs);
    } catch {
      // ignore quota
    }
  }, []);

  const handleGenerateExam = async () => {
    if (activeTargetSources.length === 0) return;

    setIsGenerating(true);
    setGenerationError(null);
    setExamNotice(null);

    try {
      const res = await fetch('/api/ai/psychology-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sources: activeTargetSources.map(s => ({
            articleId: s.articleId,
            articleTitle: s.articleTitle,
            sectionHeading: s.sectionHeading,
            extractedText: s.extractedText
          })),
          questionCount,
          difficulty,
          focusMode,
          seedSalt: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        })
      });

      const data = await res.json();
      if (!res.ok || !Array.isArray(data?.questions) || data.questions.length === 0) {
        throw new Error(data?.error || 'Exam generation service returned no questions.');
      }

      launchExamWithQuestions(data.questions, 1, null);
    } catch (err: any) {
      console.error('[PsychologyInsightsQuiz] Exam generation error:', err);
      setGenerationError(err?.message || 'Unable to generate AI exam questions right now.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartOfflineExtractedExam = () => {
    const extracted = buildDeterministicPsychologyQuiz(activeTargetSources, questionCount);
    if (extracted.length === 0) {
      setGenerationError('Not enough structured terms found in the selected articles for offline extraction. Try selecting all Psychology Insights.');
      return;
    }
    setGenerationError(null);
    launchExamWithQuestions(
      extracted,
      1,
      'Offline Extraction Mode: Questions parsed directly from Psychology Insights key terms and numbered principles.'
    );
  };

  const handleAnswer = useCallback(
    (optionIdx: number) => {
      if (isAnswered || !currentQuestion) return;

      const isCorrect = optionIdx === currentQuestion.correctAnswer;
      const elapsed = Math.max(1, Math.round((Date.now() - questionStartTs) / 1000));

      setSelectedOption(optionIdx);
      setIsAnswered(true);

      setAnswers(prev => [
        ...prev,
        {
          questionId: currentQuestion.id,
          selectedIndex: optionIdx,
          isCorrect,
          timeSpentSec: elapsed
        }
      ]);

      if (isCorrect) {
        setStreak(prev => {
          const next = prev + 1;
          setBestStreak(b => Math.max(b, next));
          return next;
        });
        onCorrectAnswer?.();
      } else {
        setStreak(0);
      }
    },
    [isAnswered, currentQuestion, questionStartTs, onCorrectAnswer]
  );

  // Countdown timer when timed mode is active
  useEffect(() => {
    if (stage !== 'exam' || !isTimedMode || isAnswered || !currentQuestion) return;
    if (timeLeft <= 0) {
      handleAnswer(-1);
      return;
    }
    const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [stage, isTimedMode, isAnswered, currentQuestion, timeLeft, handleAnswer]);

  const handleNextQuestion = useCallback(() => {
    if (currentIndex < examQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setTimeLeft(45);
      setQuestionStartTs(Date.now());
    } else {
      // Save exam summary to student stats
      const correctCount = answers.filter(a => a.isCorrect).length;
      const pct = examQuestions.length > 0 ? Math.round((correctCount / examQuestions.length) * 100) : 0;
      setSavedStats(prev => {
        const next: SavedExamStats = {
          totalExams: prev.totalExams + 1,
          totalAnswered: prev.totalAnswered + examQuestions.length,
          totalCorrect: prev.totalCorrect + correctCount,
          bestScorePct: Math.max(prev.bestScorePct, pct)
        };
        try {
          localStorage.setItem(EXAM_HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setReviewFilter(correctCount < examQuestions.length ? 'missed' : 'all');
      setStage('results');
    }
  }, [currentIndex, examQuestions.length, answers]);

  // Keyboard shortcuts during active exam (1-4 or A-D to answer, Enter for next)
  useEffect(() => {
    if (stage !== 'exam') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (!isAnswered) {
        const map: Record<string, number> = {
          '1': 0, '2': 1, '3': 2, '4': 3,
          a: 0, b: 1, c: 2, d: 3
        };
        const idx = map[e.key.toLowerCase()];
        if (idx !== undefined && currentQuestion && idx < currentQuestion.options.length) {
          e.preventDefault();
          handleAnswer(idx);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [stage, isAnswered, currentQuestion, handleAnswer, handleNextQuestion]);

  const toggleFlagCurrent = () => {
    if (!currentQuestion) return;
    setFlaggedIds(prev => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id);
      else next.add(currentQuestion.id);
      return next;
    });
  };

  // Reshuffle same set of questions + option order for spaced repetition practice
  const repeatExamSet = (subset?: PsychologyExamQuestion[]) => {
    const base = subset && subset.length > 0 ? subset : examQuestions;
    const reshuffled = [...base]
      .sort(() => Math.random() - 0.5)
      .map(q => {
        const indexed = q.options.map((text, idx) => ({ text, isCorrect: idx === q.correctAnswer }));
        for (let k = indexed.length - 1; k > 0; k--) {
          const r = Math.floor(Math.random() * (k + 1));
          [indexed[k], indexed[r]] = [indexed[r], indexed[k]];
        }
        return {
          ...q,
          options: indexed.map(o => o.text),
          correctAnswer: indexed.findIndex(o => o.isCorrect)
        };
      });
    launchExamWithQuestions(reshuffled, repeatRound + 1, examNotice);
  };

  // Results analytics
  const resultsSummary = useMemo(() => {
    const answerMap = new Map<string, AnswerRecord>(answers.map(a => [a.questionId, a]));
    const correctCount = answers.filter(a => a.isCorrect).length;
    const total = examQuestions.length || 1;
    const scorePct = Math.round((correctCount / total) * 100);

    const byLevel = new Map<string, { correct: number; total: number }>();
    const byArticle = new Map<string, { title: string; correct: number; total: number }>();

    for (const q of examQuestions) {
      const rec = answerMap.get(q.id);
      const isOk = Boolean(rec?.isCorrect);

      const lvl = byLevel.get(q.cognitiveLevel) || { correct: 0, total: 0 };
      lvl.total += 1;
      if (isOk) lvl.correct += 1;
      byLevel.set(q.cognitiveLevel, lvl);

      const art = byArticle.get(q.sourceArticleId) || { title: q.sourceArticleTitle, correct: 0, total: 0 };
      art.total += 1;
      if (isOk) art.correct += 1;
      byArticle.set(q.sourceArticleId, art);
    }

    const missedQuestions = examQuestions.filter(q => !answerMap.get(q.id)?.isCorrect);
    const flaggedQuestions = examQuestions.filter(q => flaggedIds.has(q.id));
    const missedOrFlagged = examQuestions.filter(
      q => !answerMap.get(q.id)?.isCorrect || flaggedIds.has(q.id)
    );

    return {
      answerMap,
      correctCount,
      total: examQuestions.length,
      scorePct,
      byLevel: Array.from(byLevel.entries()),
      byArticle: Array.from(byArticle.entries()),
      missedQuestions,
      flaggedQuestions,
      missedOrFlagged
    };
  }, [answers, examQuestions, flaggedIds]);

  const accentPrimary = isGirlyMode
    ? 'bg-pink-600 hover:bg-pink-500 text-white'
    : 'bg-emerald-600 hover:bg-emerald-500 text-white';

  const surfaceCard = isGirlyMode
    ? 'bg-white/80 border-pink-200/80 text-pink-950'
    : isDarkMode
      ? 'bg-zinc-900/75 border-zinc-800 text-zinc-100'
      : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';

  const mutedText = isGirlyMode
    ? 'text-pink-900/65'
    : isDarkMode
      ? 'text-zinc-400'
      : 'text-zinc-500';

  const dividerColor = isGirlyMode
    ? 'border-pink-200/70'
    : isDarkMode
      ? 'border-zinc-800/80'
      : 'border-zinc-200';

  // ==================== STAGE 1: SETUP & SOURCE SELECTION ====================
  if (stage === 'setup') {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header Summary & Cumulative Mastery */}
        <div className={cn('rounded-2xl border p-6 sm:p-8 space-y-6', surfaceCard)}>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium', mutedText)}>
                <span>Psychology Insights Exam</span>
                <span aria-hidden="true">·</span>
                <span>Source: Log Articles</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {insightSources.length} {insightSources.length === 1 ? 'Article' : 'Articles'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{totalInsightWords.toLocaleString()} words</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight text-balance">
                Psychology Student Assessment
              </h2>
              <p className={cn('text-sm leading-relaxed', mutedText)}>
                Questions are drawn strictly from the Psychology Insights sections of your Log articles—testing clinical concepts, empirical findings, and theoretical distinctions.
              </p>
            </div>

            {savedStats.totalExams > 0 && (
              <div className={cn('flex md:flex-col items-center md:items-end justify-between gap-1 shrink-0 pt-2 md:pt-0 border-t md:border-t-0', dividerColor)}>
                <span className={cn('text-xs font-medium', mutedText)}>Student Record</span>
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className={cn('text-2xl font-semibold', isGirlyMode ? 'text-pink-600' : 'text-emerald-500')}>
                    {savedStats.totalAnswered > 0
                      ? Math.round((savedStats.totalCorrect / savedStats.totalAnswered) * 100)
                      : 0}%
                  </span>
                  <span className={cn('text-xs', mutedText)}>
                    avg across {savedStats.totalExams} {savedStats.totalExams === 1 ? 'exam' : 'exams'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Exam Parameter Controls */}
          <div className={cn('pt-5 border-t grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4', dividerColor)}>
            {/* Academic Level */}
            <div className="space-y-2">
              <label className={cn('text-xs font-medium block', mutedText)}>Academic Level</label>
              <div className={cn('grid grid-cols-3 p-1 rounded-xl border gap-1', isDarkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100 border-zinc-200')}>
                {(
                  [
                    { id: 'foundational', label: 'Intro' },
                    { id: 'undergraduate', label: 'Undergrad' },
                    { id: 'clinical', label: 'Clinical' }
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDifficulty(opt.id)}
                    className={cn(
                      'py-2 px-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                      difficulty === opt.id
                        ? isGirlyMode
                          ? 'bg-pink-600 text-white'
                          : isDarkMode
                            ? 'bg-zinc-800 text-white'
                            : 'bg-white text-zinc-900 shadow-sm'
                        : mutedText
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Style */}
            <div className="space-y-2">
              <label className={cn('text-xs font-medium block', mutedText)}>Question Focus</label>
              <div className={cn('grid grid-cols-2 p-1 rounded-xl border gap-1', isDarkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100 border-zinc-200')}>
                {(
                  [
                    { id: 'mixed', label: 'Balanced' },
                    { id: 'case-vignette', label: 'Vignettes' },
                    { id: 'research-methods', label: 'Studies' },
                    { id: 'conceptual', label: 'Concepts' }
                  ] as const
                ).map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFocusMode(opt.id)}
                    className={cn(
                      'py-1.5 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                      focusMode === opt.id
                        ? isGirlyMode
                          ? 'bg-pink-600 text-white'
                          : isDarkMode
                            ? 'bg-zinc-800 text-white'
                            : 'bg-white text-zinc-900 shadow-sm'
                        : mutedText
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Count */}
            <div className="space-y-2">
              <label className={cn('text-xs font-medium block', mutedText)}>Questions</label>
              <div className={cn('grid grid-cols-3 p-1 rounded-xl border gap-1', isDarkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100 border-zinc-200')}>
                {([5, 10, 15] as const).map(n => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setQuestionCount(n)}
                    className={cn(
                      'py-2 px-2 rounded-lg text-xs font-medium tabular-nums transition-colors whitespace-nowrap',
                      questionCount === n
                        ? isGirlyMode
                          ? 'bg-pink-600 text-white'
                          : isDarkMode
                            ? 'bg-zinc-800 text-white'
                            : 'bg-white text-zinc-900 shadow-sm'
                        : mutedText
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            {/* Pacing */}
            <div className="space-y-2">
              <label className={cn('text-xs font-medium block', mutedText)}>Pacing</label>
              <div className={cn('grid grid-cols-2 p-1 rounded-xl border gap-1', isDarkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100 border-zinc-200')}>
                <button
                  type="button"
                  onClick={() => setIsTimedMode(false)}
                  className={cn(
                    'py-2 px-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                    !isTimedMode
                      ? isGirlyMode
                        ? 'bg-pink-600 text-white'
                        : isDarkMode
                          ? 'bg-zinc-800 text-white'
                          : 'bg-white text-zinc-900 shadow-sm'
                      : mutedText
                  )}
                >
                  Untimed
                </button>
                <button
                  type="button"
                  onClick={() => setIsTimedMode(true)}
                  className={cn(
                    'py-2 px-2 rounded-lg text-xs font-medium tabular-nums transition-colors whitespace-nowrap',
                    isTimedMode
                      ? isGirlyMode
                        ? 'bg-pink-600 text-white'
                        : isDarkMode
                          ? 'bg-zinc-800 text-white'
                          : 'bg-white text-zinc-900 shadow-sm'
                      : mutedText
                  )}
                >
                  45s / Q
                </button>
              </div>
            </div>
          </div>

          {/* Primary Action Row */}
          <div className={cn('pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3', dividerColor)}>
            <div className={cn('text-xs', mutedText)}>
              {selectedArticleIds.length > 0 ? (
                <span>
                  Scope: <strong className={isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}>{selectedArticleIds.length} selected</strong>{' '}
                  {selectedArticleIds.length === 1 ? 'article' : 'articles'} ({activeTargetSources.reduce((a, b) => a + b.wordCount, 0).toLocaleString()} words)
                </span>
              ) : domainFilter !== 'all' ? (
                <span>
                  Scope: <strong className={isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}>{domainFilter}</strong> ({activeTargetSources.length} articles)
                </span>
              ) : (
                <span>
                  Scope: <strong className={isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}>All {insightSources.length} Psychology Insights articles</strong>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {lastCachedExam.length > 0 && (
                <button
                  type="button"
                  onClick={() => launchExamWithQuestions(lastCachedExam, 1, null)}
                  disabled={isGenerating}
                  className={cn(
                    'px-4 py-2.5 rounded-xl border text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap',
                    isDarkMode
                      ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                      : 'border-zinc-300 text-zinc-700 hover:bg-zinc-100'
                  )}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Repeat Last Exam ({lastCachedExam.length})</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleGenerateExam}
                disabled={isGenerating || activeTargetSources.length === 0}
                className={cn(
                  'px-6 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed',
                  accentPrimary
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Building Exam from Insights...</span>
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4" />
                    <span>Start Psychology Exam</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Error Banner with Honest Offline Study Option */}
          {generationError && (
            <div className={cn('p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3', isDarkMode ? 'bg-amber-950/30 border-amber-500/30 text-amber-200' : 'bg-amber-50 border-amber-200 text-amber-900')}>
              <div className="flex items-start gap-2.5 text-xs leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
                <span>{generationError}</span>
              </div>
              <button
                type="button"
                onClick={handleStartOfflineExtractedExam}
                className={cn(
                  'px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors',
                  isDarkMode
                    ? 'border-amber-400/40 bg-amber-500/15 hover:bg-amber-500/25 text-amber-100'
                    : 'border-amber-300 bg-white hover:bg-amber-100 text-amber-900'
                )}
              >
                Use Direct Text Extraction
              </button>
            </div>
          )}

          {articlesLoadError && (
            <p className={cn('text-xs flex items-center gap-1.5', mutedText)}>
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{articlesLoadError}</span>
            </p>
          )}
        </div>

        {/* Psychology Insights Source Browser */}
        <div className={cn('rounded-2xl border p-6 space-y-4', surfaceCard)}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                Psychology Insights Source Library
              </h3>
              <p className={cn('text-xs mt-0.5', mutedText)}>
                Select specific Log articles to narrow your exam, or leave unselected to test across all Psychology Insights.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedArticleIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedArticleIds([])}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap',
                    isDarkMode ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800' : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                  )}
                >
                  Clear Selection ({selectedArticleIds.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowSourceList(prev => !prev)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 whitespace-nowrap',
                  isDarkMode ? 'border-zinc-700 text-zinc-300 hover:bg-zinc-800' : 'border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                )}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{showSourceList ? 'Hide Sources' : 'Browse Sources'}</span>
              </button>
            </div>
          </div>

          {showSourceList && (
            <div className="space-y-4 pt-2">
              {/* Search & Domain Filter */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 min-w-0">
                  <Search className={cn('w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2', mutedText)} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Filter by theorist, concept, or article title (e.g., Spielrein, Yalom, Lewin)..."
                    className={cn(
                      'w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-colors',
                      isDarkMode
                        ? 'bg-zinc-950/70 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500'
                    )}
                  />
                </div>
              </div>

              {availableDomains.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDomainFilter('all')}
                    className={cn(
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                      domainFilter === 'all'
                        ? isGirlyMode
                          ? 'bg-pink-600 text-white'
                          : 'bg-emerald-600 text-white'
                        : isDarkMode
                          ? 'bg-zinc-800/70 text-zinc-300 hover:bg-zinc-800'
                          : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                    )}
                  >
                    All Domains ({insightSources.length})
                  </button>
                  {availableDomains.map(([dom, count]) => (
                    <button
                      key={dom}
                      type="button"
                      onClick={() => setDomainFilter(dom)}
                      className={cn(
                        'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                        domainFilter === dom
                          ? isGirlyMode
                            ? 'bg-pink-600 text-white'
                            : 'bg-emerald-600 text-white'
                          : isDarkMode
                            ? 'bg-zinc-800/70 text-zinc-300 hover:bg-zinc-800'
                            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                      )}
                    >
                      {dom} ({count})
                    </button>
                  ))}
                </div>
              )}

              {/* Loading or Empty State */}
              {isLoadingArticles && insightSources.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                  <Loader2 className={cn('w-6 h-6 animate-spin', isGirlyMode ? 'text-pink-500' : 'text-emerald-500')} />
                  <p className={cn('text-sm', mutedText)}>Scanning Log articles for Psychology Insights sections...</p>
                </div>
              ) : visibleSources.length === 0 ? (
                <div className={cn('py-10 px-6 rounded-xl border border-dashed text-center space-y-2', dividerColor)}>
                  <BookOpen className={cn('w-6 h-6 mx-auto', mutedText)} />
                  <p className="text-sm font-medium">
                    {insightSources.length === 0
                      ? 'No Psychology Insights sections found in Log articles yet.'
                      : 'No Psychology Insights articles match your current filter.'}
                  </p>
                  <p className={cn('text-xs max-w-md mx-auto', mutedText)}>
                    {insightSources.length === 0
                      ? 'Add an article in the Log tab containing a "Psychology Insights" or "Psychological Insights" section to generate student exams from it.'
                      : 'Try clearing the search query or switching to All Domains.'}
                  </p>
                </div>
              ) : (
                <div className={cn('divide-y max-h-[420px] overflow-y-auto pr-1', isDarkMode ? 'divide-zinc-800/80' : 'divide-zinc-200')}>
                  {visibleSources.map(src => {
                    const isSelected = selectedArticleIds.includes(src.articleId);
                    const isPreviewOpen = previewArticleId === src.articleId;

                    return (
                      <div key={src.articleId} className="py-3.5 first:pt-1 last:pb-1 space-y-2.5">
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleArticleSelection(src.articleId)}
                            aria-label={`Select ${src.articleTitle}`}
                            className={cn(
                              'mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors',
                              isSelected
                                ? isGirlyMode
                                  ? 'bg-pink-600 border-pink-600 text-white'
                                  : 'bg-emerald-600 border-emerald-600 text-white'
                                : isDarkMode
                                  ? 'border-zinc-700 bg-zinc-950 hover:border-zinc-500'
                                  : 'border-zinc-300 bg-white hover:border-zinc-400'
                            )}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </button>

                          <div className="flex-1 min-w-0 space-y-1">
                            <button
                              type="button"
                              onClick={() => toggleArticleSelection(src.articleId)}
                              className="text-left w-full group"
                            >
                              <h4 className="text-sm font-semibold leading-snug group-hover:text-emerald-400 transition-colors">
                                {src.articleTitle}
                              </h4>
                              <p className={cn('text-xs mt-0.5 truncate', mutedText)}>
                                {src.sectionHeading}
                              </p>
                            </button>

                            <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs', mutedText)}>
                              <span>{src.domain}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{src.wordCount.toLocaleString()} words</span>
                              {src.theorists.length > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="truncate max-w-md">
                                    {src.theorists.slice(0, 4).join(', ')}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setPreviewArticleId(isPreviewOpen ? null : src.articleId)}
                            className={cn(
                              'px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 shrink-0 whitespace-nowrap',
                              isDarkMode
                                ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
                                : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                            )}
                          >
                            <span>{isPreviewOpen ? 'Close' : 'Preview'}</span>
                            {isPreviewOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>

                        <AnimatePresence>
                          {isPreviewOpen && (
                            <motion.div
                              initial={{ opacity: 0, y: -4 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.16 }}
                              className={cn(
                                'ml-8 p-4 rounded-xl border text-xs leading-relaxed whitespace-pre-line max-h-60 overflow-y-auto space-y-2',
                                isDarkMode
                                  ? 'bg-zinc-950/75 border-zinc-800 text-zinc-300'
                                  : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                              )}
                            >
                              <div className={cn('flex items-center justify-between pb-2 border-b text-[11px] font-medium', dividerColor, mutedText)}>
                                <span>Extracted Psychology Insights Text Only</span>
                                {onOpenArticle && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenArticle(src.articleId)}
                                    className="inline-flex items-center gap-1 text-emerald-500 hover:underline"
                                  >
                                    <span>Open Full Article</span>
                                    <ExternalLink className="w-3 h-3" />
                                  </button>
                                )}
                              </div>
                              <div>{src.extractedText}</div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== STAGE 2: ACTIVE EXAM ====================
  if (stage === 'exam' && currentQuestion) {
    const progressPct = ((currentIndex + (isAnswered ? 1 : 0)) / examQuestions.length) * 100;
    const isFlagged = flaggedIds.has(currentQuestion.id);
    const correctSoFar = answers.filter(a => a.isCorrect).length;

    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        {/* Top Telemetry Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className={cn('flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium', mutedText)}>
            <button
              type="button"
              onClick={() => setStage('setup')}
              className={cn(
                'font-semibold transition-colors hover:underline',
                isDarkMode ? 'text-zinc-200' : 'text-zinc-800'
              )}
            >
              Setup
            </button>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums font-semibold text-emerald-500">
              Question {currentIndex + 1} of {examQuestions.length}
            </span>
            {repeatRound > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Attempt #{repeatRound}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Score {correctSoFar}/{answers.length}
            </span>
            {streak > 1 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Streak {streak}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleFlagCurrent}
              className={cn(
                'px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap',
                isFlagged
                  ? 'border-amber-500/60 bg-amber-500/15 text-amber-400'
                  : isDarkMode
                    ? 'border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                    : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100'
              )}
            >
              <Flag className={cn('w-3.5 h-3.5', isFlagged && 'fill-current')} />
              <span>{isFlagged ? 'Flagged' : 'Flag for Review'}</span>
            </button>

            {isTimedMode ? (
              <div
                className={cn(
                  'flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums',
                  timeLeft <= 10 ? 'text-rose-500' : mutedText
                )}
              >
                <Clock className="w-4 h-4" />
                <span>{timeLeft}s</span>
              </div>
            ) : (
              <span className={cn('text-xs font-medium', mutedText)}>Study Pace</span>
            )}
          </div>
        </div>

        {examNotice && (
          <div className={cn('px-4 py-2.5 rounded-xl border text-xs flex items-center gap-2', isDarkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-600')}>
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-500" />
            <span>{examNotice}</span>
          </div>
        )}

        {/* Main Single-Elevation Question Surface */}
        <div className={cn('rounded-2xl border overflow-hidden', surfaceCard)}>
          {/* Precision Progress Rail */}
          <div className={cn('h-1 w-full', isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100')}>
            <div
              className={cn('h-full transition-all duration-300', isGirlyMode ? 'bg-pink-500' : 'bg-emerald-500')}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            {/* Unboxed Question Metadata Line */}
            <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium', mutedText)}>
              <span className={isGirlyMode ? 'text-pink-500 font-semibold' : 'text-emerald-500 font-semibold'}>
                {currentQuestion.cognitiveLevel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.theorist}</span>
              <span aria-hidden="true">·</span>
              <span>{currentQuestion.conceptTag}</span>
            </div>

            {/* Question Prompt */}
            <h3 className="text-lg sm:text-xl font-semibold leading-relaxed tracking-tight">
              {currentQuestion.question}
            </h3>

            {/* 4 Multiple Choice Options */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isCorrect = idx === currentQuestion.correctAnswer;
                const isSelected = idx === selectedOption;

                let optionClasses = isDarkMode
                  ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800/60'
                  : 'bg-zinc-50/80 border-zinc-200 text-zinc-800 hover:border-zinc-400 hover:bg-zinc-100/80';

                if (isAnswered) {
                  if (isCorrect) {
                    optionClasses = isDarkMode
                      ? 'bg-emerald-950/50 border-emerald-500 text-emerald-100'
                      : 'bg-emerald-50 border-emerald-600 text-emerald-950';
                  } else if (isSelected) {
                    optionClasses = isDarkMode
                      ? 'bg-rose-950/45 border-rose-500 text-rose-100'
                      : 'bg-rose-50 border-rose-500 text-rose-950';
                  } else {
                    optionClasses = isDarkMode
                      ? 'bg-zinc-950/30 border-zinc-800/60 text-zinc-500'
                      : 'bg-zinc-50/40 border-zinc-200/70 text-zinc-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => handleAnswer(idx)}
                    className={cn(
                      'w-full p-4 rounded-xl border text-left transition-all duration-150 flex items-start gap-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500',
                      optionClasses
                    )}
                  >
                    <span
                      className={cn(
                        'w-6 h-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 border',
                        isAnswered && isCorrect
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : isAnswered && isSelected
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : isDarkMode
                              ? 'border-zinc-700 text-zinc-400'
                              : 'border-zinc-300 text-zinc-500'
                      )}
                    >
                      {OPTION_LETTERS[idx]}
                    </span>
                    <span className="flex-1 text-sm sm:text-[15px] leading-relaxed">{opt}</span>
                    {isAnswered && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" aria-label="Correct answer" />
                    )}
                    {isAnswered && isSelected && !isCorrect && (
                      <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" aria-label="Incorrect selection" />
                    )}
                  </button>
                );
              })}
            </div>

            {!isAnswered && (
              <p className={cn('text-xs hidden sm:block', mutedText)}>
                Keyboard: press 1–4 or A–D to select an option.
              </p>
            )}

            {/* Academic Rationale & Primary Source Evidence */}
            <AnimatePresence>
              {isAnswered && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.18 }}
                  className={cn('pt-6 border-t space-y-4', dividerColor)}
                >
                  {/* Dual-coded Verdict */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold">
                      {selectedOption === currentQuestion.correctAnswer ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                          <span className="text-emerald-500">Correct Analysis</span>
                        </>
                      ) : selectedOption === -1 ? (
                        <>
                          <Clock className="w-4 h-4 text-amber-500" />
                          <span className="text-amber-500">
                            Time Expired — Correct option is {OPTION_LETTERS[currentQuestion.correctAnswer]}
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-500" />
                          <span className="text-rose-500">
                            Incorrect — Correct option is {OPTION_LETTERS[currentQuestion.correctAnswer]}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Rationale Prose */}
                  <div className="space-y-1.5">
                    <p className={cn('text-xs font-semibold', mutedText)}>Clinical & Theoretical Rationale</p>
                    <p className="text-sm leading-relaxed">{currentQuestion.rationale}</p>
                  </div>

                  {/* Source Citation & Excerpt */}
                  <div className={cn('pt-3 border-t space-y-2', dividerColor)}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className={cn('text-xs flex flex-wrap items-center gap-x-2 gap-y-0.5', mutedText)}>
                        <span className="font-semibold text-emerald-500">Source Article:</span>
                        <span className={isDarkMode ? 'text-zinc-200 font-medium' : 'text-zinc-800 font-medium'}>
                          {currentQuestion.sourceArticleTitle}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{currentQuestion.sourceSectionHeading}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        {currentQuestion.sourceExcerpt && (
                          <button
                            type="button"
                            onClick={() => setShowSourceExcerpt(prev => !prev)}
                            className={cn('text-xs font-medium hover:underline', mutedText)}
                          >
                            {showSourceExcerpt ? 'Hide Excerpt' : 'Show Excerpt'}
                          </button>
                        )}
                        {onOpenArticle && (
                          <button
                            type="button"
                            onClick={() => onOpenArticle(currentQuestion.sourceArticleId)}
                            className="inline-flex items-center gap-1 text-xs font-medium text-emerald-500 hover:underline whitespace-nowrap"
                          >
                            <span>Read in Log</span>
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    {showSourceExcerpt && currentQuestion.sourceExcerpt && (
                      <blockquote className={cn('text-xs italic leading-relaxed px-3.5 py-2.5 rounded-xl border', isDarkMode ? 'bg-zinc-950/70 border-zinc-800 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-600')}>
                        "{currentQuestion.sourceExcerpt}"
                      </blockquote>
                    )}
                  </div>

                  {/* Advance Button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className={cn(
                        'w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap',
                        accentPrimary
                      )}
                    >
                      <span>
                        {currentIndex < examQuestions.length - 1 ? 'Next Question' : 'View Exam Debrief'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  }

  // ==================== STAGE 3: EXAM DEBRIEF & MASTERY REPORT ====================
  const reviewList =
    reviewFilter === 'missed'
      ? resultsSummary.missedQuestions
      : reviewFilter === 'flagged'
        ? resultsSummary.flaggedQuestions
        : examQuestions;

  const performanceLabel =
    resultsSummary.scorePct >= 90
      ? 'Distinction'
      : resultsSummary.scorePct >= 75
        ? 'Proficient'
        : resultsSummary.scorePct >= 60
          ? 'Developing Mastery'
          : 'Needs Review';

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Debrief Header Card */}
      <div className={cn('rounded-2xl border p-6 sm:p-8 space-y-6', surfaceCard)}>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <div className={cn('flex items-center gap-2 text-xs font-medium', mutedText)}>
              <span>Exam Debrief</span>
              <span aria-hidden="true">·</span>
              <span>{performanceLabel}</span>
              {repeatRound > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Attempt #{repeatRound}</span>
                </>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
              {resultsSummary.scorePct}% Accuracy ({resultsSummary.correctCount} / {resultsSummary.total})
            </h2>
            <p className={cn('text-sm', mutedText)}>
              Best consecutive streak: <span className="tabular-nums font-medium">{bestStreak}</span> · Flagged for study:{' '}
              <span className="tabular-nums font-medium">{resultsSummary.flaggedQuestions.length}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {resultsSummary.missedOrFlagged.length > 0 && (
              <button
                type="button"
                onClick={() => repeatExamSet(resultsSummary.missedOrFlagged)}
                className={cn(
                  'px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap',
                  isDarkMode
                    ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                    : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                )}
              >
                Drill Missed & Flagged ({resultsSummary.missedOrFlagged.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => repeatExamSet()}
              className={cn(
                'px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap',
                isDarkMode
                  ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                  : 'border-zinc-300 text-zinc-800 hover:bg-zinc-100'
              )}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Repeat Same Set</span>
            </button>
            <button
              type="button"
              onClick={() => setStage('setup')}
              className={cn(
                'px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap',
                accentPrimary
              )}
            >
              New Exam Setup
            </button>
          </div>
        </div>

        {/* Performance Breakdown by Cognitive Level & Source Article */}
        <div className={cn('pt-5 border-t grid grid-cols-1 md:grid-cols-2 gap-6', dividerColor)}>
          <div className="space-y-3">
            <h3 className={cn('text-xs font-semibold', mutedText)}>By Cognitive Level</h3>
            <div className="space-y-2.5">
              {resultsSummary.byLevel.map(([level, stats]) => {
                const pct = Math.round((stats.correct / stats.total) * 100);
                return (
                  <div key={level} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium">{level}</span>
                      <span className={cn('tabular-nums', mutedText)}>
                        {stats.correct}/{stats.total} ({pct}%)
                      </span>
                    </div>
                    <div className={cn('h-1.5 rounded-full overflow-hidden', isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100')}>
                      <div
                        className={cn('h-full rounded-full', pct >= 70 ? 'bg-emerald-500' : 'bg-amber-500')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className={cn('text-xs font-semibold', mutedText)}>By Log Article Source</h3>
            <div className="space-y-2.5">
              {resultsSummary.byArticle.map(([articleId, stats]) => {
                const pct = Math.round((stats.correct / stats.total) * 100);
                return (
                  <div key={articleId} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium truncate">{stats.title}</span>
                      <span className={cn('tabular-nums shrink-0', mutedText)}>
                        {stats.correct}/{stats.total} ({pct}%)
                      </span>
                    </div>
                    <div className={cn('h-1.5 rounded-full overflow-hidden', isDarkMode ? 'bg-zinc-800' : 'bg-zinc-100')}>
                      <div
                        className={cn('h-full rounded-full', pct >= 70 ? 'bg-emerald-500' : 'bg-amber-500')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Concept & Question Review */}
      <div className={cn('rounded-2xl border p-6 space-y-5', surfaceCard)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-semibold">Study Review</h3>
          <div className={cn('inline-flex p-1 rounded-xl border gap-1 self-start', isDarkMode ? 'bg-zinc-950/70 border-zinc-800' : 'bg-zinc-100 border-zinc-200')}>
            {(
              [
                { id: 'missed', label: `Missed (${resultsSummary.missedQuestions.length})` },
                { id: 'flagged', label: `Flagged (${resultsSummary.flaggedQuestions.length})` },
                { id: 'all', label: `All (${examQuestions.length})` }
              ] as const
            ).map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap',
                  reviewFilter === tab.id
                    ? isGirlyMode
                      ? 'bg-pink-600 text-white'
                      : isDarkMode
                        ? 'bg-zinc-800 text-white'
                        : 'bg-white text-zinc-900 shadow-sm'
                    : mutedText
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {reviewList.length === 0 ? (
          <p className={cn('text-sm py-6 text-center', mutedText)}>
            {reviewFilter === 'missed'
              ? 'Zero missed questions on this exam.'
              : 'No questions were flagged during this session.'}
          </p>
        ) : (
          <div className={cn('divide-y', isDarkMode ? 'divide-zinc-800/80' : 'divide-zinc-200')}>
            {reviewList.map((q, idx) => {
              const rec = resultsSummary.answerMap.get(q.id);
              const wasCorrect = Boolean(rec?.isCorrect);
              return (
                <div key={q.id} className="py-5 first:pt-1 last:pb-1 space-y-2.5">
                  <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium', mutedText)}>
                    <span className={wasCorrect ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                      {wasCorrect ? 'Correct' : 'Missed'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{q.cognitiveLevel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.theorist}</span>
                    <span aria-hidden="true">·</span>
                    <span>{q.conceptTag}</span>
                  </div>

                  <p className="text-sm font-semibold leading-relaxed">
                    {idx + 1}. {q.question}
                  </p>

                  <div className="space-y-1 text-xs">
                    <p className="text-emerald-500 font-medium">
                      Correct Answer ({OPTION_LETTERS[q.correctAnswer]}): {q.options[q.correctAnswer]}
                    </p>
                    {!wasCorrect && rec && rec.selectedIndex >= 0 && (
                      <p className="text-rose-400">
                        Your Answer ({OPTION_LETTERS[rec.selectedIndex]}): {q.options[rec.selectedIndex]}
                      </p>
                    )}
                  </div>

                  <p className={cn('text-xs leading-relaxed', mutedText)}>{q.rationale}</p>

                  <div className={cn('flex flex-wrap items-center justify-between gap-2 text-xs pt-1', mutedText)}>
                    <span>
                      Source: <strong className={isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}>{q.sourceArticleTitle}</strong>
                    </span>
                    {onOpenArticle && (
                      <button
                        type="button"
                        onClick={() => onOpenArticle(q.sourceArticleId)}
                        className="inline-flex items-center gap-1 text-emerald-500 hover:underline font-medium"
                      >
                        <span>Open Article</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

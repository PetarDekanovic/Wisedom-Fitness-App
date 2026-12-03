import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Swords,
  Copy,
  Check,
  Volume2,
  VolumeX,
  ArrowLeft,
  Trophy,
  Flame,
  Clock,
  Users,
  RefreshCw,
  Shuffle,
  Shield,
  Sparkles,
  Wifi,
  WifiOff,
  LogIn,
  PlusCircle,
} from 'lucide-react';
import type { PairConnectWord } from './WordPairConnectGame';
import {
  HERO_CLASSES,
  HeroClassId,
  calculateHeroLevel,
  getRpgSfxMuted,
  setRpgSfxMuted,
  playRpgSfx,
} from '../lib/rpgHeroSystem';
import { cn } from '../lib/utils';

type PvpSlot = 'host' | 'guest';

interface PvpPlayerState {
  slot: PvpSlot;
  clientId: string;
  name: string;
  heroClass: HeroClassId;
  heroLevel: number;
  learnedCount: number;
  score: number;
  streak: number;
  bestStreak: number;
  mistakes: number;
  lastClaimAt: number;
  connected: boolean;
}

interface PvpRoomState {
  code: string;
  language: 'chinese' | 'hebrew';
  meaningLang: 'sr' | 'en';
  status: 'waiting' | 'countdown' | 'playing' | 'finished';
  countdownSec: number;
  durationSec: number;
  startedAt: number | null;
  endsAt: number | null;
  words: PairConnectWord[];
  leftOrder: string[];
  rightOrder: string[];
  claimedBy: Record<string, PvpSlot>;
  claimLog: Array<{ wordId: string; slot: PvpSlot; timestamp: number }>;
  host: PvpPlayerState;
  guest: PvpPlayerState | null;
  winner: PvpSlot | 'draw' | null;
  endReason: 'all_claimed' | 'time_up' | 'opponent_left' | null;
}

interface LobbyRoomSummary {
  code: string;
  language: 'chinese' | 'hebrew';
  meaningLang: 'sr' | 'en';
  wordCount: number;
  createdAt: number;
  host: {
    name: string;
    heroClass: HeroClassId;
    heroLevel: number;
    learnedCount: number;
  };
}

interface PvpPairDuelArenaProps {
  language: 'chinese' | 'hebrew';
  initialWords: PairConnectWord[];
  onRequestFreshWords: () => PairConnectWord[];
  onWordLearned?: (wordId: string) => void;
  onSpeakWord: (word: PairConnectWord) => void;
  onExit: () => void;
  heroClassId: HeroClassId;
  battleTag: string;
  learnedCount: number;
  isDarkMode: boolean;
}

export const PvpPairDuelArena: React.FC<PvpPairDuelArenaProps> = ({
  language,
  initialWords,
  onRequestFreshWords,
  onWordLearned,
  onSpeakWord,
  onExit,
  heroClassId,
  battleTag,
  learnedCount,
  isDarkMode,
}) => {
  const wsRef = useRef<WebSocket | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [lobbyRooms, setLobbyRooms] = useState<LobbyRoomSummary[]>([]);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [meaningLang, setMeaningLang] = useState<'sr' | 'en'>('sr');
  const [showPhonetic, setShowPhonetic] = useState(true);
  const [sfxMuted, setSfxMutedState] = useState<boolean>(() => getRpgSfxMuted());

  const [room, setRoom] = useState<PvpRoomState | null>(null);
  const [yourSlot, setYourSlot] = useState<PvpSlot | null>(null);
  const [roomWordCount, setRoomWordCount] = useState<number>(Math.min(15, initialWords.length));
  const [copiedCode, setCopiedCode] = useState(false);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [wrongFlash, setWrongFlash] = useState<{ leftId: string; rightId: string } | null>(null);
  const [stealFlash, setStealFlash] = useState<string | null>(null);
  const [recentClaim, setRecentClaim] = useState<{ wordId: string; slot: PvpSlot } | null>(null);
  const [timeLeftSec, setTimeLeftSec] = useState<number>(180);

  const myLevelInfo = calculateHeroLevel(learnedCount);
  const myHero = HERO_CLASSES[heroClassId] || HERO_CLASSES.paladin;
  const duelPool = useMemo(() => initialWords.slice(0, 15), [initialWords]);

  const onWordLearnedRef = useRef(onWordLearned);
  onWordLearnedRef.current = onWordLearned;

  const yourSlotRef = useRef<PvpSlot | null>(yourSlot);
  yourSlotRef.current = yourSlot;

  const toggleMute = () => {
    const next = !sfxMuted;
    setSfxMutedState(next);
    setRpgSfxMuted(next);
  };

  // Connect WebSocket to /ws/pvp
  useEffect(() => {
    let closedByCleanup = false;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/pvp`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setWsConnected(true);
        setErrorBanner(null);
        ws.send(JSON.stringify({ type: 'pvp:lobby_subscribe', language }));
      };

      ws.onmessage = (evt) => {
        try {
          const data = JSON.parse(String(evt.data));
          if (data.type === 'pvp:lobby_list') {
            setLobbyRooms(Array.isArray(data.rooms) ? data.rooms : []);
            return;
          }
          if (data.type === 'pvp:error') {
            setErrorBanner(String(data.message || 'Greška u PvP vezi.'));
            playRpgSfx('error');
            return;
          }
          if (data.type === 'pvp:left') {
            setRoom(null);
            setYourSlot(null);
            setSelectedLeftId(null);
            setSelectedRightId(null);
            return;
          }
          if (data.type === 'pvp:claim_rejected') {
            if (data.reason === 'wrong_pair') {
              playRpgSfx('error');
              setWrongFlash({ leftId: data.leftId, rightId: data.rightId });
              setTimeout(() => setWrongFlash(null), 500);
            } else if (data.reason === 'already_claimed') {
              playRpgSfx('steal');
              setStealFlash('Protivnik je već osvojio ovu reč!');
              setTimeout(() => setStealFlash(null), 1600);
            }
            setSelectedLeftId(null);
            setSelectedRightId(null);
            return;
          }
          if (data.type === 'pvp:room_state') {
            const incomingRoom = data.room as PvpRoomState;
            const slot = (data.yourSlot as PvpSlot) || yourSlotRef.current;
            setRoom(incomingRoom);
            setYourSlot(slot);
            if (typeof data.wordCount === 'number') {
              setRoomWordCount(data.wordCount);
            }

            const event = data.event as Record<string, unknown> | undefined;
            if (event) {
              if (event.kind === 'countdown') {
                playRpgSfx('countdown');
                setSelectedLeftId(null);
                setSelectedRightId(null);
              } else if (event.kind === 'match_started') {
                playRpgSfx('levelup');
                setSelectedLeftId(null);
                setSelectedRightId(null);
              } else if (event.kind === 'word_claimed') {
                const claimedSlot = event.slot as PvpSlot;
                const wordId = String(event.wordId || '');
                setRecentClaim({ wordId, slot: claimedSlot });
                setTimeout(() => setRecentClaim(null), 850);
                if (claimedSlot === slot) {
                  playRpgSfx('match');
                  if (onWordLearnedRef.current && wordId) {
                    onWordLearnedRef.current(wordId);
                  }
                } else {
                  playRpgSfx('steal');
                }
                setSelectedLeftId((prev) => (prev === wordId ? null : prev));
                setSelectedRightId((prev) => (prev === wordId ? null : prev));
              } else if (event.kind === 'match_finished') {
                const winner = event.winner as PvpSlot | 'draw';
                if (winner === slot) {
                  playRpgSfx('victory');
                } else if (winner !== 'draw') {
                  playRpgSfx('defeat');
                }
              }
            }
          }
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        setWsConnected(false);
        if (!closedByCleanup) {
          reconnectTimer = setTimeout(connect, 2000);
        }
      };

      ws.onerror = () => {
        setWsConnected(false);
      };
    };

    connect();

    return () => {
      closedByCleanup = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        try {
          wsRef.current.send(JSON.stringify({ type: 'pvp:leave' }));
        } catch {
          // ignore
        }
        wsRef.current.close();
      }
      wsRef.current = null;
    };
  }, [language]);

  // Countdown clock during active match
  useEffect(() => {
    if (!room || room.status !== 'playing' || !room.endsAt) {
      if (room?.durationSec) setTimeLeftSec(room.durationSec);
      return;
    }
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((room.endsAt! - Date.now()) / 1000));
      setTimeLeftSec(remaining);
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [room?.status, room?.endsAt, room?.durationSec]);

  const sendMessage = (payload: Record<string, unknown>) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
      setErrorBanner('Veza sa PvP arenom nije aktivna. Pokušaj ponovo za trenutak.');
      return;
    }
    setErrorBanner(null);
    wsRef.current.send(JSON.stringify(payload));
  };

  const handleCreateRoom = () => {
    const wordsToUse = duelPool.length >= 4 ? duelPool : onRequestFreshWords().slice(0, 15);
    if (wordsToUse.length < 4) {
      setErrorBanner('Nema dovoljno reči u fondu za pokretanje PvP duela.');
      return;
    }
    sendMessage({
      type: 'pvp:create',
      language,
      meaningLang,
      words: wordsToUse,
      playerName: battleTag,
      heroClass: heroClassId,
      heroLevel: myLevelInfo.level,
      learnedCount,
    });
  };

  const handleJoinRoom = (codeRaw: string) => {
    const code = codeRaw.trim().toUpperCase();
    if (!code) {
      setErrorBanner('Unesi kod sobe (npr. CN-4K7M ili HE-9P2R).');
      return;
    }
    sendMessage({
      type: 'pvp:join',
      code,
      playerName: battleTag,
      heroClass: heroClassId,
      heroLevel: myLevelInfo.level,
      learnedCount,
    });
  };

  const handleLeaveRoom = () => {
    sendMessage({ type: 'pvp:leave' });
    setRoom(null);
    setYourSlot(null);
    setSelectedLeftId(null);
    setSelectedRightId(null);
  };

  const handleCopyCode = () => {
    if (!room?.code) return;
    navigator.clipboard?.writeText(room.code).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  const wordMap = useMemo(() => {
    const map = new Map<string, PairConnectWord>();
    if (room?.words) {
      for (const w of room.words) map.set(w.id, w);
    }
    return map;
  }, [room?.words]);

  const submitPair = (leftId: string, rightId: string) => {
    sendMessage({
      type: 'pvp:claim_pair',
      leftId,
      rightId,
    });
    setSelectedLeftId(null);
    setSelectedRightId(null);
  };

  const handleSelectLeft = (wordId: string) => {
    if (!room || room.status !== 'playing' || room.claimedBy[wordId]) return;
    const word = wordMap.get(wordId);
    if (word) onSpeakWord(word);

    if (selectedLeftId === wordId) {
      setSelectedLeftId(null);
      return;
    }
    if (selectedRightId) {
      submitPair(wordId, selectedRightId);
    } else {
      setSelectedLeftId(wordId);
    }
  };

  const handleSelectRight = (wordId: string) => {
    if (!room || room.status !== 'playing' || room.claimedBy[wordId]) return;
    if (selectedRightId === wordId) {
      setSelectedRightId(null);
      return;
    }
    if (selectedLeftId) {
      submitPair(selectedLeftId, wordId);
    } else {
      setSelectedRightId(wordId);
    }
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const me = room && yourSlot ? (yourSlot === 'host' ? room.host : room.guest) : null;
  const opponent = room && yourSlot ? (yourSlot === 'host' ? room.guest : room.host) : null;
  const totalWordsInDuel = room?.words.length || roomWordCount;
  const claimedCount = room ? Object.keys(room.claimedBy).length : 0;
  const remainingWords = Math.max(0, totalWordsInDuel - claimedCount);

  return (
    <div className="space-y-4">
      {/* Top Arena Navigation Bar */}
      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3',
          isDarkMode
            ? 'border-amber-500/25 bg-zinc-950/90 text-white'
            : 'border-zinc-200 bg-white text-zinc-900 shadow-sm'
        )}
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (room) handleLeaveRoom();
              onExit();
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
              isDarkMode
                ? 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
                : 'border-zinc-300 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
            )}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Izazov Znanja</span>
          </button>

          <div>
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm sm:text-base font-black tracking-tight">
                PvP Arena · {language === 'chinese' ? 'Kineski' : 'Hebrejski'} (15 Reči)
              </h3>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold',
              wsConnected
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            )}
          >
            {wsConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            <span>{wsConnected ? 'Uživo Povezano' : 'Povezivanje...'}</span>
          </span>

          <button
            type="button"
            onClick={toggleMute}
            title={sfxMuted ? 'Uključi efekte' : 'Utišaj efekte'}
            className={cn(
              'rounded-xl border p-2 transition-colors cursor-pointer',
              isDarkMode
                ? 'border-white/10 bg-white/5 text-zinc-300 hover:text-white'
                : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:text-zinc-900'
            )}
          >
            {sfxMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Error Banner */}
      <AnimatePresence>
        {errorBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="rounded-xl border border-red-500/35 bg-red-500/15 px-4 py-2.5 text-xs font-bold text-red-300 flex items-center justify-between gap-2"
          >
            <span>{errorBanner}</span>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="text-red-200 hover:text-white text-xs font-black cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 1: LOBBY */}
      {!room && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Create / Join Panel */}
          <div
            className={cn(
              'lg:col-span-7 rounded-2xl border p-5 sm:p-6 space-y-5',
              isDarkMode
                ? 'border-white/10 bg-gradient-to-br from-zinc-950 via-zinc-900/95 to-zinc-950'
                : 'border-zinc-200 bg-white shadow-sm'
            )}
          >
            {/* Your Active Fighter Summary */}
            <div className="flex items-center gap-4 pb-4 border-b border-white/10">
              <div className={cn('h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-black', myHero.ringClass)}>
                <img
                  src={myHero.portrait}
                  alt={myHero.nameEn}
                  referrerPolicy="no-referrer"
                  className={cn('h-full w-full object-cover object-top', myHero.portraitScaleClass)}
                />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                  Tvoj Borac u Areni
                </div>
                <div className="text-lg font-black truncate">
                  {battleTag}{' '}
                  <span className={cn('text-sm font-bold', myHero.badgeTextClass)}>
                    · {myHero.nameSr}
                  </span>
                </div>
                <div className="text-xs font-bold text-zinc-400 tabular-nums">
                  Nivo {myLevelInfo.level} · {learnedCount} naučenih reči · Isti fond od {duelPool.length} reči
                </div>
              </div>
            </div>

            {/* Meaning Language Toggle + Create Room */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-zinc-400">Jezik prevoda u duelu:</span>
                <div className="inline-flex rounded-xl border border-white/10 bg-black/30 p-0.5">
                  <button
                    type="button"
                    onClick={() => setMeaningLang('sr')}
                    className={cn(
                      'rounded-lg px-3 py-1 text-xs font-black transition-all cursor-pointer',
                      meaningLang === 'sr'
                        ? 'bg-amber-500 text-black'
                        : 'text-zinc-400 hover:text-white'
                    )}
                  >
                    SR / HR
                  </button>
                  <button
                    type="button"
                    onClick={() => setMeaningLang('en')}
                    className={cn(
                      'rounded-lg px-3 py-1 text-xs font-black transition-all cursor-pointer',
                      meaningLang === 'en'
                        ? 'bg-amber-500 text-black'
                        : 'text-zinc-400 hover:text-white'
                    )}
                  >
                    English
                  </button>
                </div>
              </div>

              <button
                type="button"
                disabled={!wsConnected}
                onClick={handleCreateRoom}
                className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 px-5 py-3.5 text-sm font-black uppercase tracking-wider text-white shadow-lg transition-all hover:brightness-110 disabled:opacity-50 cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Kreiraj PvP Sobu ({duelPool.length} Reči)</span>
              </button>

              <p className={cn('text-xs leading-relaxed', isDarkMode ? 'text-zinc-400' : 'text-zinc-600')}>
                Oba igrača dobijaju identičan fond od 15 reči iz trenutnog seta. Svaki tačan par osvaja reč za tebe — ko sakupi više od 15 reči pobeđuje!
              </p>
            </div>

            {/* Join by Code */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <label className="block text-[11px] font-black uppercase tracking-wider text-zinc-400">
                Pridruži se Sobom po Kodu
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleJoinRoom(joinCodeInput);
                  }}
                  placeholder={language === 'chinese' ? 'npr. CN-7K4M' : 'npr. HE-9P2R'}
                  className={cn(
                    'flex-1 rounded-xl border px-3.5 py-2.5 font-mono text-sm font-black uppercase tracking-widest outline-none',
                    isDarkMode
                      ? 'border-white/15 bg-black/60 text-white placeholder:text-zinc-600 focus:border-amber-400'
                      : 'border-zinc-300 bg-zinc-50 text-zinc-900 focus:border-amber-500'
                  )}
                />
                <button
                  type="button"
                  disabled={!wsConnected || !joinCodeInput.trim()}
                  onClick={() => handleJoinRoom(joinCodeInput)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-emerald-500 disabled:opacity-50 cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Uđi</span>
                </button>
              </div>
            </div>
          </div>

          {/* Open Waiting Rooms Lobby */}
          <div
            className={cn(
              'lg:col-span-5 rounded-2xl border p-5 flex flex-col justify-between',
              isDarkMode
                ? 'border-white/10 bg-zinc-950/90'
                : 'border-zinc-200 bg-white shadow-sm'
            )}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-emerald-400" />
                  <h4 className="text-sm font-black tracking-tight">
                    Otvorene Sobe Uživo
                  </h4>
                </div>
                <span className="font-mono text-xs font-bold text-zinc-500 tabular-nums">
                  {lobbyRooms.length} aktivno
                </span>
              </div>

              {lobbyRooms.length === 0 ? (
                <div
                  className={cn(
                    'rounded-2xl border border-dashed p-6 text-center space-y-2',
                    isDarkMode ? 'border-white/10 bg-white/[0.02]' : 'border-zinc-300 bg-zinc-50'
                  )}
                >
                  <Swords className="mx-auto h-7 w-7 text-zinc-500 opacity-70" />
                  <p className="text-xs font-bold text-zinc-400">
                    Trenutno nema otvorenih soba za {language === 'chinese' ? 'kineski' : 'hebrejski'}.
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Kreiraj novu sobu i podeli kod prijatelju (ili testiraj u drugom prozoru pregledača).
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {lobbyRooms.map((lr) => {
                    const hostCls = HERO_CLASSES[lr.host.heroClass] || HERO_CLASSES.paladin;
                    return (
                      <div
                        key={lr.code}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-xl border p-3 transition-colors',
                          isDarkMode
                            ? 'border-white/10 bg-zinc-900/80 hover:border-amber-500/40'
                            : 'border-zinc-200 bg-zinc-50 hover:border-amber-400'
                        )}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className={cn('h-11 w-11 shrink-0 overflow-hidden rounded-xl border bg-black', hostCls.ringClass)}>
                            <img
                              src={hostCls.portrait}
                              alt={hostCls.nameEn}
                              referrerPolicy="no-referrer"
                              className={cn('h-full w-full object-cover object-top', hostCls.portraitScaleClass)}
                            />
                          </div>
                          <div className="min-w-0">
                            <div className="text-xs font-black truncate">
                              {lr.host.name}{' '}
                              <span className={cn('font-bold', hostCls.badgeTextClass)}>
                                · Lv.{lr.host.heroLevel}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                              <span className="font-black text-amber-400">{lr.code}</span>
                              <span>· {lr.wordCount} reči</span>
                              <span>· {lr.meaningLang.toUpperCase()}</span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJoinRoom(lr.code)}
                          className="shrink-0 rounded-xl bg-amber-500 px-3 py-2 text-[11px] font-black uppercase tracking-wider text-black hover:bg-amber-400 cursor-pointer"
                        >
                          Igraj
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: WAITING ROOM */}
      {room && room.status === 'waiting' && (
        <div
          className={cn(
            'rounded-3xl border p-6 sm:p-8 text-center space-y-6',
            isDarkMode
              ? 'border-amber-500/25 bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950'
              : 'border-zinc-200 bg-white shadow-md'
          )}
        >
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-amber-400">
              Soba Spremna · Fond od {roomWordCount} Reči
            </span>
            <h3 className="text-xl sm:text-2xl font-black">
              Čekanje Protivnika za Duel
            </h3>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto">
              Pošalji ovaj kod drugom igraču — čim uđe, odbrojavanje počinje i oboje dobijate istih {roomWordCount} reči.
            </p>
          </div>

          {/* Room Code Display */}
          <div className="inline-flex flex-col sm:flex-row items-center gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-6 py-4">
            <span className="font-mono text-3xl sm:text-4xl font-black tracking-[0.2em] text-amber-400 tabular-nums">
              {room.code}
            </span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-4 py-2 text-xs font-black uppercase tracking-wider text-black hover:bg-amber-400 cursor-pointer"
            >
              {copiedCode ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedCode ? 'Kopirano!' : 'Kopiraj Kod'}</span>
            </button>
          </div>

          {/* VS Slots */}
          <div className="grid grid-cols-1 sm:grid-cols-3 items-center gap-4 max-w-xl mx-auto pt-2">
            {/* Host */}
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-black/40 p-4">
              <div className={cn('h-20 w-20 overflow-hidden rounded-2xl border-2 bg-black', myHero.ringClass)}>
                <img
                  src={HERO_CLASSES[room.host.heroClass].portrait}
                  alt={room.host.name}
                  referrerPolicy="no-referrer"
                  className={cn('h-full w-full object-cover object-top', HERO_CLASSES[room.host.heroClass].portraitScaleClass)}
                />
              </div>
              <div className="text-sm font-black">{room.host.name}</div>
              <div className="text-[11px] font-bold text-amber-400">
                {HERO_CLASSES[room.host.heroClass].nameSr} · Lv.{room.host.heroLevel}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <span className="font-black text-2xl text-amber-500 tracking-widest">VS</span>
            </div>

            {/* Waiting Opponent */}
            <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 bg-black/25 p-4 min-h-[156px]">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10"
              >
                <Swords className="h-6 w-6 text-amber-400" />
              </motion.div>
              <div className="text-xs font-bold text-zinc-400">Čeka se izazivač...</div>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={handleLeaveRoom}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-white/10 cursor-pointer"
            >
              Otkaži Sobu
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: COUNTDOWN & LIVE 15-WORD DUEL */}
      {room && (room.status === 'countdown' || room.status === 'playing') && me && opponent && (
        <div className="space-y-4">
          {/* Dual Hero VS Scoreboard HUD */}
          <div
            className={cn(
              'rounded-2xl border p-3.5 sm:p-4 space-y-3',
              isDarkMode
                ? 'border-white/10 bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950'
                : 'border-zinc-200 bg-white shadow-md'
            )}
          >
            <div className="grid grid-cols-11 items-center gap-2">
              {/* YOU (Left 4 cols) */}
              <div className="col-span-5 flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className={cn('relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-black', HERO_CLASSES[me.heroClass].ringClass)}>
                  <img
                    src={HERO_CLASSES[me.heroClass].portrait}
                    alt={me.name}
                    referrerPolicy="no-referrer"
                    className={cn('h-full w-full object-cover object-top', HERO_CLASSES[me.heroClass].portraitScaleClass)}
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-black/80 text-center font-mono text-[9px] font-black text-amber-300">
                    Lv.{me.heroLevel}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-black truncate text-emerald-400">
                      {me.name} (Ti)
                    </span>
                    {me.streak >= 2 && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-amber-400">
                        <Flame className="h-3 w-3" />
                        {me.streak}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-mono text-xl sm:text-2xl font-black text-white tabular-nums">
                      {me.score}
                    </span>
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">/ {totalWordsInDuel}</span>
                  </div>
                </div>
              </div>

              {/* CENTER CLOCK (1 col -> expanded nicely via flex) */}
              <div className="col-span-1 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-1 font-mono text-xs sm:text-sm font-black text-amber-400 tabular-nums">
                  <Clock className="hidden sm:inline h-3.5 w-3.5" />
                  <span>{formatClock(timeLeftSec)}</span>
                </div>
                <div className="text-[10px] font-bold text-zinc-500 tabular-nums whitespace-nowrap">
                  {remainingWords} ostalo
                </div>
              </div>

              {/* OPPONENT (Right 5 cols) */}
              <div className="col-span-5 flex flex-row-reverse items-center gap-2.5 sm:gap-3 min-w-0 text-right">
                <div className={cn('relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-xl border-2 bg-black', HERO_CLASSES[opponent.heroClass].ringClass)}>
                  <img
                    src={HERO_CLASSES[opponent.heroClass].portrait}
                    alt={opponent.name}
                    referrerPolicy="no-referrer"
                    className={cn('h-full w-full object-cover object-top', HERO_CLASSES[opponent.heroClass].portraitScaleClass)}
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-black/80 text-center font-mono text-[9px] font-black text-amber-300">
                    Lv.{opponent.heroLevel}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-end gap-1.5">
                    {opponent.streak >= 2 && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-rose-400">
                        <Flame className="h-3 w-3" />
                        {opponent.streak}
                      </span>
                    )}
                    <span className="text-xs sm:text-sm font-black truncate text-rose-400">
                      {opponent.name}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-end gap-1.5">
                    <span className="font-mono text-xs text-zinc-500 tabular-nums">/ {totalWordsInDuel}</span>
                    <span className="font-mono text-xl sm:text-2xl font-black text-white tabular-nums">
                      {opponent.score}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Dual Claim Progress Bar */}
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800 flex">
              <motion.div
                animate={{ width: `${(me.score / Math.max(1, totalWordsInDuel)) * 100}%` }}
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
              />
              <div className="flex-1 bg-transparent" />
              <motion.div
                animate={{ width: `${(opponent.score / Math.max(1, totalWordsInDuel)) * 100}%` }}
                className="h-full bg-gradient-to-l from-rose-500 to-orange-500"
              />
            </div>

            {/* Toolbar Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPhonetic((v) => !v)}
                  className={cn(
                    'rounded-lg border px-2.5 py-1 font-bold transition-colors cursor-pointer',
                    showPhonetic
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-white/10 bg-white/5 text-zinc-400'
                  )}
                >
                  {language === 'chinese' ? 'Pinyin' : 'Izgovor'}: {showPhonetic ? 'DA' : 'NE'}
                </button>
                <span className="text-zinc-500 font-mono">Soba: {room.code}</span>
              </div>

              {stealFlash && (
                <span className="font-black text-rose-400 animate-pulse">
                  ⚡ {stealFlash}
                </span>
              )}

              <button
                type="button"
                onClick={handleLeaveRoom}
                className="text-zinc-400 hover:text-red-400 font-bold cursor-pointer"
              >
                Predaj / Napusti
              </button>
            </div>
          </div>

          {/* 3-2-1 Countdown Overlay */}
          {room.status === 'countdown' ? (
            <div className="rounded-3xl border border-amber-500/30 bg-zinc-950/95 p-12 text-center space-y-3">
              <div className="text-xs font-black uppercase tracking-[0.25em] text-amber-400">
                Duel Počinje za
              </div>
              <motion.div
                key={room.countdownSec}
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="font-mono text-7xl font-black text-white tabular-nums"
              >
                {room.countdownSec}
              </motion.div>
              <p className="text-xs text-zinc-400">
                Spoji parove brže od protivnika na istom fondu od {totalWordsInDuel} reči!
              </p>
            </div>
          ) : (
            /* Shared 15-Word Match-Pairs Board */
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
              {/* LEFT COLUMN: Target Words (Chinese / Hebrew) */}
              <div className="space-y-2">
                <div className="px-1 text-[10px] font-black uppercase tracking-widest text-amber-400">
                  {language === 'chinese' ? 'Kineski (Hanzi)' : 'Hebrejski'}
                </div>
                {room.leftOrder.map((wordId) => {
                  const word = wordMap.get(wordId);
                  if (!word) return null;
                  const claimedSlot = room.claimedBy[wordId];
                  const isMine = claimedSlot === yourSlot;
                  const isOpp = Boolean(claimedSlot && claimedSlot !== yourSlot);
                  const isSelected = selectedLeftId === wordId;
                  const isWrong = wrongFlash?.leftId === wordId;
                  const isJustClaimed = recentClaim?.wordId === wordId;

                  return (
                    <motion.button
                      key={`L_${wordId}`}
                      type="button"
                      disabled={Boolean(claimedSlot)}
                      onClick={() => handleSelectLeft(wordId)}
                      animate={
                        isWrong
                          ? { x: [-5, 5, -4, 4, 0] }
                          : isJustClaimed
                            ? { scale: [1, 1.03, 1] }
                            : {}
                      }
                      transition={{ duration: 0.25 }}
                      className={cn(
                        'w-full rounded-xl border px-3 py-2.5 text-left transition-all relative overflow-hidden',
                        claimedSlot
                          ? isMine
                            ? 'border-emerald-500/35 bg-emerald-500/12 opacity-60 cursor-default'
                            : 'border-rose-500/35 bg-rose-500/12 opacity-50 cursor-default'
                          : isWrong
                            ? 'border-red-500 bg-red-500/20'
                            : isSelected
                              ? HERO_CLASSES[me.heroClass].selectedCardClass
                              : isDarkMode
                                ? 'border-white/10 bg-zinc-900/90 hover:border-amber-400/50 cursor-pointer'
                                : 'border-zinc-200 bg-white hover:border-amber-400 cursor-pointer shadow-sm'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div
                            dir={word.isRtl ? 'rtl' : 'ltr'}
                            className={cn(
                              'font-black leading-tight truncate',
                              language === 'hebrew' ? 'text-lg sm:text-xl' : 'text-base sm:text-lg',
                              claimedSlot
                                ? isMine
                                  ? 'text-emerald-300 line-through'
                                  : 'text-rose-300 line-through'
                                : isDarkMode
                                  ? 'text-white'
                                  : 'text-zinc-900'
                            )}
                          >
                            {word.targetText}
                          </div>
                          {showPhonetic && word.phonetic && (
                            <div className="text-[11px] font-medium text-zinc-400 truncate">
                              {word.phonetic}
                            </div>
                          )}
                        </div>

                        {claimedSlot && (
                          <span
                            className={cn(
                              'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black uppercase',
                              isMine
                                ? 'bg-emerald-500/25 text-emerald-300'
                                : 'bg-rose-500/25 text-rose-300'
                            )}
                          >
                            {isMine ? 'TI ✓' : 'PROT.'}
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* RIGHT COLUMN: Meanings (Serbian / English) */}
              <div className="space-y-2">
                <div className="px-1 text-[10px] font-black uppercase tracking-widest text-sky-400">
                  {room.meaningLang === 'sr' ? 'Značenje (SR/HR)' : 'Meaning (EN)'}
                </div>
                {room.rightOrder.map((wordId) => {
                  const word = wordMap.get(wordId);
                  if (!word) return null;
                  const claimedSlot = room.claimedBy[wordId];
                  const isMine = claimedSlot === yourSlot;
                  const isSelected = selectedRightId === wordId;
                  const isWrong = wrongFlash?.rightId === wordId;
                  const isJustClaimed = recentClaim?.wordId === wordId;
                  const meaningText = room.meaningLang === 'sr' ? word.serbian : word.english;

                  return (
                    <motion.button
                      key={`R_${wordId}`}
                      type="button"
                      disabled={Boolean(claimedSlot)}
                      onClick={() => handleSelectRight(wordId)}
                      animate={
                        isWrong
                          ? { x: [-5, 5, -4, 4, 0] }
                          : isJustClaimed
                            ? { scale: [1, 1.03, 1] }
                            : {}
                      }
                      transition={{ duration: 0.25 }}
                      className={cn(
                        'w-full rounded-xl border px-3 py-2.5 text-left transition-all min-h-[54px] flex items-center justify-between gap-2',
                        claimedSlot
                          ? isMine
                            ? 'border-emerald-500/35 bg-emerald-500/12 opacity-60 cursor-default'
                            : 'border-rose-500/35 bg-rose-500/12 opacity-50 cursor-default'
                          : isWrong
                            ? 'border-red-500 bg-red-500/20'
                            : isSelected
                              ? HERO_CLASSES[me.heroClass].selectedCardClass
                              : isDarkMode
                                ? 'border-white/10 bg-zinc-900/90 hover:border-sky-400/50 cursor-pointer'
                                : 'border-zinc-200 bg-white hover:border-sky-400 cursor-pointer shadow-sm'
                      )}
                    >
                      <span
                        className={cn(
                          'text-xs sm:text-sm font-bold leading-snug line-clamp-2',
                          claimedSlot
                            ? isMine
                              ? 'text-emerald-300 line-through'
                              : 'text-rose-300 line-through'
                            : isDarkMode
                              ? 'text-zinc-100'
                              : 'text-zinc-900'
                        )}
                      >
                        {meaningText}
                      </span>

                      {claimedSlot && (
                        <span
                          className={cn(
                            'shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-black uppercase',
                            isMine
                              ? 'bg-emerald-500/25 text-emerald-300'
                              : 'bg-rose-500/25 text-rose-300'
                          )}
                        >
                          {isMine ? '✓' : '✕'}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STAGE 4: FINISHED DEBRIEF */}
      {room && room.status === 'finished' && me && (
        <div
          className={cn(
            'rounded-3xl border p-6 sm:p-8 space-y-6',
            room.winner === yourSlot
              ? 'border-amber-400/40 bg-gradient-to-b from-amber-950/35 via-zinc-950 to-zinc-950'
              : room.winner === 'draw'
                ? 'border-sky-400/35 bg-gradient-to-b from-sky-950/30 via-zinc-950 to-zinc-950'
                : 'border-rose-500/35 bg-gradient-to-b from-rose-950/30 via-zinc-950 to-zinc-950'
          )}
        >
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-4 py-1 text-xs font-black uppercase tracking-widest text-amber-400">
              <Trophy className="h-4 w-4" />
              <span>
                {room.endReason === 'opponent_left'
                  ? 'Protivnik je napustio duel'
                  : room.endReason === 'time_up'
                    ? 'Vreme je isteklo'
                    : `Svih ${totalWordsInDuel} reči rešeno`}
              </span>
            </div>

            <h3 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              {room.winner === yourSlot
                ? 'POBEDA U ARENI!'
                : room.winner === 'draw'
                  ? 'NEREŠEN DUEL!'
                  : 'PORAZ — POKUŠAJ REVANŠ!'}
            </h3>

            <div className="font-mono text-2xl sm:text-3xl font-black tabular-nums pt-1">
              <span className="text-emerald-400">{me.score}</span>
              <span className="mx-3 text-zinc-500">:</span>
              <span className="text-rose-400">{opponent?.score ?? 0}</span>
            </div>
          </div>

          {/* Player Comparison Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
            {[me, opponent].filter(Boolean).map((p) => {
              const player = p!;
              const cls = HERO_CLASSES[player.heroClass];
              const isMe = player.slot === yourSlot;
              const isWinner = room.winner === player.slot;
              return (
                <div
                  key={player.slot}
                  className={cn(
                    'flex items-center gap-3.5 rounded-2xl border p-4',
                    isWinner
                      ? 'border-amber-400/50 bg-amber-500/10'
                      : 'border-white/10 bg-black/40'
                  )}
                >
                  <div className={cn('h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 bg-black', cls.ringClass)}>
                    <img
                      src={cls.portrait}
                      alt={player.name}
                      referrerPolicy="no-referrer"
                      className={cn('h-full w-full object-cover object-top', cls.portraitScaleClass)}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-black text-sm text-white truncate">
                        {player.name} {isMe ? '(Ti)' : ''}
                      </span>
                      {isWinner && <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />}
                    </div>
                    <div className={cn('text-xs font-bold', cls.badgeTextClass)}>
                      {cls.nameSr} · Nivo {player.heroLevel}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-3 text-[11px] font-mono text-zinc-300 tabular-nums">
                      <span>Osvojeno: <strong>{player.score}</strong></span>
                      <span>Niz: <strong>{player.bestStreak}</strong></span>
                      <span>Greške: <strong>{player.mistakes}</strong></span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Rematch Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {opponent?.connected && (
              <>
                <button
                  type="button"
                  onClick={() => sendMessage({ type: 'pvp:rematch', sameWords: true })}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-xs font-black uppercase tracking-wider text-black hover:bg-amber-400 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Revanš (Istih {totalWordsInDuel} Reči)</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const fresh = onRequestFreshWords().slice(0, 15);
                    sendMessage({ type: 'pvp:rematch', sameWords: false, words: fresh });
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-black uppercase tracking-wider text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <Shuffle className="h-4 w-4" />
                  <span>Novi Revanš (Novih 15 Reči)</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={handleLeaveRoom}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-bold text-zinc-200 hover:bg-white/10 cursor-pointer"
            >
              <Shield className="h-4 w-4" />
              <span>Nazad u PvP Lobi</span>
            </button>
          </div>

          {/* 15-Word Breakdown */}
          {room.words.length > 0 && (
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="text-[11px] font-black uppercase tracking-widest text-zinc-400">
                Pregled svih {room.words.length} reči iz duela
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {room.words.map((w) => {
                  const claimedSlot = room.claimedBy[w.id];
                  const isMine = claimedSlot === yourSlot;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSpeakWord(w)}
                      className={cn(
                        'flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors hover:bg-white/5 cursor-pointer',
                        isMine
                          ? 'border-emerald-500/30 bg-emerald-500/8'
                          : claimedSlot
                            ? 'border-rose-500/30 bg-rose-500/8'
                            : 'border-white/10 bg-black/30'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="font-black text-sm text-white truncate">
                          {w.targetText}{' '}
                          <span className="font-normal text-xs text-zinc-400">
                            {w.phonetic}
                          </span>
                        </div>
                        <div className="text-xs text-zinc-300 truncate">
                          {room.meaningLang === 'sr' ? w.serbian : w.english}
                        </div>
                      </div>
                      <span
                        className={cn(
                          'shrink-0 rounded-md px-2 py-0.5 text-[10px] font-black uppercase',
                          isMine
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : claimedSlot
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-zinc-700/50 text-zinc-400'
                        )}
                      >
                        {isMine ? 'Ti' : claimedSlot ? opponent?.name.slice(0, 8) || 'Prot.' : '—'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

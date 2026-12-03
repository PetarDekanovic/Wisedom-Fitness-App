import type http from 'http';
import { WebSocketServer, WebSocket } from 'ws';

export type PvpLanguage = 'chinese' | 'hebrew';
export type PvpHeroClass = 'wizard' | 'paladin' | 'barbarian' | 'archer';
export type PvpSlot = 'host' | 'guest';

export interface PvpWordItem {
  id: string;
  targetText: string;
  phonetic: string;
  vuk?: string;
  serbian: string;
  english: string;
  emoji?: string;
  isRtl?: boolean;
}

export interface PvpPlayerState {
  slot: PvpSlot;
  clientId: string;
  name: string;
  heroClass: PvpHeroClass;
  heroLevel: number;
  learnedCount: number;
  score: number;
  streak: number;
  bestStreak: number;
  mistakes: number;
  lastClaimAt: number;
  connected: boolean;
}

export interface PvpClaimLogItem {
  wordId: string;
  slot: PvpSlot;
  timestamp: number;
}

export interface PvpRoomPublicState {
  code: string;
  language: PvpLanguage;
  meaningLang: 'sr' | 'en';
  status: 'waiting' | 'countdown' | 'playing' | 'finished';
  countdownSec: number;
  durationSec: number;
  startedAt: number | null;
  endsAt: number | null;
  words: PvpWordItem[];
  leftOrder: string[];
  rightOrder: string[];
  claimedBy: Record<string, PvpSlot>;
  claimLog: PvpClaimLogItem[];
  host: PvpPlayerState;
  guest: PvpPlayerState | null;
  winner: PvpSlot | 'draw' | null;
  endReason: 'all_claimed' | 'time_up' | 'opponent_left' | null;
}

interface InternalRoom extends PvpRoomPublicState {
  createdAt: number;
  hostWs: WebSocket | null;
  guestWs: WebSocket | null;
  countdownTimer?: ReturnType<typeof setInterval>;
  matchTimer?: ReturnType<typeof setTimeout>;
}

const VALID_CLASSES = new Set<PvpHeroClass>(['wizard', 'paladin', 'barbarian', 'archer']);
const ROOM_DURATION_SEC = 180;
const COUNTDOWN_SEC = 3;

function sanitizeHeroClass(raw: unknown): PvpHeroClass {
  if (typeof raw === 'string' && VALID_CLASSES.has(raw as PvpHeroClass)) {
    return raw as PvpHeroClass;
  }
  return 'paladin';
}

function sanitizeName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Seeker';
  const trimmed = raw.trim().replace(/[<>]/g, '').slice(0, 20);
  return trimmed.length > 0 ? trimmed : 'Seeker';
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function normalizeMeaning(text: string): string {
  return (text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function generateRoomCode(language: PvpLanguage, existing: Map<string, InternalRoom>): string {
  const prefix = language === 'chinese' ? 'CN' : 'HE';
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 30; attempt++) {
    let suffix = '';
    for (let i = 0; i < 4; i++) {
      suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
    const code = `${prefix}-${suffix}`;
    if (!existing.has(code)) return code;
  }
  return `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}`;
}

function sanitizeWords(rawWords: unknown): PvpWordItem[] {
  if (!Array.isArray(rawWords)) return [];
  const seen = new Set<string>();
  const cleaned: PvpWordItem[] = [];

  for (const item of rawWords) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const id = String(obj.id || '').trim();
    const targetText = String(obj.targetText || '').trim();
    const serbian = String(obj.serbian || '').trim();
    const english = String(obj.english || '').trim();
    if (!id || !targetText || (!serbian && !english) || seen.has(id)) continue;
    seen.add(id);
    cleaned.push({
      id,
      targetText: targetText.slice(0, 80),
      phonetic: String(obj.phonetic || '').trim().slice(0, 80),
      vuk: obj.vuk ? String(obj.vuk).trim().slice(0, 80) : undefined,
      serbian: (serbian || english).slice(0, 120),
      english: (english || serbian).slice(0, 120),
      emoji: obj.emoji ? String(obj.emoji).trim().slice(0, 12) : undefined,
      isRtl: Boolean(obj.isRtl),
    });
    if (cleaned.length >= 15) break;
  }
  return cleaned;
}

function serializeRoom(room: InternalRoom): PvpRoomPublicState {
  return {
    code: room.code,
    language: room.language,
    meaningLang: room.meaningLang,
    status: room.status,
    countdownSec: room.countdownSec,
    durationSec: room.durationSec,
    startedAt: room.startedAt,
    endsAt: room.endsAt,
    // Hide word list while waiting so neither player studies early before duel starts
    words: room.status === 'waiting' ? [] : room.words,
    leftOrder: room.status === 'waiting' ? [] : room.leftOrder,
    rightOrder: room.status === 'waiting' ? [] : room.rightOrder,
    claimedBy: room.claimedBy,
    claimLog: room.claimLog,
    host: room.host,
    guest: room.guest,
    winner: room.winner,
    endReason: room.endReason,
  };
}

function sendJson(ws: WebSocket | null, payload: unknown): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // ignore send error on closing socket
  }
}

export function attachPvpWebSocketServer(httpServer: http.Server): WebSocketServer {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws/pvp' });

  const rooms = new Map<string, InternalRoom>();
  const socketToClientId = new Map<WebSocket, string>();
  const socketToRoomCode = new Map<WebSocket, string>();
  const lobbySubscribers = new Map<WebSocket, PvpLanguage | 'all'>();

  let clientSeq = 1;

  function broadcastLobby(targetLanguage?: PvpLanguage) {
    const getOpenRooms = (langFilter: PvpLanguage | 'all') =>
      Array.from(rooms.values())
        .filter((r) => r.status === 'waiting' && r.host.connected && (langFilter === 'all' || r.language === langFilter))
        .sort((a, b) => b.createdAt - a.createdAt)
        .map((r) => ({
          code: r.code,
          language: r.language,
          meaningLang: r.meaningLang,
          wordCount: r.words.length,
          createdAt: r.createdAt,
          host: {
            name: r.host.name,
            heroClass: r.host.heroClass,
            heroLevel: r.host.heroLevel,
            learnedCount: r.host.learnedCount,
          },
        }));

    for (const [ws, langFilter] of lobbySubscribers.entries()) {
      if (ws.readyState !== WebSocket.OPEN) {
        lobbySubscribers.delete(ws);
        continue;
      }
      if (!targetLanguage || langFilter === 'all' || langFilter === targetLanguage) {
        sendJson(ws, {
          type: 'pvp:lobby_list',
          rooms: getOpenRooms(langFilter),
        });
      }
    }
  }

  function broadcastRoomState(room: InternalRoom, extraEvent?: Record<string, unknown>) {
    const statePayload = {
      type: 'pvp:room_state',
      room: serializeRoom(room),
      wordCount: room.words.length,
      ...(extraEvent ? { event: extraEvent } : {}),
    };
    sendJson(room.hostWs, { ...statePayload, yourSlot: 'host' });
    sendJson(room.guestWs, { ...statePayload, yourSlot: 'guest' });
  }

  function clearRoomTimers(room: InternalRoom) {
    if (room.countdownTimer) {
      clearInterval(room.countdownTimer);
      room.countdownTimer = undefined;
    }
    if (room.matchTimer) {
      clearTimeout(room.matchTimer);
      room.matchTimer = undefined;
    }
  }

  function computeWinner(room: InternalRoom): PvpSlot | 'draw' {
    if (!room.guest) return 'host';
    if (room.host.score > room.guest.score) return 'host';
    if (room.guest.score > room.host.score) return 'guest';
    // Tie-breaker 1: fewer mistakes
    if (room.host.mistakes < room.guest.mistakes) return 'host';
    if (room.guest.mistakes < room.host.mistakes) return 'guest';
    // Tie-breaker 2: reached tied score earlier
    if (room.host.lastClaimAt > 0 && room.guest.lastClaimAt > 0 && room.host.lastClaimAt !== room.guest.lastClaimAt) {
      return room.host.lastClaimAt < room.guest.lastClaimAt ? 'host' : 'guest';
    }
    return 'draw';
  }

  function finishRoom(room: InternalRoom, endReason: 'all_claimed' | 'time_up' | 'opponent_left', forcedWinner?: PvpSlot) {
    if (room.status === 'finished') return;
    clearRoomTimers(room);
    room.status = 'finished';
    room.endReason = endReason;
    room.winner = forcedWinner ?? computeWinner(room);
    broadcastRoomState(room, { kind: 'match_finished', winner: room.winner, endReason });
  }

  function startCountdownAndMatch(room: InternalRoom) {
    clearRoomTimers(room);
    room.status = 'countdown';
    room.countdownSec = COUNTDOWN_SEC;
    room.startedAt = null;
    room.endsAt = null;
    room.claimedBy = {};
    room.claimLog = [];
    room.winner = null;
    room.endReason = null;
    room.leftOrder = shuffleArray(room.words.map((w) => w.id));
    room.rightOrder = shuffleArray(room.words.map((w) => w.id));

    room.host.score = 0;
    room.host.streak = 0;
    room.host.bestStreak = 0;
    room.host.mistakes = 0;
    room.host.lastClaimAt = 0;

    if (room.guest) {
      room.guest.score = 0;
      room.guest.streak = 0;
      room.guest.bestStreak = 0;
      room.guest.mistakes = 0;
      room.guest.lastClaimAt = 0;
    }

    broadcastRoomState(room, { kind: 'countdown', sec: room.countdownSec });
    broadcastLobby(room.language);

    room.countdownTimer = setInterval(() => {
      if (room.status !== 'countdown') {
        clearRoomTimers(room);
        return;
      }
      room.countdownSec -= 1;
      if (room.countdownSec <= 0) {
        clearRoomTimers(room);
        const now = Date.now();
        room.status = 'playing';
        room.countdownSec = 0;
        room.startedAt = now;
        room.endsAt = now + room.durationSec * 1000;
        broadcastRoomState(room, { kind: 'match_started' });

        room.matchTimer = setTimeout(() => {
          if (room.status === 'playing') {
            finishRoom(room, 'time_up');
          }
        }, room.durationSec * 1000);
      } else {
        broadcastRoomState(room, { kind: 'countdown', sec: room.countdownSec });
      }
    }, 1000);
  }

  function detachSocketFromRoom(ws: WebSocket, notifyOpponent = true) {
    const code = socketToRoomCode.get(ws);
    if (!code) return;
    socketToRoomCode.delete(ws);

    const room = rooms.get(code);
    if (!room) return;

    const isHost = room.hostWs === ws;
    const isGuest = room.guestWs === ws;

    if (isHost) {
      room.hostWs = null;
      room.host.connected = false;
    } else if (isGuest) {
      room.guestWs = null;
      if (room.guest) room.guest.connected = false;
    }

    if (room.status === 'waiting') {
      if (isHost) {
        clearRoomTimers(room);
        rooms.delete(code);
        broadcastLobby(room.language);
      }
      return;
    }

    if ((room.status === 'countdown' || room.status === 'playing') && notifyOpponent) {
      const winnerSlot: PvpSlot = isHost ? 'guest' : 'host';
      finishRoom(room, 'opponent_left', winnerSlot);
    } else if (room.status === 'finished') {
      broadcastRoomState(room);
    }

    if (!room.hostWs && !room.guestWs) {
      clearRoomTimers(room);
      rooms.delete(code);
      broadcastLobby(room.language);
    }
  }

  // Periodic stale room cleanup (every 5 min)
  const sweepInterval = setInterval(() => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    let removed = false;
    for (const [code, room] of rooms.entries()) {
      if (room.createdAt < cutoff && (!room.hostWs || !room.guestWs)) {
        clearRoomTimers(room);
        rooms.delete(code);
        removed = true;
      }
    }
    if (removed) broadcastLobby();
  }, 5 * 60 * 1000);

  wss.on('close', () => {
    clearInterval(sweepInterval);
  });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = `p_${Date.now().toString(36)}_${clientSeq++}`;
    socketToClientId.set(ws, clientId);
    sendJson(ws, { type: 'pvp:connected', clientId });

    ws.on('message', (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(rawData));
      } catch {
        sendJson(ws, { type: 'pvp:error', message: 'Neispravan format poruke.' });
        return;
      }

      const type = String(msg.type || '');

      if (type === 'pvp:ping') {
        sendJson(ws, { type: 'pvp:pong', ts: Date.now() });
        return;
      }

      if (type === 'pvp:lobby_subscribe') {
        const lang = msg.language === 'chinese' || msg.language === 'hebrew' ? msg.language : 'all';
        lobbySubscribers.set(ws, lang);
        broadcastLobby(lang === 'all' ? undefined : lang);
        return;
      }

      if (type === 'pvp:create') {
        detachSocketFromRoom(ws, true);
        const language: PvpLanguage = msg.language === 'hebrew' ? 'hebrew' : 'chinese';
        const meaningLang: 'sr' | 'en' = msg.meaningLang === 'en' ? 'en' : 'sr';
        const words = sanitizeWords(msg.words);

        if (words.length < 4) {
          sendJson(ws, {
            type: 'pvp:error',
            message: 'Potrebno je najmanje 4 reči za PvP duel.',
          });
          return;
        }

        const code = generateRoomCode(language, rooms);
        const hostPlayer: PvpPlayerState = {
          slot: 'host',
          clientId,
          name: sanitizeName(msg.playerName),
          heroClass: sanitizeHeroClass(msg.heroClass),
          heroLevel: Math.max(1, Math.min(999, Number(msg.heroLevel) || 1)),
          learnedCount: Math.max(0, Number(msg.learnedCount) || 0),
          score: 0,
          streak: 0,
          bestStreak: 0,
          mistakes: 0,
          lastClaimAt: 0,
          connected: true,
        };

        const room: InternalRoom = {
          code,
          language,
          meaningLang,
          status: 'waiting',
          countdownSec: COUNTDOWN_SEC,
          durationSec: ROOM_DURATION_SEC,
          createdAt: Date.now(),
          startedAt: null,
          endsAt: null,
          words,
          leftOrder: shuffleArray(words.map((w) => w.id)),
          rightOrder: shuffleArray(words.map((w) => w.id)),
          claimedBy: {},
          claimLog: [],
          host: hostPlayer,
          guest: null,
          winner: null,
          endReason: null,
          hostWs: ws,
          guestWs: null,
        };

        rooms.set(code, room);
        socketToRoomCode.set(ws, code);
        broadcastRoomState(room, { kind: 'room_created' });
        broadcastLobby(language);
        return;
      }

      if (type === 'pvp:join') {
        const code = String(msg.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendJson(ws, {
            type: 'pvp:error',
            message: `Soba "${code}" ne postoji ili je već zatvorena.`,
          });
          return;
        }
        if (room.hostWs === ws) {
          sendJson(ws, {
            type: 'pvp:error',
            message: 'Već si domaćin ove sobe. Podeli kod protivniku ili otvori drugi prozor.',
          });
          return;
        }
        if (room.status !== 'waiting' || room.guest !== null) {
          sendJson(ws, {
            type: 'pvp:error',
            message: 'Ova soba je već puna ili je duel već počeo.',
          });
          return;
        }

        detachSocketFromRoom(ws, true);

        const guestPlayer: PvpPlayerState = {
          slot: 'guest',
          clientId,
          name: sanitizeName(msg.playerName),
          heroClass: sanitizeHeroClass(msg.heroClass),
          heroLevel: Math.max(1, Math.min(999, Number(msg.heroLevel) || 1)),
          learnedCount: Math.max(0, Number(msg.learnedCount) || 0),
          score: 0,
          streak: 0,
          bestStreak: 0,
          mistakes: 0,
          lastClaimAt: 0,
          connected: true,
        };

        room.guest = guestPlayer;
        room.guestWs = ws;
        socketToRoomCode.set(ws, code);

        startCountdownAndMatch(room);
        return;
      }

      if (type === 'pvp:claim_pair') {
        const code = socketToRoomCode.get(ws);
        if (!code) return;
        const room = rooms.get(code);
        if (!room || room.status !== 'playing') return;

        const slot: PvpSlot | null = room.hostWs === ws ? 'host' : room.guestWs === ws ? 'guest' : null;
        if (!slot) return;
        const player = slot === 'host' ? room.host : room.guest;
        if (!player) return;

        const leftId = String(msg.leftId || '');
        const rightId = String(msg.rightId || '');

        const leftWord = room.words.find((w) => w.id === leftId);
        const rightWord = room.words.find((w) => w.id === rightId);
        if (!leftWord || !rightWord) return;

        // Already claimed check (server-authoritative race protection)
        if (room.claimedBy[leftId] || room.claimedBy[rightId]) {
          sendJson(ws, {
            type: 'pvp:claim_rejected',
            reason: 'already_claimed',
            leftId,
            rightId,
          });
          return;
        }

        const leftMeaning = normalizeMeaning(room.meaningLang === 'sr' ? leftWord.serbian : leftWord.english);
        const rightMeaning = normalizeMeaning(room.meaningLang === 'sr' ? rightWord.serbian : rightWord.english);
        const isMatch = leftId === rightId || (leftMeaning.length > 0 && leftMeaning === rightMeaning);

        if (!isMatch) {
          player.mistakes += 1;
          player.streak = 0;
          sendJson(ws, {
            type: 'pvp:claim_rejected',
            reason: 'wrong_pair',
            leftId,
            rightId,
          });
          broadcastRoomState(room, { kind: 'wrong_pair', slot });
          return;
        }

        // Valid & unclaimed — award atomically!
        const claimedWordId = leftId;
        const now = Date.now();
        room.claimedBy[claimedWordId] = slot;
        room.claimLog.push({ wordId: claimedWordId, slot, timestamp: now });
        player.score += 1;
        player.streak += 1;
        player.bestStreak = Math.max(player.bestStreak, player.streak);
        player.lastClaimAt = now;

        const totalClaimed = Object.keys(room.claimedBy).length;
        if (totalClaimed >= room.words.length) {
          finishRoom(room, 'all_claimed');
        } else {
          broadcastRoomState(room, {
            kind: 'word_claimed',
            wordId: claimedWordId,
            slot,
            score: player.score,
          });
        }
        return;
      }

      if (type === 'pvp:rematch') {
        const code = socketToRoomCode.get(ws);
        if (!code) return;
        const room = rooms.get(code);
        if (!room || room.status !== 'finished') return;
        if (!room.hostWs || !room.guestWs || !room.guest) {
          sendJson(ws, {
            type: 'pvp:error',
            message: 'Protivnik je napustio sobu. Kreiraj novu sobu za sledeći duel.',
          });
          return;
        }

        const sameWords = msg.sameWords !== false;
        if (!sameWords) {
          const fresh = sanitizeWords(msg.words);
          if (fresh.length >= 4) {
            room.words = fresh;
          }
        }
        startCountdownAndMatch(room);
        return;
      }

      if (type === 'pvp:leave') {
        detachSocketFromRoom(ws, true);
        sendJson(ws, { type: 'pvp:left' });
        return;
      }
    });

    ws.on('close', () => {
      lobbySubscribers.delete(ws);
      socketToClientId.delete(ws);
      detachSocketFromRoom(ws, true);
    });
  });

  console.log('[WiseFit PvP] Authoritative WebSocket Arena ready at /ws/pvp');
  return wss;
}

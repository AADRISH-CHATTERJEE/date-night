import express from 'express';
import http from 'http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Server, Socket } from 'socket.io';
import cors from 'cors';
import {
  GameId,
  GuessPinState,
  JinxState,
  MeOrYouState,
  Player,
  PoisonCakeState,
  RoomState,
  ScribbleState,
  ScribbleStroke,
  ThisOrThatState,
  TriviaState,
} from '../src/types/game.js';
import { pickRandomWords } from '../src/data/scribbleWords.js';
import { THIS_OR_THAT_QUESTIONS } from '../src/data/thisOrThatQuestions.js';
import { TRIVIA_QUESTIONS } from '../src/data/triviaQuestions.js';
import { ME_OR_YOU_QUESTIONS } from '../src/data/meOrYouQuestions.js';
import {
  JINX_RACKS,
  canFormFromLetters,
  pickRackByLength,
  pickRandomRack,
  scoreJinxWord,
} from '../src/data/jinxRacks.js';

const PORT = Number(process.env.PORT) || 4010;
const HOST = '0.0.0.0';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, rooms: rooms.size });
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const AVATAR_COLORS = ['#FF9F87', '#A594F9', '#7BD3A8', '#F9C76B', '#F497B6', '#7CC6FE'];
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateRoomCode(): string {
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function makeMask(word: string, revealIndex?: number): string {
  return word
    .split('')
    .map((ch, idx) => {
      if (ch === ' ') return '  ';
      if (revealIndex !== undefined && idx === revealIndex) return ch.toUpperCase();
      return '_';
    })
    .join(' ');
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[a.length][b.length];
}

interface InternalRoom {
  code: string;
  players: Player[];
  activeGame: GameId | null;
  poison: PoisonCakeState;
  scribble: ScribbleState & { timer?: NodeJS.Timeout; revealedCharIdx?: number };
  jinx: JinxState & { timer?: NodeJS.Timeout; fullBaseWord: string; validSet: Set<string> };
  tot: ThisOrThatState;
  pin: Omit<GuessPinState, 'mySecretPin' | 'revealedSecrets'> & { secrets: Record<string, string> };
  trivia: TriviaState;
  meOrYou: MeOrYouState;
}

const rooms = new Map<string, InternalRoom>();
const socketToRoom = new Map<string, string>();

function createInitialPoison(players: Player[], prevScores?: Record<string, number>, round = 1): PoisonCakeState {
  const scores: Record<string, number> = { ...(prevScores || {}) };
  players.forEach((p) => {
    if (scores[p.id] === undefined) scores[p.id] = 0;
  });
  return {
    phase: 'picking',
    totalSlices: 16,
    pickedPoison: {},
    poisonPickedPlayerIds: [],
    eatenSlices: {},
    turnPlayerId: players[0]?.id ?? null,
    loserId: null,
    winnerId: null,
    poisonedSliceHit: null,
    scores,
    round,
  };
}

function createInitialScribble(
  players: Player[],
  drawerId?: string,
  prevScores?: Record<string, number>,
  round = 1
): ScribbleState {
  const scores: Record<string, number> = { ...(prevScores || {}) };
  players.forEach((p) => {
    if (scores[p.id] === undefined) scores[p.id] = 0;
  });
  const chosenDrawer = drawerId || players[0]?.id || '';
  return {
    phase: 'choosing',
    drawerId: chosenDrawer,
    wordChoices: pickRandomWords(3),
    wordLength: 0,
    wordHint: '',
    secretWord: null,
    strokes: [],
    messages: [],
    timeLeft: 75,
    scores,
    round,
    lastWinnerId: null,
  };
}

function createInitialJinx(
  players: Player[],
  prevScores?: Record<string, number>,
  round = 1,
  excludeRackId?: string,
  duration = 150
): InternalRoom['jinx'] {
  const rack = pickRandomRack(excludeRackId);
  const scores: Record<string, number> = { ...(prevScores || {}) };
  const wordsByPlayer: Record<string, string[]> = {};
  const wordCounts: Record<string, number> = {};
  players.forEach((p) => {
    if (scores[p.id] === undefined) scores[p.id] = 0;
    wordsByPlayer[p.id] = [];
    wordCounts[p.id] = 0;
  });
  const validSet = new Set(rack.validWords.map((w) => w.toLowerCase()));
  return {
    phase: 'waiting',
    round,
    rackId: rack.id,
    letters: [...rack.jumbled],
    theme: rack.theme,
    baseWord: null,
    fullBaseWord: rack.baseWord,
    validSet,
    timeLeft: duration,
    duration,
    isCustom: false,
    wordsByPlayer,
    wordCounts,
    sharedWords: [],
    scores,
    totalPossible: validSet.size,
  };
}

function buildQuestionOrder(category: string, shuffle = false): number[] {
  const indices = THIS_OR_THAT_QUESTIONS.map((q, idx) => ({ q, idx }))
    .filter(({ q }) => category === 'All' || q.category === category)
    .map(({ idx }) => idx);
  if (shuffle) {
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  }
  return indices;
}

function createInitialTot(): ThisOrThatState {
  return {
    category: 'All',
    questionIndex: 0,
    order: buildQuestionOrder('All', false),
    answers: {},
    answeredPlayerIds: [],
    revealed: false,
    matches: 0,
    totalAnswered: 0,
  };
}

function buildTriviaOrder(category: string, shuffle = false): number[] {
  const indices = TRIVIA_QUESTIONS.map((q, idx) => ({ q, idx }))
    .filter(({ q }) => category === 'All' || q.category === category)
    .map(({ idx }) => idx);
  if (shuffle) {
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  }
  return indices;
}

function createInitialTrivia(
  players: Player[] = [],
  prevScores?: Record<string, number>
): TriviaState {
  const scores: Record<string, number> = { ...(prevScores || {}) };
  players.forEach((p) => {
    if (scores[p.id] === undefined) scores[p.id] = 0;
  });
  return {
    category: 'All',
    questionIndex: 0,
    order: buildTriviaOrder('All', true),
    answers: {},
    answeredPlayerIds: [],
    revealed: false,
    scores,
    matches: 0,
    totalAnswered: 0,
  };
}

function buildMeOrYouOrder(category: string, shuffle = false): number[] {
  const indices = ME_OR_YOU_QUESTIONS.map((q, idx) => ({ q, idx }))
    .filter(({ q }) => category === 'All' || q.category === category)
    .map(({ idx }) => idx);
  if (shuffle) {
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
  }
  return indices;
}

function createInitialMeOrYou(): MeOrYouState {
  return {
    category: 'All',
    questionIndex: 0,
    order: buildMeOrYouOrder('All', true),
    answers: {},
    answeredPlayerIds: [],
    revealed: false,
    agreedOnPlayerId: null,
    matches: 0,
    totalAnswered: 0,
  };
}

function createInitialPin(
  players: Player[],
  pinLength: 4 | 6 = 4,
  prevScores?: Record<string, number>,
  round = 1
): InternalRoom['pin'] {
  const pairCount = pinLength / 2;
  const scores: Record<string, number> = { ...(prevScores || {}) };
  const crackedPairs: Record<string, (string | null)[]> = {};
  const guessHistory: Record<string, { pairIndex: number; guess: string; result: 'correct' | 'higher' | 'lower' }[]> = {};
  players.forEach((p) => {
    if (scores[p.id] === undefined) scores[p.id] = 0;
    crackedPairs[p.id] = Array(pairCount).fill(null);
    guessHistory[p.id] = [];
  });
  return {
    phase: 'setup',
    pinLength,
    readyPlayerIds: [],
    secrets: {},
    turnPlayerId: players[0]?.id ?? null,
    crackedPairs,
    guessHistory,
    winnerId: null,
    scores,
    round,
  };
}

function toPublicRoom(room: InternalRoom): RoomState {
  return {
    code: room.code,
    players: room.players,
    activeGame: room.activeGame,
  };
}

function emitRoomState(room: InternalRoom) {
  io.to(room.code).emit('room:state', toPublicRoom(room));
}

function emitPoisonState(room: InternalRoom) {
  for (const player of room.players) {
    const sanitized: PoisonCakeState = {
      ...room.poison,
      pickedPoison:
        room.poison.phase === 'finished'
          ? room.poison.pickedPoison
          : player.id in room.poison.pickedPoison
          ? { [player.id]: room.poison.pickedPoison[player.id] }
          : {},
    };
    io.to(player.id).emit('poison:state', sanitized);
  }
}

function emitScribbleState(room: InternalRoom) {
  const { timer: _t, revealedCharIdx: _r, ...base } = room.scribble;
  for (const player of room.players) {
    const isDrawer = player.id === room.scribble.drawerId;
    const sanitized: ScribbleState = {
      ...base,
      wordChoices: isDrawer && base.phase === 'choosing' ? base.wordChoices : [],
      secretWord: isDrawer || base.phase === 'round-end' ? base.secretWord : null,
    };
    io.to(player.id).emit('scribble:state', sanitized);
  }
}

function clearJinxTimer(room: InternalRoom) {
  if (room.jinx.timer) {
    clearInterval(room.jinx.timer);
    room.jinx.timer = undefined;
  }
}

function finishJinxRound(room: InternalRoom) {
  clearJinxTimer(room);
  room.jinx.phase = 'round-end';
  room.jinx.baseWord = room.jinx.fullBaseWord;
  if (room.players.length >= 2) {
    const [p1, p2] = room.players;
    const set1 = new Set(room.jinx.wordsByPlayer[p1.id] || []);
    const list2 = room.jinx.wordsByPlayer[p2.id] || [];
    room.jinx.sharedWords = list2.filter((w) => set1.has(w));
  }
  emitJinxState(room);
}

function startJinxTimer(room: InternalRoom) {
  clearJinxTimer(room);
  room.jinx.timer = setInterval(() => {
    if (!rooms.has(room.code) || room.jinx.phase !== 'playing') {
      clearJinxTimer(room);
      return;
    }
    room.jinx.timeLeft -= 1;
    if (room.jinx.timeLeft <= 0) {
      finishJinxRound(room);
      return;
    }
    emitJinxState(room);
  }, 1000);
}

function emitJinxState(room: InternalRoom) {
  const { timer: _t, fullBaseWord: _fb, validSet: _vs, ...base } = room.jinx;
  for (const player of room.players) {
    const sanitized: JinxState = {
      ...base,
      wordsByPlayer:
        base.phase === 'round-end'
          ? base.wordsByPlayer
          : { [player.id]: base.wordsByPlayer[player.id] || [] },
    };
    io.to(player.id).emit('jinx:state', sanitized);
  }
}

function emitTotState(room: InternalRoom) {
  for (const player of room.players) {
    const sanitized: ThisOrThatState = {
      ...room.tot,
      answers: room.tot.revealed
        ? room.tot.answers
        : player.id in room.tot.answers
        ? { [player.id]: room.tot.answers[player.id] }
        : {},
    };
    io.to(player.id).emit('tot:state', sanitized);
  }
}

function emitPinState(room: InternalRoom) {
  const { secrets, ...base } = room.pin;
  for (const player of room.players) {
    const sanitized: GuessPinState = {
      ...base,
      mySecretPin: secrets[player.id] ?? null,
      revealedSecrets: base.phase === 'finished' ? secrets : {},
    };
    io.to(player.id).emit('pin:state', sanitized);
  }
}

function emitTriviaState(room: InternalRoom) {
  for (const player of room.players) {
    const sanitized: TriviaState = {
      ...room.trivia,
      answers: room.trivia.revealed
        ? room.trivia.answers
        : player.id in room.trivia.answers
        ? { [player.id]: room.trivia.answers[player.id] }
        : {},
    };
    io.to(player.id).emit('trivia:state', sanitized);
  }
}

function emitMeOrYouState(room: InternalRoom) {
  for (const player of room.players) {
    const sanitized: MeOrYouState = {
      ...room.meOrYou,
      answers: room.meOrYou.revealed
        ? room.meOrYou.answers
        : player.id in room.meOrYou.answers
        ? { [player.id]: room.meOrYou.answers[player.id] }
        : {},
    };
    io.to(player.id).emit('meyou:state', sanitized);
  }
}

function clearScribbleTimer(room: InternalRoom) {
  if (room.scribble.timer) {
    clearInterval(room.scribble.timer);
    room.scribble.timer = undefined;
  }
}

function startScribbleTimer(room: InternalRoom) {
  clearScribbleTimer(room);
  room.scribble.timer = setInterval(() => {
    if (!rooms.has(room.code) || room.scribble.phase !== 'drawing') {
      clearScribbleTimer(room);
      return;
    }
    room.scribble.timeLeft -= 1;

    // Reveal 1 letter hint at 35 seconds left
    if (
      room.scribble.timeLeft === 35 &&
      room.scribble.secretWord &&
      room.scribble.revealedCharIdx === undefined
    ) {
      const letters = room.scribble.secretWord
        .split('')
        .map((c, i) => ({ c, i }))
        .filter((x) => x.c !== ' ');
      if (letters.length > 2) {
        const pick = letters[Math.floor(Math.random() * letters.length)].i;
        room.scribble.revealedCharIdx = pick;
        room.scribble.wordHint = makeMask(room.scribble.secretWord, pick);
      }
    }

    if (room.scribble.timeLeft <= 0) {
      clearScribbleTimer(room);
      room.scribble.phase = 'round-end';
      room.scribble.messages.push({
        id: `${Date.now()}-sys`,
        playerId: 'system',
        playerName: 'Date Night',
        text: `Time's up! The word was "${room.scribble.secretWord}".`,
        isSystem: true,
        timestamp: Date.now(),
      });
    }
    emitScribbleState(room);
  }, 1000);
}

io.on('connection', (socket: Socket) => {
  socket.on(
    'room:create',
    (
      { name }: { name: string },
      callback?: (res: { ok: boolean; code?: string; playerId?: string; error?: string }) => void
    ) => {
      const cleanName = (name || '').trim().slice(0, 20) || 'Host';
      const code = generateRoomCode();
      const host: Player = {
        id: socket.id,
        name: cleanName,
        isHost: true,
        avatarColor: AVATAR_COLORS[0],
      };

      const room: InternalRoom = {
        code,
        players: [host],
        activeGame: null,
        poison: createInitialPoison([host]),
        scribble: createInitialScribble([host]),
        jinx: createInitialJinx([host]),
        tot: createInitialTot(),
        pin: createInitialPin([host]),
        trivia: createInitialTrivia([host]),
        meOrYou: createInitialMeOrYou(),
      };

      rooms.set(code, room);
      socketToRoom.set(socket.id, code);
      socket.join(code);

      emitRoomState(room);
      callback?.({ ok: true, code, playerId: socket.id });
    }
  );

  socket.on(
    'room:join',
    (
      { code, name }: { code: string; name: string },
      callback?: (res: { ok: boolean; code?: string; playerId?: string; error?: string }) => void
    ) => {
      const normalizedCode = (code || '').trim().toUpperCase();
      const room = rooms.get(normalizedCode);
      if (!room) {
        callback?.({ ok: false, error: 'Room not found. Double-check the 6-character code!' });
        return;
      }
      if (room.players.length >= 2) {
        callback?.({ ok: false, error: 'This room already has two players paired.' });
        return;
      }

      const cleanName = (name || '').trim().slice(0, 20) || 'Guest';
      const guest: Player = {
        id: socket.id,
        name: cleanName,
        isHost: false,
        avatarColor: AVATAR_COLORS[1],
      };

      room.players.push(guest);
      socketToRoom.set(socket.id, normalizedCode);
      socket.join(normalizedCode);

      // Ensure guest has score & word entries across all games
      room.poison.scores[guest.id] = room.poison.scores[guest.id] ?? 0;
      room.scribble.scores[guest.id] = room.scribble.scores[guest.id] ?? 0;
      room.jinx.scores[guest.id] = room.jinx.scores[guest.id] ?? 0;
      room.jinx.wordsByPlayer[guest.id] = room.jinx.wordsByPlayer[guest.id] ?? [];
      room.jinx.wordCounts[guest.id] = room.jinx.wordCounts[guest.id] ?? 0;
      room.pin.scores[guest.id] = room.pin.scores[guest.id] ?? 0;
      room.pin.crackedPairs[guest.id] =
        room.pin.crackedPairs[guest.id] ?? Array(room.pin.pinLength / 2).fill(null);
      room.pin.guessHistory[guest.id] = room.pin.guessHistory[guest.id] ?? [];
      room.trivia.scores[guest.id] = room.trivia.scores[guest.id] ?? 0;

      emitRoomState(room);
      if (room.activeGame === 'poison-cake') emitPoisonState(room);
      if (room.activeGame === 'scribble') emitScribbleState(room);
      if (room.activeGame === 'jinx') emitJinxState(room);
      if (room.activeGame === 'this-or-that') emitTotState(room);
      if (room.activeGame === 'guess-the-pin') emitPinState(room);
      if (room.activeGame === 'trivia') emitTriviaState(room);
      if (room.activeGame === 'me-or-you') emitMeOrYouState(room);

      callback?.({ ok: true, code: normalizedCode, playerId: socket.id });
    }
  );

  socket.on('room:select-game', ({ gameId }: { gameId: GameId | null }) => {
    const code = socketToRoom.get(socket.id);
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;

    clearScribbleTimer(room);
    clearJinxTimer(room);
    room.activeGame = gameId;
    emitRoomState(room);

    if (gameId === 'poison-cake') {
      room.poison = createInitialPoison(room.players, room.poison.scores, 1);
      emitPoisonState(room);
    } else if (gameId === 'scribble') {
      room.scribble = createInitialScribble(room.players, room.players[0]?.id, room.scribble.scores, 1);
      emitScribbleState(room);
    } else if (gameId === 'jinx') {
      room.jinx = createInitialJinx(room.players, room.jinx.scores, 1);
      emitJinxState(room);
    } else if (gameId === 'this-or-that') {
      emitTotState(room);
    } else if (gameId === 'guess-the-pin') {
      room.pin = createInitialPin(room.players, room.pin.pinLength, room.pin.scores, 1);
      emitPinState(room);
    } else if (gameId === 'trivia') {
      room.trivia = createInitialTrivia(room.players, room.trivia.scores);
      emitTriviaState(room);
    } else if (gameId === 'me-or-you') {
      room.meOrYou = createInitialMeOrYou();
      emitMeOrYouState(room);
    }
  });

  socket.on('room:leave', () => {
    handleDisconnect(socket);
  });

  // ==================== POISON CAKE ====================
  socket.on('poison:pick', ({ sliceIndex }: { sliceIndex: number }) => {
    const room = getRoom(socket.id);
    if (!room || room.poison.phase !== 'picking') return;
    if (sliceIndex < 0 || sliceIndex >= room.poison.totalSlices) return;

    room.poison.pickedPoison[socket.id] = sliceIndex;
    room.poison.poisonPickedPlayerIds = Object.keys(room.poison.pickedPoison);

    if (room.players.length >= 2 && room.poison.poisonPickedPlayerIds.length >= 2) {
      room.poison.phase = 'playing';
      room.poison.turnPlayerId =
        room.poison.round % 2 === 1 ? room.players[0].id : room.players[1].id;
    }
    emitPoisonState(room);
  });

  socket.on('poison:eat', ({ sliceIndex }: { sliceIndex: number }) => {
    const room = getRoom(socket.id);
    if (!room || room.poison.phase !== 'playing') return;
    if (room.poison.turnPlayerId !== socket.id) return;
    if (sliceIndex in room.poison.eatenSlices) return;

    room.poison.eatenSlices[sliceIndex] = socket.id;

    const poisonedIndices = Object.values(room.poison.pickedPoison);
    if (poisonedIndices.includes(sliceIndex)) {
      room.poison.phase = 'finished';
      room.poison.loserId = socket.id;
      const other = room.players.find((p) => p.id !== socket.id);
      room.poison.winnerId = other?.id ?? null;
      room.poison.poisonedSliceHit = sliceIndex;
      if (other) {
        room.poison.scores[other.id] = (room.poison.scores[other.id] || 0) + 1;
      }
    } else {
      const other = room.players.find((p) => p.id !== socket.id);
      room.poison.turnPlayerId = other?.id ?? socket.id;
    }
    emitPoisonState(room);
  });

  socket.on('poison:rematch', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.poison = createInitialPoison(room.players, room.poison.scores, room.poison.round + 1);
    emitPoisonState(room);
  });

  // ==================== SCRIBBLE ====================
  socket.on('scribble:choose-word', ({ word }: { word: string }) => {
    const room = getRoom(socket.id);
    if (!room || room.scribble.phase !== 'choosing') return;
    if (room.scribble.drawerId !== socket.id) return;

    const clean = word.trim();
    room.scribble.secretWord = clean;
    room.scribble.wordLength = clean.replace(/\s/g, '').length;
    room.scribble.wordHint = makeMask(clean);
    room.scribble.phase = 'drawing';
    room.scribble.strokes = [];
    room.scribble.timeLeft = 75;
    room.scribble.revealedCharIdx = undefined;
    room.scribble.lastWinnerId = null;
    room.scribble.messages.push({
      id: `${Date.now()}-start`,
      playerId: 'system',
      playerName: 'Date Night',
      text: `Round ${room.scribble.round} started! Start guessing!`,
      isSystem: true,
      timestamp: Date.now(),
    });

    emitScribbleState(room);
    startScribbleTimer(room);
  });

  socket.on('scribble:stroke', ({ stroke }: { stroke: ScribbleStroke }) => {
    const room = getRoom(socket.id);
    if (!room || room.scribble.phase !== 'drawing') return;
    if (room.scribble.drawerId !== socket.id) return;

    room.scribble.strokes.push(stroke);
    io.to(room.code).emit('scribble:stroke-added', { stroke });
  });

  socket.on('scribble:undo', () => {
    const room = getRoom(socket.id);
    if (!room || room.scribble.phase !== 'drawing') return;
    if (room.scribble.drawerId !== socket.id) return;

    room.scribble.strokes.pop();
    emitScribbleState(room);
  });

  socket.on('scribble:clear', () => {
    const room = getRoom(socket.id);
    if (!room || room.scribble.phase !== 'drawing') return;
    if (room.scribble.drawerId !== socket.id) return;

    room.scribble.strokes = [];
    emitScribbleState(room);
  });

  socket.on('scribble:guess', ({ text }: { text: string }) => {
    const room = getRoom(socket.id);
    if (!room || room.scribble.phase !== 'drawing') return;
    const player = room.players.find((p) => p.id === socket.id);
    if (!player) return;
    const clean = text.trim().slice(0, 60);
    if (!clean) return;

    const secret = (room.scribble.secretWord || '').toLowerCase().trim();
    const isGuesser = socket.id !== room.scribble.drawerId;

    if (isGuesser && secret && clean.toLowerCase() === secret) {
      clearScribbleTimer(room);
      const bonus = Math.max(10, Math.round(room.scribble.timeLeft / 2));
      room.scribble.scores[socket.id] = (room.scribble.scores[socket.id] || 0) + bonus;
      room.scribble.scores[room.scribble.drawerId] =
        (room.scribble.scores[room.scribble.drawerId] || 0) + 15;
      room.scribble.phase = 'round-end';
      room.scribble.lastWinnerId = socket.id;
      room.scribble.messages.push({
        id: `${Date.now()}-win`,
        playerId: socket.id,
        playerName: player.name,
        text: `Guessed it! "${room.scribble.secretWord}" (+${bonus} pts)`,
        isCorrect: true,
        timestamp: Date.now(),
      });
      emitScribbleState(room);
      return;
    }

    const isClose = isGuesser && secret && levenshtein(clean.toLowerCase(), secret) <= 2;
    room.scribble.messages.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      playerId: socket.id,
      playerName: player.name,
      text: isClose ? `${clean} (so close!)` : clean,
      timestamp: Date.now(),
    });
    emitScribbleState(room);
  });

  socket.on('scribble:next-round', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    clearScribbleTimer(room);
    const other = room.players.find((p) => p.id !== room.scribble.drawerId);
    const nextDrawer = other?.id || room.players[0]?.id || '';
    const keepMessages = room.scribble.messages.slice(-8);
    room.scribble = createInitialScribble(
      room.players,
      nextDrawer,
      room.scribble.scores,
      room.scribble.round + 1
    );
    room.scribble.messages = keepMessages;
    emitScribbleState(room);
  });

  // ==================== JINX (JUMBLED WORD BUILDER) ====================
  socket.on(
    'jinx:start',
    (payload?: { duration?: number; letterLength?: number }) => {
      const room = getRoom(socket.id);
      if (!room || room.jinx.phase !== 'waiting') return;

      const requestedDuration = Number(payload?.duration);
      const safeDuration =
        Number.isFinite(requestedDuration) && requestedDuration >= 30 && requestedDuration <= 600
          ? Math.round(requestedDuration)
          : room.jinx.duration || 150;

      const requestedLen = Number(payload?.letterLength);
      if (Number.isFinite(requestedLen) && requestedLen >= 5 && requestedLen <= 10) {
        const { rack, isCustom } = pickRackByLength(requestedLen, room.jinx.rackId);
        room.jinx.letters = [...rack.jumbled];
        room.jinx.fullBaseWord = rack.baseWord;
        room.jinx.theme = rack.theme;
        room.jinx.isCustom = isCustom;
        room.jinx.rackId = rack.id;
        room.jinx.validSet = new Set(rack.validWords.map((w) => w.toLowerCase()));
        room.jinx.totalPossible = room.jinx.validSet.size;
      }

      room.jinx.duration = safeDuration;
      room.jinx.timeLeft = safeDuration;
      room.jinx.phase = 'playing';
      emitJinxState(room);
      startJinxTimer(room);
    }
  );

  socket.on(
    'jinx:submit-word',
    (
      { word }: { word: string },
      callback?: (res: { ok: boolean; reason?: string; points?: number }) => void
    ) => {
      const room = getRoom(socket.id);
      if (!room || room.jinx.phase !== 'playing') {
        callback?.({ ok: false, reason: 'Round is not active.' });
        return;
      }
      const clean = (word || '').trim().toLowerCase();
      if (clean.length < 3) {
        callback?.({ ok: false, reason: 'Use at least 3 letters.' });
        return;
      }
      if (!canFormFromLetters(clean, room.jinx.letters)) {
        callback?.({ ok: false, reason: 'Only use the letters on the board!' });
        return;
      }
      if (!room.jinx.isCustom && !room.jinx.validSet.has(clean)) {
        callback?.({ ok: false, reason: `"${clean.toUpperCase()}" isn’t in this rack’s word list.` });
        return;
      }
      const existing = room.jinx.wordsByPlayer[socket.id] || [];
      if (existing.includes(clean)) {
        callback?.({ ok: false, reason: 'You already found that word!' });
        return;
      }

      const pts = scoreJinxWord(clean);
      room.jinx.wordsByPlayer[socket.id] = [clean, ...existing];
      room.jinx.wordCounts[socket.id] = room.jinx.wordsByPlayer[socket.id].length;
      room.jinx.scores[socket.id] = (room.jinx.scores[socket.id] || 0) + pts;

      emitJinxState(room);
      callback?.({ ok: true, points: pts });
    }
  );

  socket.on('jinx:end-early', () => {
    const room = getRoom(socket.id);
    if (!room || room.jinx.phase !== 'playing') return;
    finishJinxRound(room);
  });

  socket.on('jinx:next-round', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    clearJinxTimer(room);
    room.jinx = createInitialJinx(
      room.players,
      room.jinx.scores,
      room.jinx.round + 1,
      room.jinx.rackId,
      room.jinx.duration
    );
    emitJinxState(room);
  });

  // ==================== THIS OR THAT ====================
  socket.on('tot:answer', ({ choice }: { choice: 'A' | 'B' }) => {
    const room = getRoom(socket.id);
    if (!room || room.tot.revealed) return;
    room.tot.answers[socket.id] = choice;
    room.tot.answeredPlayerIds = Object.keys(room.tot.answers);

    if (room.players.length >= 2 && room.tot.answeredPlayerIds.length >= 2) {
      room.tot.revealed = true;
      room.tot.totalAnswered += 1;
      const vals = Object.values(room.tot.answers);
      if (vals[0] === vals[1]) {
        room.tot.matches += 1;
      }
    }
    emitTotState(room);
  });

  socket.on('tot:next', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.tot.questionIndex = (room.tot.questionIndex + 1) % room.tot.order.length;
    room.tot.answers = {};
    room.tot.answeredPlayerIds = [];
    room.tot.revealed = false;
    emitTotState(room);
  });

  socket.on('tot:category', ({ category }: { category: string }) => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.tot.category = category;
    room.tot.order = buildQuestionOrder(category, false);
    room.tot.questionIndex = 0;
    room.tot.answers = {};
    room.tot.answeredPlayerIds = [];
    room.tot.revealed = false;
    emitTotState(room);
  });

  socket.on('tot:shuffle', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.tot.order = buildQuestionOrder(room.tot.category, true);
    room.tot.questionIndex = 0;
    room.tot.answers = {};
    room.tot.answeredPlayerIds = [];
    room.tot.revealed = false;
    emitTotState(room);
  });

  // ==================== GUESS THE PIN ====================
  socket.on('pin:set-length', ({ pinLength }: { pinLength: 4 | 6 }) => {
    const room = getRoom(socket.id);
    if (!room || room.pin.phase !== 'setup') return;
    const nextLen: 4 | 6 = pinLength === 6 ? 6 : 4;
    room.pin = createInitialPin(room.players, nextLen, room.pin.scores, room.pin.round);
    emitPinState(room);
  });

  socket.on('pin:set-secret', ({ pin }: { pin: string }) => {
    const room = getRoom(socket.id);
    if (!room || room.pin.phase !== 'setup') return;
    const clean = (pin || '').replace(/\D/g, '');
    if (clean.length !== room.pin.pinLength) return;

    room.pin.secrets[socket.id] = clean;
    room.pin.readyPlayerIds = Object.keys(room.pin.secrets);

    if (room.players.length >= 2 && room.pin.readyPlayerIds.length >= 2) {
      room.pin.phase = 'playing';
      room.pin.turnPlayerId =
        room.pin.round % 2 === 1 ? room.players[0].id : room.players[1].id;
    }
    emitPinState(room);
  });

  socket.on(
    'pin:guess-pair',
    ({ pairIndex, guess }: { pairIndex: number; guess: string }) => {
      const room = getRoom(socket.id);
      if (!room || room.pin.phase !== 'playing') return;
      if (room.pin.turnPlayerId !== socket.id) return;

      const pairCount = room.pin.pinLength / 2;
      if (pairIndex < 0 || pairIndex >= pairCount) return;

      const cleanGuess = (guess || '').replace(/\D/g, '');
      if (cleanGuess.length !== 2) return;

      const other = room.players.find((p) => p.id !== socket.id);
      if (!other) return;
      const targetSecret = room.pin.secrets[other.id];
      if (!targetSecret) return;

      const cracked = room.pin.crackedPairs[socket.id] || Array(pairCount).fill(null);
      if (cracked[pairIndex] !== null) return; // already cracked this pair

      const targetPair = targetSecret.slice(pairIndex * 2, pairIndex * 2 + 2);
      const guessNum = Number(cleanGuess);
      const targetNum = Number(targetPair);

      const result: 'correct' | 'higher' | 'lower' =
        cleanGuess === targetPair ? 'correct' : guessNum < targetNum ? 'higher' : 'lower';

      room.pin.guessHistory[socket.id] = [
        { pairIndex, guess: cleanGuess, result },
        ...(room.pin.guessHistory[socket.id] || []),
      ].slice(0, 20);

      if (result === 'correct') {
        cracked[pairIndex] = targetPair;
        room.pin.crackedPairs[socket.id] = cracked;

        if (cracked.every((slot) => slot !== null)) {
          room.pin.phase = 'finished';
          room.pin.winnerId = socket.id;
          room.pin.scores[socket.id] = (room.pin.scores[socket.id] || 0) + 1;
          emitPinState(room);
          return;
        }
      }

      room.pin.turnPlayerId = other.id;
      emitPinState(room);
    }
  );

  socket.on('pin:rematch', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.pin = createInitialPin(
      room.players,
      room.pin.pinLength,
      room.pin.scores,
      room.pin.round + 1
    );
    emitPinState(room);
  });

  // ==================== TRIVIA (personal match questions) ====================
  socket.on('trivia:answer', ({ choice }: { choice: 0 | 1 | 2 | 3 }) => {
    const room = getRoom(socket.id);
    if (!room || room.trivia.revealed) return;
    if (![0, 1, 2, 3].includes(choice)) return;

    room.trivia.answers[socket.id] = choice;
    room.trivia.answeredPlayerIds = Object.keys(room.trivia.answers);

    if (room.players.length >= 2 && room.trivia.answeredPlayerIds.length >= 2) {
      room.trivia.revealed = true;
      room.trivia.totalAnswered += 1;
      const [p1, p2] = room.players;
      const a1 = room.trivia.answers[p1.id];
      const a2 = room.trivia.answers[p2.id];
      if (a1 === a2) {
        room.trivia.matches += 1;
        room.trivia.scores[p1.id] = (room.trivia.scores[p1.id] || 0) + 1;
        room.trivia.scores[p2.id] = (room.trivia.scores[p2.id] || 0) + 1;
      }
    }
    emitTriviaState(room);
  });

  socket.on('trivia:next', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.trivia.questionIndex = (room.trivia.questionIndex + 1) % room.trivia.order.length;
    room.trivia.answers = {};
    room.trivia.answeredPlayerIds = [];
    room.trivia.revealed = false;
    emitTriviaState(room);
  });

  socket.on('trivia:category', ({ category }: { category: string }) => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.trivia.category = category;
    room.trivia.order = buildTriviaOrder(category, true);
    room.trivia.questionIndex = 0;
    room.trivia.answers = {};
    room.trivia.answeredPlayerIds = [];
    room.trivia.revealed = false;
    emitTriviaState(room);
  });

  socket.on('trivia:shuffle', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.trivia.order = buildTriviaOrder(room.trivia.category, true);
    room.trivia.questionIndex = 0;
    room.trivia.answers = {};
    room.trivia.answeredPlayerIds = [];
    room.trivia.revealed = false;
    emitTriviaState(room);
  });

  // ==================== ME OR YOU ====================
  socket.on('meyou:answer', ({ choice }: { choice: 'me' | 'you' }) => {
    const room = getRoom(socket.id);
    if (!room || room.meOrYou.revealed) return;
    if (choice !== 'me' && choice !== 'you') return;

    room.meOrYou.answers[socket.id] = choice;
    room.meOrYou.answeredPlayerIds = Object.keys(room.meOrYou.answers);

    if (room.players.length >= 2 && room.meOrYou.answeredPlayerIds.length >= 2) {
      const [p1, p2] = room.players;
      const a1 = room.meOrYou.answers[p1.id];
      const a2 = room.meOrYou.answers[p2.id];
      // Agree if they point to the same person:
      // p1=me + p2=you => both mean p1
      // p1=you + p2=me => both mean p2
      let agreedOn: string | null = null;
      if (a1 === 'me' && a2 === 'you') agreedOn = p1.id;
      else if (a1 === 'you' && a2 === 'me') agreedOn = p2.id;

      room.meOrYou.agreedOnPlayerId = agreedOn;
      room.meOrYou.revealed = true;
      room.meOrYou.totalAnswered += 1;
      if (agreedOn) {
        room.meOrYou.matches += 1;
      }
    }
    emitMeOrYouState(room);
  });

  socket.on('meyou:next', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.meOrYou.questionIndex =
      (room.meOrYou.questionIndex + 1) % room.meOrYou.order.length;
    room.meOrYou.answers = {};
    room.meOrYou.answeredPlayerIds = [];
    room.meOrYou.revealed = false;
    room.meOrYou.agreedOnPlayerId = null;
    emitMeOrYouState(room);
  });

  socket.on('meyou:category', ({ category }: { category: string }) => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.meOrYou.category = category;
    room.meOrYou.order = buildMeOrYouOrder(category, true);
    room.meOrYou.questionIndex = 0;
    room.meOrYou.answers = {};
    room.meOrYou.answeredPlayerIds = [];
    room.meOrYou.revealed = false;
    room.meOrYou.agreedOnPlayerId = null;
    emitMeOrYouState(room);
  });

  socket.on('meyou:shuffle', () => {
    const room = getRoom(socket.id);
    if (!room) return;
    room.meOrYou.order = buildMeOrYouOrder(room.meOrYou.category, true);
    room.meOrYou.questionIndex = 0;
    room.meOrYou.answers = {};
    room.meOrYou.answeredPlayerIds = [];
    room.meOrYou.revealed = false;
    room.meOrYou.agreedOnPlayerId = null;
    emitMeOrYouState(room);
  });

  socket.on('disconnect', () => {
    handleDisconnect(socket);
  });
});

function getRoom(socketId: string): InternalRoom | undefined {
  const code = socketToRoom.get(socketId);
  return code ? rooms.get(code) : undefined;
}

function handleDisconnect(socket: Socket) {
  const code = socketToRoom.get(socket.id);
  if (!code) return;
  socketToRoom.delete(socket.id);
  socket.leave(code);

  const room = rooms.get(code);
  if (!room) return;

  room.players = room.players.filter((p) => p.id !== socket.id);
  if (room.players.length === 0) {
    clearScribbleTimer(room);
    clearJinxTimer(room);
    rooms.delete(code);
    return;
  }

  // Promote remaining player to host
  room.players[0].isHost = true;
  clearScribbleTimer(room);
  emitRoomState(room);
}

// Serve the Vite build in production (same origin as Socket.IO)
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.resolve(__dirname, '../dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('/{*spaPath}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/socket.io')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Render requires binding to 0.0.0.0 and PORT; keep-alive must outlive the edge proxy.
server.keepAliveTimeout = 120_000;
server.headersTimeout = 125_000;

server.listen(PORT, HOST, () => {
  console.log(`Date Night realtime server running on http://${HOST}:${PORT}`);

  // Free Render instances sleep after 15 idle minutes; inbound health pings keep it awake.
  const externalUrl = process.env.RENDER_EXTERNAL_URL;
  if (externalUrl) {
    const ping = () => {
      fetch(`${externalUrl.replace(/\/$/, '')}/api/health`).catch(() => {});
    };
    setInterval(ping, 10 * 60 * 1000);
  }
});

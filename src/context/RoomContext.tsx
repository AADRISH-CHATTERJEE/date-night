import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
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
} from '../types/game';

interface RoomContextValue {
  socket: Socket | null;
  connected: boolean;
  playerId: string | null;
  playerName: string;
  setPlayerName: (name: string) => void;
  room: RoomState | null;
  me: Player | null;
  partner: Player | null;
  isPaired: boolean;
  // Game states
  poisonState: PoisonCakeState | null;
  scribbleState: ScribbleState | null;
  jinxState: JinxState | null;
  totState: ThisOrThatState | null;
  pinState: GuessPinState | null;
  triviaState: TriviaState | null;
  meOrYouState: MeOrYouState | null;
  // Actions
  createRoom: (name: string) => Promise<{ ok: boolean; code?: string; error?: string }>;
  joinRoom: (code: string, name: string) => Promise<{ ok: boolean; code?: string; error?: string }>;
  leaveRoom: () => void;
  selectGame: (gameId: GameId | null) => void;
  // Local fallback active game when not in an online room
  localGame: GameId | null;
  setLocalGame: (gameId: GameId | null) => void;
}

const RoomContext = createContext<RoomContextValue | null>(null);

export const RoomProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const socketRef = useRef<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [playerName, setPlayerNameState] = useState<string>(() => {
    try {
      return localStorage.getItem('datenight_player_name') || '';
    } catch {
      return '';
    }
  });

  const [room, setRoom] = useState<RoomState | null>(null);
  const [localGame, setLocalGame] = useState<GameId | null>(null);

  const [poisonState, setPoisonState] = useState<PoisonCakeState | null>(null);
  const [scribbleState, setScribbleState] = useState<ScribbleState | null>(null);
  const [jinxState, setJinxState] = useState<JinxState | null>(null);
  const [totState, setTotState] = useState<ThisOrThatState | null>(null);
  const [pinState, setPinState] = useState<GuessPinState | null>(null);
  const [triviaState, setTriviaState] = useState<TriviaState | null>(null);
  const [meOrYouState, setMeOrYouState] = useState<MeOrYouState | null>(null);

  const setPlayerName = useCallback((name: string) => {
    setPlayerNameState(name);
    try {
      localStorage.setItem('datenight_player_name', name);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const socket = io({
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 800,
      reconnectionDelayMax: 4000,
      timeout: 20000,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      setPlayerId(socket.id || null);
    });

    socket.on('disconnect', () => {
      setConnected(false);
    });

    socket.on('room:state', (nextRoom: RoomState) => {
      setRoom(nextRoom);
    });

    socket.on('poison:state', (state: PoisonCakeState) => {
      setPoisonState(state);
    });

    socket.on('scribble:state', (state: ScribbleState) => {
      setScribbleState(state);
    });

    socket.on('scribble:stroke-added', ({ stroke }: { stroke: ScribbleStroke }) => {
      setScribbleState((prev) => (prev ? { ...prev, strokes: [...prev.strokes, stroke] } : prev));
    });

    socket.on('jinx:state', (state: JinxState) => {
      setJinxState(state);
    });

    socket.on('tot:state', (state: ThisOrThatState) => {
      setTotState(state);
    });

    socket.on('pin:state', (state: GuessPinState) => {
      setPinState(state);
    });

    socket.on('trivia:state', (state: TriviaState) => {
      setTriviaState(state);
    });

    socket.on('meyou:state', (state: MeOrYouState) => {
      setMeOrYouState(state);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const createRoom = useCallback(
    (name: string) =>
      new Promise<{ ok: boolean; code?: string; error?: string }>((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, error: 'Not connected to the game server yet. Try again!' });
          return;
        }
        setPlayerName(name);
        socket.emit(
          'room:create',
          { name },
          (res: { ok: boolean; code?: string; playerId?: string; error?: string }) => {
            if (res.ok && res.playerId) setPlayerId(res.playerId);
            resolve(res);
          }
        );
      }),
    [setPlayerName]
  );

  const joinRoom = useCallback(
    (code: string, name: string) =>
      new Promise<{ ok: boolean; code?: string; error?: string }>((resolve) => {
        const socket = socketRef.current;
        if (!socket || !socket.connected) {
          resolve({ ok: false, error: 'Not connected to the game server yet. Try again!' });
          return;
        }
        setPlayerName(name);
        socket.emit(
          'room:join',
          { code, name },
          (res: { ok: boolean; code?: string; playerId?: string; error?: string }) => {
            if (res.ok && res.playerId) setPlayerId(res.playerId);
            resolve(res);
          }
        );
      }),
    [setPlayerName]
  );

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('room:leave');
    setRoom(null);
    setPoisonState(null);
    setScribbleState(null);
    setJinxState(null);
    setTotState(null);
    setPinState(null);
    setTriviaState(null);
    setMeOrYouState(null);
    setLocalGame(null);
  }, []);

  const selectGame = useCallback(
    (gameId: GameId | null) => {
      if (room && socketRef.current) {
        socketRef.current.emit('room:select-game', { gameId });
      } else {
        setLocalGame(gameId);
      }
    },
    [room]
  );

  const me = room?.players.find((p) => p.id === playerId) || null;
  const partner = room?.players.find((p) => p.id !== playerId) || null;
  const isPaired = Boolean(room && room.players.length >= 2);

  return (
    <RoomContext.Provider
      value={{
        socket: socketRef.current,
        connected,
        playerId,
        playerName,
        setPlayerName,
        room,
        me,
        partner,
        isPaired,
        poisonState,
        scribbleState,
        jinxState,
        totState,
        pinState,
        triviaState,
        meOrYouState,
        createRoom,
        joinRoom,
        leaveRoom,
        selectGame,
        localGame,
        setLocalGame,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
};

export function useRoom(): RoomContextValue {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error('useRoom must be used inside RoomProvider');
  return ctx;
}

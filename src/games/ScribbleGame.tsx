import React, { useEffect, useRef, useState } from 'react';
import { Clock, Eraser, Palette, RotateCcw, Send, Trash2, Undo2 } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';
import { ScribbleStroke } from '../types/game';
import { pickRandomWords } from '../data/scribbleWords';

interface ScribbleGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

const BRUSH_COLORS = [
  '#1F141D',
  '#E84A6F',
  '#FF8C61',
  '#E9B949',
  '#3BB273',
  '#3A86FF',
  '#9B5DE5',
  '#F28B9C',
  '#8B5A2B',
];

const BRUSH_SIZES = [3, 6, 12, 20];

function renderStrokes(canvas: HTMLCanvasElement, strokes: ScribbleStroke[]) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle = '#FFFDFB';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke.isEraser ? '#FFFDFB' : stroke.color;
    ctx.lineWidth = stroke.size;

    const first = stroke.points[0];
    ctx.moveTo(first.x * canvas.width, first.y * canvas.height);
    if (stroke.points.length === 1) {
      ctx.lineTo(first.x * canvas.width + 0.01, first.y * canvas.height + 0.01);
    } else {
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x * canvas.width, stroke.points[i].y * canvas.height);
      }
    }
    ctx.stroke();
  }
}

export const ScribbleGame: React.FC<ScribbleGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, scribbleState } = useRoom();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const currentPointsRef = useRef<{ x: number; y: number }[]>([]);

  const [color, setColor] = useState('#1F141D');
  const [size, setSize] = useState(6);
  const [isEraser, setIsEraser] = useState(false);
  const [guessText, setGuessText] = useState('');

  const [localStrokes, setLocalStrokes] = useState<ScribbleStroke[]>([]);
  const [localPrompt, setLocalPrompt] = useState<string>(() => pickRandomWords(1)[0]);
  const [hidePrompt, setHidePrompt] = useState(false);

  const isOnline = Boolean(isPaired && room && me && partner && scribbleState);
  const isDrawer = isOnline ? scribbleState?.drawerId === me?.id : true;
  const canDraw = isOnline ? isDrawer && scribbleState?.phase === 'drawing' : true;

  const strokesToRender = isOnline ? scribbleState?.strokes || [] : localStrokes;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderStrokes(canvas, strokesToRender);
  }, [strokesToRender]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!canDraw || !canvasRef.current) return;
    canvasRef.current.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getNormalizedPoint(e);
    currentPointsRef.current = [pt];
    const liveStroke: ScribbleStroke = { points: [pt], color, size, isEraser };
    renderStrokes(canvasRef.current, [...strokesToRender, liveStroke]);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canDraw || !canvasRef.current) return;
    const pt = getNormalizedPoint(e);
    currentPointsRef.current.push(pt);
    const liveStroke: ScribbleStroke = {
      points: currentPointsRef.current,
      color,
      size,
      isEraser,
    };
    renderStrokes(canvasRef.current, [...strokesToRender, liveStroke]);
  };

  const finishStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentPointsRef.current.length === 0) return;

    const finalStroke: ScribbleStroke = {
      points: currentPointsRef.current,
      color,
      size,
      isEraser,
    };
    currentPointsRef.current = [];

    if (isOnline && socket) {
      socket.emit('scribble:stroke', { stroke: finalStroke });
    } else {
      setLocalStrokes((prev) => [...prev, finalStroke]);
    }
  };

  const handleUndo = () => {
    if (isOnline) socket?.emit('scribble:undo');
    else setLocalStrokes((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    if (isOnline) socket?.emit('scribble:clear');
    else setLocalStrokes([]);
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessText.trim()) return;
    socket?.emit('scribble:guess', { text: guessText.trim() });
    setGuessText('');
  };

  // ==================== ONLINE PAIRED VIEW ====================
  if (isOnline && scribbleState && me && partner) {
    const drawerName = scribbleState.drawerId === me.id ? me.name : partner.name;

    return (
      <GameShell
        title="Scribble"
        subtitle="Sketch live together while the other guesses before the candle burns down."
        badge="Live Sketch"
        accentGlow="from-[#F5CFA0]/20 via-[#F28B9C]/10 to-transparent"
        onOpenRoomModal={onOpenRoomModal}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="rounded-2xl glass-card px-4 py-3 flex items-center justify-between">
            <span className="font-medium text-sm">{me.name} (You)</span>
            <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
              {scribbleState.scores[me.id] ?? 0}
            </span>
          </div>

          <div className="rounded-2xl glass-card border-[#F5CFA0]/40 px-4 py-3 flex items-center justify-center gap-3">
            <Clock className="w-4 h-4 text-[#F5CFA0] shrink-0" />
            <span className="font-semibold text-base text-[#F5CFA0]">{scribbleState.timeLeft}s</span>
            <span className="text-[#CCB4BE]/40">|</span>
            <span className="font-semibold tracking-[0.18em] text-sm text-[#FFF7F9]">
              {scribbleState.phase === 'drawing'
                ? isDrawer
                  ? scribbleState.secretWord?.toUpperCase()
                  : scribbleState.wordHint
                : scribbleState.phase === 'round-end'
                ? scribbleState.secretWord?.toUpperCase()
                : `Round ${scribbleState.round}`}
            </span>
          </div>

          <div className="rounded-2xl glass-card px-4 py-3 flex items-center justify-between">
            <span className="font-medium text-sm">{partner.name}</span>
            <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
              {scribbleState.scores[partner.id] ?? 0}
            </span>
          </div>
        </div>

        {scribbleState.phase === 'choosing' && (
          <div className="rounded-[28px] glass-card p-7 text-center mb-5">
            {isDrawer ? (
              <div className="space-y-4">
                <span className="inline-block px-3.5 py-1 rounded-full bg-[#F5CFA0]/15 border border-[#F5CFA0]/35 text-[#F5CFA0] text-xs uppercase tracking-[0.2em]">
                  Your turn to sketch
                </span>
                <h2 className="font-display italic text-3xl text-rose-gradient">
                  Choose a word to draw
                </h2>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  {scribbleState.wordChoices.map((w) => (
                    <button
                      key={w}
                      onClick={() => socket?.emit('scribble:choose-word', { word: w })}
                      className="px-6 py-3 rounded-full velvet-btn font-display italic text-xl capitalize cursor-pointer"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2 py-4">
                <div className="text-4xl">🎨</div>
                <h2 className="font-display italic text-2xl text-rose-gradient">
                  {drawerName} is picking a word...
                </h2>
                <p className="text-sm text-[#CCB4BE]">Get ready to guess!</p>
              </div>
            )}
          </div>
        )}

        {scribbleState.phase === 'round-end' && (
          <div className="rounded-2xl glass-card border-[#7CE3B0]/45 bg-[#7CE3B0]/10 px-5 py-4 mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-display italic text-2xl text-[#FFF7F9]">
                The word was “{scribbleState.secretWord}”
              </p>
              <p className="text-xs sm:text-sm text-[#CCB4BE]">
                {scribbleState.lastWinnerId
                  ? 'Beautifully guessed! Ready to swap roles?'
                  : 'Time slipped away — ready to swap roles?'}
              </p>
            </div>
            <button
              onClick={() => socket?.emit('scribble:next-round')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Next Round (Swap)
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-3">
            <div className="rounded-[24px] overflow-hidden border border-[#F5CFA0]/35 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
              <canvas
                ref={canvasRef}
                width={800}
                height={520}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishStroke}
                onPointerLeave={finishStroke}
                className={`w-full aspect-[800/520] block touch-none ${
                  canDraw ? 'cursor-crosshair' : 'cursor-default'
                }`}
              />
            </div>

            {isDrawer && (
              <div className="rounded-2xl glass-card p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {BRUSH_COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => {
                        setColor(c);
                        setIsEraser(false);
                      }}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                        !isEraser && color === c
                          ? 'border-[#F5CFA0] scale-115 ring-2 ring-[#F28B9C]/50'
                          : 'border-white/25 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  {BRUSH_SIZES.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      className={`w-8 h-8 rounded-full flex items-center justify-center glass-pill cursor-pointer ${
                        size === s ? 'border-[#F5CFA0] bg-[#F5CFA0]/20' : ''
                      }`}
                    >
                      <span
                        className="rounded-full bg-[#FFF7F9]"
                        style={{ width: Math.min(16, s + 2), height: Math.min(16, s + 2) }}
                      />
                    </button>
                  ))}

                  <button
                    onClick={() => setIsEraser(!isEraser)}
                    className={`p-2 rounded-xl glass-pill cursor-pointer ${
                      isEraser ? 'bg-[#F28B9C] text-[#1A0B14]' : 'text-[#FFF7F9]'
                    }`}
                    title="Eraser"
                  >
                    <Eraser className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleUndo}
                    className="p-2 rounded-xl glass-pill text-[#FFF7F9] hover:border-[#F5CFA0]/50 cursor-pointer"
                    title="Undo"
                  >
                    <Undo2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleClear}
                    className="p-2 rounded-xl glass-pill text-[#F9C6CF] hover:border-[#F28B9C]/60 cursor-pointer"
                    title="Clear"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-[24px] glass-card p-4 flex flex-col h-[380px] lg:h-auto">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#F5CFA0] font-medium mb-3">
              Guesses &amp; Whispers
            </h3>
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 mb-3">
              {scribbleState.messages.length === 0 ? (
                <p className="text-xs text-[#CCB4BE]/60 text-center py-8">
                  {isDrawer
                    ? 'Draw your prompt — guesses will appear here.'
                    : 'Type your guesses below!'}
                </p>
              ) : (
                scribbleState.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`px-3.5 py-2 rounded-xl text-sm ${
                      m.isCorrect
                        ? 'bg-[#7CE3B0]/20 border border-[#7CE3B0]/45 text-[#FFF7F9] font-medium'
                        : m.isSystem
                        ? 'bg-[#F5CFA0]/10 text-[#F5CFA0] text-xs'
                        : 'bg-[#FFF7F9]/[0.06] text-[#FFF7F9]'
                    }`}
                  >
                    {!m.isSystem && (
                      <span className="font-semibold text-[#F9C6CF] mr-1.5">{m.playerName}:</span>
                    )}
                    <span>{m.text}</span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleGuessSubmit} className="flex gap-2">
              <input
                type="text"
                value={guessText}
                onChange={(e) => setGuessText(e.target.value)}
                disabled={scribbleState.phase !== 'drawing'}
                placeholder={isDrawer ? 'Send a note...' : 'Type your guess...'}
                className="flex-1 px-3.5 py-2.5 rounded-xl romantic-input text-sm"
              />
              <button
                type="submit"
                disabled={!guessText.trim() || scribbleState.phase !== 'drawing'}
                className="px-3.5 py-2.5 rounded-xl rose-btn cursor-pointer"
                aria-label="Send guess"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </GameShell>
    );
  }

  // ==================== LOCAL FREE SKETCH VIEW ====================
  return (
    <GameShell
      title="Scribble"
      subtitle="Free Sketch mode — or pair with a room code above to draw live across devices."
      badge="Live Sketch"
      accentGlow="from-[#F5CFA0]/20 via-[#F28B9C]/10 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      <div className="rounded-2xl glass-card px-5 py-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Palette className="w-4 h-4 text-[#F5CFA0]" />
          <span className="text-xs uppercase tracking-[0.2em] text-[#CCB4BE]">Prompt:</span>
          <span className="font-display italic text-2xl text-[#FFF7F9] capitalize">
            {hidePrompt ? '•••••••' : localPrompt}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setHidePrompt(!hidePrompt)}
            className="px-4 py-1.5 rounded-full velvet-btn text-xs font-medium cursor-pointer"
          >
            {hidePrompt ? 'Reveal' : 'Hide'}
          </button>
          <button
            onClick={() => {
              setLocalPrompt(pickRandomWords(1)[0]);
              setLocalStrokes([]);
            }}
            className="px-4 py-1.5 rounded-full rose-btn text-xs font-semibold cursor-pointer"
          >
            New Word
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="rounded-[24px] overflow-hidden border border-[#F5CFA0]/35 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)]">
          <canvas
            ref={canvasRef}
            width={800}
            height={500}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={finishStroke}
            onPointerLeave={finishStroke}
            className="w-full aspect-[800/500] block touch-none cursor-crosshair"
          />
        </div>

        <div className="rounded-2xl glass-card p-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {BRUSH_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setIsEraser(false);
                }}
                className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                  !isEraser && color === c
                    ? 'border-[#F5CFA0] scale-115 ring-2 ring-[#F28B9C]/50'
                    : 'border-white/25'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {BRUSH_SIZES.map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`w-8 h-8 rounded-full flex items-center justify-center glass-pill cursor-pointer ${
                  size === s ? 'border-[#F5CFA0] bg-[#F5CFA0]/20' : ''
                }`}
              >
                <span
                  className="rounded-full bg-[#FFF7F9]"
                  style={{ width: Math.min(16, s + 2), height: Math.min(16, s + 2) }}
                />
              </button>
            ))}
            <button
              onClick={() => setIsEraser(!isEraser)}
              className={`p-2 rounded-xl glass-pill cursor-pointer ${
                isEraser ? 'bg-[#F28B9C] text-[#1A0B14]' : 'text-[#FFF7F9]'
              }`}
              title="Eraser"
            >
              <Eraser className="w-4 h-4" />
            </button>
            <button
              onClick={handleUndo}
              className="p-2 rounded-xl glass-pill text-[#FFF7F9] cursor-pointer"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={handleClear}
              className="p-2 rounded-xl glass-pill text-[#F9C6CF] cursor-pointer"
              title="Clear"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </GameShell>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Clock, Delete, Play, RotateCcw, Send, Shuffle, SlidersHorizontal, Sparkles, Zap } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';
import {
  canFormFromLetters,
  JinxRack,
  pickRackByLength,
  pickRandomRack,
  scoreJinxWord,
} from '../data/jinxRacks';

interface JinxGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

export const JinxGame: React.FC<JinxGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, jinxState } = useRoom();

  const isOnline = Boolean(isPaired && room && me && partner && jinxState);

  // Local solo/couch state when not paired online
  const [localRack, setLocalRack] = useState<JinxRack>(() => pickRandomRack());
  const [localTimeLeft, setLocalTimeLeft] = useState(150);
  const [localPhase, setLocalPhase] = useState<'waiting' | 'playing' | 'round-end'>('waiting');
  const [localWords, setLocalWords] = useState<string[]>([]);
  const [localScore, setLocalScore] = useState(0);
  const [localIsCustom, setLocalIsCustom] = useState(false);

  // Round customization (timer & letter length)
  const [selectedDuration, setSelectedDuration] = useState(150);
  const [selectedLetterLength, setSelectedLetterLength] = useState(7);
  const [showCustomize, setShowCustomize] = useState(false);

  // Shared interactive tile state
  const [displayLetters, setDisplayLetters] = useState<string[]>(() => [...localRack.jumbled]);
  const [usedIndices, setUsedIndices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; kind: 'ok' | 'err' } | null>(null);

  const activeLetters = isOnline && jinxState ? jinxState.letters : localRack.jumbled;
  const activePhase = isOnline && jinxState ? jinxState.phase : localPhase;
  const activeTimeLeft = isOnline && jinxState ? jinxState.timeLeft : localTimeLeft;
  const activeTheme = isOnline && jinxState ? jinxState.theme : localRack.theme;
  const activeRackId = isOnline && jinxState ? jinxState.rackId : localRack.id;

  // Sync display letters whenever rack changes
  useEffect(() => {
    setDisplayLetters([...activeLetters]);
    setUsedIndices([]);
    setFeedback(null);
  }, [activeRackId]);

  // Local countdown timer
  useEffect(() => {
    if (isOnline || localPhase !== 'playing') return;
    const id = setInterval(() => {
      setLocalTimeLeft((t) => {
        if (t <= 1) {
          setLocalPhase('round-end');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isOnline, localPhase]);

  const currentWord = useMemo(
    () => usedIndices.map((idx) => displayLetters[idx] || '').join(''),
    [usedIndices, displayLetters]
  );

  const showFeedback = (text: string, kind: 'ok' | 'err') => {
    setFeedback({ text, kind });
    setTimeout(() => {
      setFeedback((prev) => (prev?.text === text ? null : prev));
    }, 1800);
  };

  const handleTileClick = (idx: number) => {
    if (activePhase !== 'playing') return;
    if (usedIndices.includes(idx)) {
      setUsedIndices((prev) => prev.filter((i) => i !== idx));
    } else {
      setUsedIndices((prev) => [...prev, idx]);
    }
  };

  const handleBackspace = () => {
    setUsedIndices((prev) => prev.slice(0, -1));
  };

  const handleShuffle = () => {
    setUsedIndices([]);
    setDisplayLetters((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  };

  const submitWord = () => {
    if (activePhase !== 'playing' || !currentWord) return;
    const clean = currentWord.toLowerCase();

    if (isOnline && socket) {
      socket.emit(
        'jinx:submit-word',
        { word: clean },
        (res: { ok: boolean; reason?: string; points?: number }) => {
          if (res.ok) {
            showFeedback(`+${res.points} pts · "${clean.toUpperCase()}"`, 'ok');
            setUsedIndices([]);
          } else {
            showFeedback(res.reason || 'Not valid', 'err');
            setUsedIndices([]);
          }
        }
      );
      return;
    }

    // Local validation
    if (clean.length < 3) {
      showFeedback('Use at least 3 letters.', 'err');
      setUsedIndices([]);
      return;
    }
    if (!canFormFromLetters(clean, localRack.jumbled)) {
      showFeedback('Only use the letters on the board!', 'err');
      setUsedIndices([]);
      return;
    }
    if (!localIsCustom && !localRack.validWords.includes(clean)) {
      showFeedback(`"${clean.toUpperCase()}" isn’t in this rack’s word list.`, 'err');
      setUsedIndices([]);
      return;
    }
    if (localWords.includes(clean)) {
      showFeedback('Already found that word!', 'err');
      setUsedIndices([]);
      return;
    }

    const pts = scoreJinxWord(clean);
    setLocalWords((prev) => [clean, ...prev]);
    setLocalScore((prev) => prev + pts);
    showFeedback(`+${pts} pts · "${clean.toUpperCase()}"`, 'ok');
    setUsedIndices([]);
  };

  // Keyboard support for fast typing!
  useEffect(() => {
    if (activePhase !== 'playing') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        submitWord();
        return;
      }
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        handleShuffle();
        return;
      }
      const ch = e.key.toUpperCase();
      if (/^[A-Z]$/.test(ch)) {
        const availableIdx = displayLetters.findIndex(
          (letter, idx) => letter.toUpperCase() === ch && !usedIndices.includes(idx)
        );
        if (availableIdx !== -1) {
          setUsedIndices((prev) => [...prev, availableIdx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const startNextLocalRound = () => {
    const next = pickRandomRack(localRack.id);
    setLocalRack(next);
    setLocalIsCustom(false);
    setLocalWords([]);
    setLocalTimeLeft(selectedDuration);
    setLocalPhase('waiting');
  };

  const handleStartRound = () => {
    const safeDuration = Math.max(30, Math.min(600, Math.round(selectedDuration || 150)));
    const safeLen = Math.max(5, Math.min(10, Math.round(selectedLetterLength || 7)));

    if (isOnline) {
      socket?.emit('jinx:start', {
        duration: safeDuration,
        letterLength: safeLen,
      });
      return;
    }

    const { rack, isCustom } = pickRackByLength(safeLen, localRack.id);
    setLocalRack(rack);
    setLocalIsCustom(isCustom);
    setLocalTimeLeft(safeDuration);
    setLocalPhase('playing');
  };

  const myFoundWords =
    isOnline && me && jinxState ? jinxState.wordsByPlayer[me.id] || [] : localWords;
  const partnerFoundWords =
    isOnline && partner && jinxState ? jinxState.wordsByPlayer[partner.id] || [] : [];

  return (
    <GameShell
      title="Jinx"
      subtitle="Build as many 3–7 letter words as you can from the jumbled letters. Matching words = JINX!"
      badge={`Jumbled Words · ${activeTheme}`}
      accentGlow="from-[#C8A2E8]/22 via-[#F28B9C]/10 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      {/* Top Status & Score Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <div className="rounded-2xl glass-card px-4 py-3 flex items-center justify-between">
          <div>
            <span className="text-xs uppercase tracking-[0.16em] text-[#CCB4BE] block">
              {isOnline && me ? `${me.name} (You)` : 'Your Score'}
            </span>
            <span className="text-xs text-[#F9C6CF]">{myFoundWords.length} words</span>
          </div>
          <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
            {isOnline && me && jinxState ? jinxState.scores[me.id] ?? 0 : localScore}
          </span>
        </div>

        <div className="rounded-2xl glass-card border-[#F5CFA0]/40 px-4 py-3 flex items-center justify-center gap-3">
          <Clock className="w-4 h-4 text-[#F5CFA0]" />
          <span className="font-semibold text-lg text-[#F5CFA0]">{activeTimeLeft}s</span>
          <span className="text-[#CCB4BE]/40">|</span>
          <span className="text-xs uppercase tracking-[0.18em] text-[#F9C6CF]">
            {displayLetters.length} Letters
          </span>
        </div>

        {isOnline && partner && jinxState ? (
          <div className="rounded-2xl glass-card px-4 py-3 flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-[0.16em] text-[#CCB4BE] block">
                {partner.name}
              </span>
              <span className="text-xs text-[#E3CEF7]">
                {jinxState.wordCounts[partner.id] ?? 0} words
              </span>
            </div>
            <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
              {jinxState.scores[partner.id] ?? 0}
            </span>
          </div>
        ) : (
          <div className="rounded-2xl glass-card px-4 py-3 flex items-center justify-between">
            <span className="text-xs uppercase tracking-[0.16em] text-[#CCB4BE]">Possible</span>
            <span className="font-display italic font-semibold text-2xl text-[#F9C6CF]">
              {localRack.validWords.length}
            </span>
          </div>
        )}
      </div>

      {/* Waiting / Ready Screen with Start Button & Customization */}
      {activePhase === 'waiting' ? (
        <div className="rounded-[28px] glass-card p-6 sm:p-10 mb-6 text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F5CFA0]/15 border border-[#F5CFA0]/35 text-[#F5CFA0] text-xs uppercase tracking-[0.22em]">
            <Sparkles className="w-3.5 h-3.5" />
            {selectedLetterLength} Jumbled Letters · {selectedDuration}s
          </span>
          <h2 className="font-display italic text-3xl sm:text-4xl text-rose-gradient">
            Ready to play {isOnline && partner ? `with ${partner.name}` : 'Jinx'}?
          </h2>
          <p className="text-sm sm:text-base text-[#CCB4BE] font-light max-w-md mx-auto">
            The jumbled letters appear on both devices at the exact same moment once you press
            Start.
          </p>

          {/* Toggle Customize */}
          <div>
            <button
              type="button"
              onClick={() => setShowCustomize((s) => !s)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full velvet-btn text-xs sm:text-sm font-medium cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F5CFA0]" />
              {showCustomize ? 'Hide Customization' : 'Customize Letters & Timer'}
            </button>
          </div>

          {showCustomize && (
            <div className="max-w-md mx-auto rounded-2xl bg-[#120B12]/55 border border-[#F9C6CF]/20 p-5 text-left space-y-5 animate-fade-up">
              {/* Timer customization */}
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#F5CFA0] mb-2.5">
                  Round Timer (seconds)
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {[60, 90, 120, 150, 180, 240].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => setSelectedDuration(sec)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                        selectedDuration === sec
                          ? 'rose-btn font-semibold'
                          : 'glass-pill text-[#CCB4BE] hover:text-[#FFF7F9]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={30}
                  max={600}
                  value={selectedDuration}
                  onChange={(e) => setSelectedDuration(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl romantic-input text-sm"
                  placeholder="Custom seconds (30–600)"
                />
              </div>

              {/* Letter length selector */}
              <div>
                <label className="block text-xs uppercase tracking-[0.18em] text-[#F5CFA0] mb-2.5">
                  Number of Letters (5–10)
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {[5, 6, 7, 8, 9, 10].map((len) => (
                    <button
                      key={len}
                      type="button"
                      onClick={() => setSelectedLetterLength(len)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                        selectedLetterLength === len
                          ? 'rose-btn font-semibold'
                          : 'glass-pill text-[#CCB4BE] hover:text-[#FFF7F9]'
                      }`}
                    >
                      {len} letters
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min={5}
                  max={10}
                  value={selectedLetterLength}
                  onChange={(e) => setSelectedLetterLength(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl romantic-input text-sm"
                  placeholder="Letter length (5–10)"
                />
              </div>
            </div>
          )}

          <div>
            <button
              onClick={handleStartRound}
              className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full font-semibold text-base rose-btn cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Start Round ({selectedDuration}s)
            </button>
          </div>
        </div>
      ) : activePhase === 'playing' ? (
        <div className="rounded-[28px] glass-card p-6 sm:p-8 mb-6 space-y-6">
          {/* Current word slots */}
          <div className="min-h-[60px] rounded-2xl bg-[#120B12]/55 border border-[#F9C6CF]/20 px-4 py-3 flex items-center justify-center">
            {currentWord ? (
              <span className="font-sans text-2xl sm:text-3xl font-semibold tracking-[0.26em] text-[#FFF7F9]">
                {currentWord}
              </span>
            ) : (
              <span className="text-sm text-[#CCB4BE]/60 font-light">
                Tap tiles or type on your keyboard…
              </span>
            )}
          </div>

          {/* Feedback banner */}
          <div className="h-6 flex items-center justify-center">
            {feedback && (
              <span
                className={`text-xs sm:text-sm font-medium px-3.5 py-1 rounded-full ${
                  feedback.kind === 'ok'
                    ? 'bg-[#7CE3B0]/15 text-[#7CE3B0] border border-[#7CE3B0]/35'
                    : 'bg-[#E84A6F]/15 text-[#FFB3C1] border border-[#E84A6F]/35'
                }`}
              >
                {feedback.text}
              </span>
            )}
          </div>

          {/* Interactive Jumbled Letter Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
            {displayLetters.map((letter, idx) => {
              const isUsed = usedIndices.includes(idx);
              return (
                <button
                  key={`${letter}-${idx}`}
                  onClick={() => handleTileClick(idx)}
                  className={`w-13 h-14 sm:w-16 sm:h-16 rounded-2xl font-display text-2xl sm:text-3xl font-semibold transition-all cursor-pointer select-none ${
                    isUsed
                      ? 'bg-[#FFF7F9]/[0.03] border border-[#F9C6CF]/15 text-[#CCB4BE]/30 scale-95'
                      : 'bg-gradient-to-b from-[#FFF7F9]/14 to-[#F28B9C]/12 border border-[#F5CFA0]/45 text-[#FFF7F9] shadow-[0_8px_20px_-8px_rgba(242,139,156,0.4)] hover:-translate-y-1 hover:border-[#F5CFA0]'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full velvet-btn text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-[#F5CFA0]" />
              Shuffle
            </button>
            <button
              onClick={handleBackspace}
              disabled={usedIndices.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full velvet-btn text-xs sm:text-sm font-medium cursor-pointer"
            >
              <Delete className="w-3.5 h-3.5 text-[#F9C6CF]" />
              Undo
            </button>
            <button
              onClick={submitWord}
              disabled={currentWord.length < 3}
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Word
            </button>
            <button
              onClick={() => {
                if (isOnline) socket?.emit('jinx:end-early');
                else setLocalPhase('round-end');
              }}
              className="px-4 py-2.5 rounded-full text-xs text-[#CCB4BE]/70 hover:text-[#FFF7F9] cursor-pointer"
            >
              Finish Round
            </button>
          </div>
        </div>
      ) : (
        /* Round End Summary */
        <div className="rounded-[28px] glass-card p-6 sm:p-8 mb-6 text-center space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F5CFA0]/15 border border-[#F5CFA0]/35 text-[#F5CFA0] text-xs uppercase tracking-[0.2em]">
              <Sparkles className="w-3.5 h-3.5" />
              Round Complete
            </span>
            <h2 className="font-display italic text-3xl sm:text-4xl text-rose-gradient">
              Hidden Word: “{isOnline && jinxState ? jinxState.baseWord : localRack.baseWord}”
            </h2>
          </div>

          {/* Jinxed Shared Words when online */}
          {isOnline && jinxState && (
            <div className="rounded-2xl bg-[#F5CFA0]/10 border border-[#F5CFA0]/35 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-[#F5CFA0] mb-3 flex items-center justify-center gap-1.5">
                <Zap className="w-3.5 h-3.5" />
                Jinxed Words (Found by Both!) — {jinxState.sharedWords.length}
              </p>
              {jinxState.sharedWords.length > 0 ? (
                <div className="flex flex-wrap justify-center gap-2">
                  {jinxState.sharedWords.map((w) => (
                    <span
                      key={w}
                      className="px-3.5 py-1 rounded-full bg-[#F5CFA0] text-[#1A0B14] text-xs sm:text-sm font-semibold uppercase tracking-wider"
                    >
                      ✨ {w}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[#CCB4BE] font-light">
                  No matching words this round — completely different minds!
                </p>
              )}
            </div>
          )}

          {/* Side-by-side word lists when online */}
          {isOnline && me && partner && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="rounded-2xl bg-[#FFF7F9]/[0.04] border border-[#F9C6CF]/20 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#F9C6CF] mb-2.5">
                  {me.name}’s Words ({myFoundWords.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {myFoundWords.length > 0 ? (
                    myFoundWords.map((w) => (
                      <span
                        key={w}
                        className="px-2.5 py-1 rounded-full glass-pill text-xs uppercase tracking-wider text-[#FFF7F9]"
                      >
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CCB4BE]/60">None yet</span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl bg-[#FFF7F9]/[0.04] border border-[#C8A2E8]/25 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[#E3CEF7] mb-2.5">
                  {partner.name}’s Words ({partnerFoundWords.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {partnerFoundWords.length > 0 ? (
                    partnerFoundWords.map((w) => (
                      <span
                        key={w}
                        className="px-2.5 py-1 rounded-full glass-pill text-xs uppercase tracking-wider text-[#FFF7F9]"
                      >
                        {w}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#CCB4BE]/60">None yet</span>
                  )}
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => {
              if (isOnline) socket?.emit('jinx:next-round');
              else startNextLocalRound();
            }}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-sm rose-btn cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Next Jumbled Rack
          </button>
        </div>
      )}

      {/* Your Found Words (while playing) */}
      {activePhase === 'playing' && (
        <div className="rounded-[24px] glass-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs uppercase tracking-[0.2em] text-[#F5CFA0]">
              Your Words ({myFoundWords.length})
            </h3>
            <span className="text-xs text-[#CCB4BE]/70">
              3+ letters · Space to shuffle · Enter to submit
            </span>
          </div>
          {myFoundWords.length === 0 ? (
            <p className="text-sm text-[#CCB4BE]/55 font-light">
              No words yet — tap the letters above to form your first word!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {myFoundWords.map((w) => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-pill text-xs font-medium uppercase tracking-wider text-[#FFF7F9]"
                >
                  <span>{w}</span>
                  <span className="text-[#F5CFA0]">+{scoreJinxWord(w)}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </GameShell>
  );
};

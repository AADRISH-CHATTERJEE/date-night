import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, Shuffle, Sparkles } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';
import {
  TRIVIA_CATEGORIES,
  TRIVIA_QUESTIONS,
  TriviaCategory,
} from '../data/triviaQuestions';

interface TriviaGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

export const TriviaGame: React.FC<TriviaGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, triviaState, playerName } = useRoom();

  const [localCategory, setLocalCategory] = useState<TriviaCategory>('All');
  const [localOrder, setLocalOrder] = useState<number[]>(() => {
    const idxs = TRIVIA_QUESTIONS.map((_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
    }
    return idxs;
  });
  const [localIdx, setLocalIdx] = useState(0);
  const [localPick, setLocalPick] = useState<0 | 1 | 2 | 3 | null>(null);
  const [localPartnerPick, setLocalPartnerPick] = useState<0 | 1 | 2 | 3 | null>(null);
  const [localPhase, setLocalPhase] = useState<'p1' | 'p2' | 'revealed'>('p1');
  const [localMatches, setLocalMatches] = useState(0);
  const [localTotal, setLocalTotal] = useState(0);

  const isOnline = Boolean(isPaired && room && me && partner && triviaState);
  const myName = me?.name || playerName.trim() || 'You';
  const partnerName = partner?.name || 'Partner';

  const currentQuestion = useMemo(() => {
    if (isOnline && triviaState) {
      const qIdx = triviaState.order[triviaState.questionIndex] ?? 0;
      return TRIVIA_QUESTIONS[qIdx] || TRIVIA_QUESTIONS[0];
    }
    const qIdx = localOrder[localIdx] ?? 0;
    return TRIVIA_QUESTIONS[qIdx] || TRIVIA_QUESTIONS[0];
  }, [isOnline, triviaState, localOrder, localIdx]);

  const activeCategory = isOnline && triviaState ? triviaState.category : localCategory;
  const totalInDeck = isOnline && triviaState ? triviaState.order.length : localOrder.length;
  const cardNumber = (isOnline && triviaState ? triviaState.questionIndex : localIdx) + 1;
  const revealed = isOnline && triviaState ? triviaState.revealed : localPhase === 'revealed';

  const myAnswer =
    isOnline && me && triviaState
      ? triviaState.answers[me.id]
      : localPhase === 'p1'
      ? null
      : localPick;
  const partnerAnswer =
    isOnline && partner && triviaState
      ? triviaState.answers[partner.id]
      : localPhase === 'revealed'
      ? localPartnerPick
      : null;
  const partnerAnswered =
    isOnline && partner && triviaState
      ? triviaState.answeredPlayerIds.includes(partner.id)
      : false;

  const isMatch =
    revealed &&
    myAnswer !== undefined &&
    myAnswer !== null &&
    partnerAnswer !== undefined &&
    partnerAnswer !== null &&
    myAnswer === partnerAnswer;

  const matchCount = isOnline && triviaState ? triviaState.matches : localMatches;
  const totalAnswered = isOnline && triviaState ? triviaState.totalAnswered : localTotal;
  const matchPct =
    totalAnswered > 0 ? Math.round((matchCount / totalAnswered) * 100) : null;

  const handleCategoryChange = (cat: TriviaCategory) => {
    if (isOnline) {
      socket?.emit('trivia:category', { category: cat });
      return;
    }
    setLocalCategory(cat);
    const next = TRIVIA_QUESTIONS.map((q, idx) => ({ q, idx }))
      .filter(({ q }) => cat === 'All' || q.category === cat)
      .map(({ idx }) => idx);
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setLocalOrder(next);
    setLocalIdx(0);
    setLocalPick(null);
    setLocalPartnerPick(null);
    setLocalPhase('p1');
  };

  const handleShuffle = () => {
    if (isOnline) {
      socket?.emit('trivia:shuffle');
      return;
    }
    const copy = [...localOrder];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setLocalOrder(copy);
    setLocalIdx(0);
    setLocalPick(null);
    setLocalPartnerPick(null);
    setLocalPhase('p1');
  };

  const handleAnswer = (choice: 0 | 1 | 2 | 3) => {
    if (revealed) return;
    if (isOnline) {
      if (myAnswer !== undefined && myAnswer !== null) return;
      socket?.emit('trivia:answer', { choice });
      return;
    }
    if (localPhase === 'p1') {
      setLocalPick(choice);
      setLocalPhase('p2');
    } else if (localPhase === 'p2') {
      setLocalPartnerPick(choice);
      setLocalPhase('revealed');
      setLocalTotal((t) => t + 1);
      if (choice === localPick) setLocalMatches((m) => m + 1);
    }
  };

  const handleNext = () => {
    if (isOnline) {
      socket?.emit('trivia:next');
      return;
    }
    setLocalIdx((prev) => (prev + 1) % localOrder.length);
    setLocalPick(null);
    setLocalPartnerPick(null);
    setLocalPhase('p1');
  };

  const lockedOnline = isOnline && myAnswer !== undefined && myAnswer !== null;

  return (
    <GameShell
      title="Couple Trivia"
      subtitle="Personal questions for both of you — pick secretly, then see if you answered the same!"
      badge={`${TRIVIA_QUESTIONS.length} Personal Questions`}
      accentGlow="from-[#C8A2E8]/22 via-[#F28B9C]/12 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {TRIVIA_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => handleCategoryChange(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
              activeCategory === cat
                ? 'rose-btn font-semibold'
                : 'glass-pill text-[#CCB4BE] hover:text-[#FFF7F9] hover:border-[#F5CFA0]/45'
            }`}
          >
            {cat}
          </button>
        ))}
        <button
          onClick={handleShuffle}
          className="ml-auto inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full velvet-btn text-xs sm:text-sm font-medium cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#F5CFA0]" />
          Shuffle
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
        <span className="text-xs sm:text-sm text-[#CCB4BE]">
          Q <strong className="text-[#FFF7F9]">{cardNumber}</strong> of {totalInDeck} ·{' '}
          <span className="text-[#F5CFA0]">{currentQuestion.category}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 glass-pill px-3.5 py-1 rounded-full text-xs text-[#F9C6CF]">
          <Heart className="w-3.5 h-3.5 fill-[#F28B9C] text-[#F28B9C]" />
          {matchPct !== null
            ? `${matchPct}% Same Answers (${matchCount}/${totalAnswered})`
            : 'Answer together to see your match %'}
        </span>
      </div>

      {!isOnline && localPhase === 'p2' && (
        <div className="rounded-2xl glass-card border-[#F5CFA0]/35 px-4 py-3 mb-4 text-center text-sm text-[#F5CFA0]">
          Pass the phone to {partnerName} — pick your answer without peeking!
        </div>
      )}

      <div className="rounded-[28px] glass-card p-5 sm:p-7 mb-5 space-y-5">
        <h2 className="font-display italic text-2xl sm:text-3xl text-rose-gradient leading-snug text-center">
          {currentQuestion.question}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentQuestion.options.map((opt, idx) => {
            const choice = idx as 0 | 1 | 2 | 3;
            const showMine =
              revealed &&
              ((isOnline && myAnswer === choice) ||
                (!isOnline && localPick === choice));
            const showPartner =
              revealed &&
              ((isOnline && partnerAnswer === choice) ||
                (!isOnline && localPartnerPick === choice));
            const bothHere = showMine && showPartner;
            const disabled =
              revealed ||
              lockedOnline ||
              (!isOnline && localPhase === 'revealed');

            return (
              <button
                key={idx}
                type="button"
                disabled={disabled}
                onClick={() => handleAnswer(choice)}
                className={`text-left rounded-2xl border px-4 py-4 transition-all ${
                  bothHere
                    ? 'bg-[#7CE3B0]/18 border-[#7CE3B0]/65'
                    : showMine
                    ? 'bg-[#F5CFA0]/15 border-[#F5CFA0]/65'
                    : showPartner
                    ? 'bg-[#C8A2E8]/15 border-[#C8A2E8]/50'
                    : 'bg-[#FFF7F9]/[0.04] border-[#F9C6CF]/20'
                } ${
                  !disabled
                    ? 'hover:border-[#F5CFA0]/55 hover:-translate-y-0.5 cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-[#FFF7F9]/10 text-[#F5CFA0] border border-[#F5CFA0]/35">
                    {OPTION_LABELS[idx]}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm sm:text-base text-[#FFF7F9] font-medium leading-snug">
                      {opt}
                    </p>
                    {(showMine || showPartner) && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {showMine && (
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F5CFA0] text-[#1A0B14] font-semibold">
                            {myName}
                          </span>
                        )}
                        {showPartner && (
                          <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full glass-pill text-[#E3CEF7] font-semibold">
                            {partnerName}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl glass-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        {revealed ? (
          <div className="flex items-center gap-2.5 text-sm sm:text-base text-[#FFF7F9]">
            <Sparkles className="w-4 h-4 text-[#F5CFA0] shrink-0" />
            <span>
              {isMatch
                ? 'Same answer — you’re on the same wavelength! 💕'
                : 'Different picks — cute debate time ✨'}
            </span>
          </div>
        ) : lockedOnline ? (
          <p className="text-sm text-[#CCB4BE]">
            {partnerAnswered
              ? 'Revealing...'
              : `Answer locked — waiting for ${partnerName}...`}
          </p>
        ) : partnerAnswered ? (
          <p className="text-sm text-[#F5CFA0]">
            ✨ {partnerName} already answered — your turn!
          </p>
        ) : (
          <p className="text-sm text-[#CCB4BE] font-light">
            {!isOnline && localPhase === 'p2'
              ? `${partnerName}: pick your answer!`
              : 'Both answer the same question — lock in secretly!'}
          </p>
        )}

        <button
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold rose-btn cursor-pointer ml-auto"
        >
          {revealed ? 'Next Question' : 'Skip'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </GameShell>
  );
};

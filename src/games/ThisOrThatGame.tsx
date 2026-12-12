import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, Shuffle, Sparkles } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';
import {
  THIS_OR_THAT_CATEGORIES,
  THIS_OR_THAT_QUESTIONS,
  ThisOrThatCategory,
} from '../data/thisOrThatQuestions';

interface ThisOrThatGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

export const ThisOrThatGame: React.FC<ThisOrThatGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, totState } = useRoom();

  const [localCategory, setLocalCategory] = useState<ThisOrThatCategory>('All');
  const [localOrder, setLocalOrder] = useState<number[]>(() =>
    THIS_OR_THAT_QUESTIONS.map((_, idx) => idx)
  );
  const [localIdx, setLocalIdx] = useState(0);
  const [localPick, setLocalPick] = useState<'A' | 'B' | null>(null);

  const isOnline = Boolean(isPaired && room && me && partner && totState);

  const currentQuestion = useMemo(() => {
    if (isOnline && totState) {
      const qIdx = totState.order[totState.questionIndex] ?? 0;
      return THIS_OR_THAT_QUESTIONS[qIdx] || THIS_OR_THAT_QUESTIONS[0];
    }
    const qIdx = localOrder[localIdx] ?? 0;
    return THIS_OR_THAT_QUESTIONS[qIdx] || THIS_OR_THAT_QUESTIONS[0];
  }, [isOnline, totState, localOrder, localIdx]);

  const activeCategory = isOnline && totState ? totState.category : localCategory;
  const totalInDeck = isOnline && totState ? totState.order.length : localOrder.length;
  const cardNumber = (isOnline && totState ? totState.questionIndex : localIdx) + 1;

  const handleCategoryChange = (cat: ThisOrThatCategory) => {
    if (isOnline) {
      socket?.emit('tot:category', { category: cat });
    } else {
      setLocalCategory(cat);
      const next = THIS_OR_THAT_QUESTIONS.map((q, idx) => ({ q, idx }))
        .filter(({ q }) => cat === 'All' || q.category === cat)
        .map(({ idx }) => idx);
      setLocalOrder(next);
      setLocalIdx(0);
      setLocalPick(null);
    }
  };

  const handleShuffle = () => {
    if (isOnline) {
      socket?.emit('tot:shuffle');
    } else {
      const copy = [...localOrder];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      setLocalOrder(copy);
      setLocalIdx(0);
      setLocalPick(null);
    }
  };

  const handleNext = () => {
    if (isOnline) {
      socket?.emit('tot:next');
    } else {
      setLocalIdx((prev) => (prev + 1) % localOrder.length);
      setLocalPick(null);
    }
  };

  const myAnswer = isOnline && me && totState ? totState.answers[me.id] : localPick;
  const partnerAnswer = isOnline && partner && totState ? totState.answers[partner.id] : null;
  const partnerAnswered =
    isOnline && partner && totState ? totState.answeredPlayerIds.includes(partner.id) : false;
  const revealed = isOnline && totState ? totState.revealed : false;
  const isMatch = revealed && myAnswer && partnerAnswer && myAnswer === partnerAnswer;
  const matchPercent =
    isOnline && totState && totState.totalAnswered > 0
      ? Math.round((totState.matches / totState.totalAnswered) * 100)
      : null;

  return (
    <GameShell
      title="This or That"
      subtitle={`${THIS_OR_THAT_QUESTIONS.length} couples questions — pick secretly and see how often your hearts agree.`}
      badge="Couples Edition · 110 Questions"
      accentGlow="from-[#F28B9C]/20 via-[#F5CFA0]/12 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      {/* Category filter pills */}
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {THIS_OR_THAT_CATEGORIES.map((cat) => (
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

      {/* Progress & Match bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 px-1">
        <span className="text-xs sm:text-sm text-[#CCB4BE]">
          Card <strong className="text-[#FFF7F9]">{cardNumber}</strong> of {totalInDeck} ·{' '}
          <span className="text-[#F5CFA0]">{currentQuestion.category}</span>
        </span>

        {isOnline && totState && (
          <span className="inline-flex items-center gap-1.5 glass-pill px-4 py-1.5 rounded-full text-xs sm:text-sm text-[#F9C6CF]">
            <Heart className="w-3.5 h-3.5 fill-[#F28B9C] text-[#F28B9C]" />
            {matchPercent !== null
              ? `${matchPercent}% Match (${totState.matches}/${totState.totalAnswered})`
              : 'Answer together to reveal your match %'}
          </span>
        )}
      </div>

      {/* Romantic Tarot-style This or That Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 relative mb-6">
        {(['A', 'B'] as const).map((side) => {
          const label = side === 'A' ? currentQuestion.optionA : currentQuestion.optionB;
          const emoji = side === 'A' ? currentQuestion.emojiA : currentQuestion.emojiB;
          const iPickedThis = myAnswer === side;
          const partnerPickedThis = revealed && partnerAnswer === side;

          return (
            <button
              key={side}
              disabled={isOnline && (Boolean(myAnswer) || revealed)}
              onClick={() => {
                if (isOnline) {
                  socket?.emit('tot:answer', { choice: side });
                } else {
                  setLocalPick(side);
                }
              }}
              className={`min-h-[225px] sm:min-h-[250px] rounded-[28px] glass-card p-7 flex flex-col items-center justify-center text-center gap-3.5 relative ${
                iPickedThis && partnerPickedThis
                  ? 'border-[#7CE3B0]/65 bg-[#7CE3B0]/12'
                  : iPickedThis
                  ? 'border-[#F5CFA0]/70 bg-[#F5CFA0]/12'
                  : partnerPickedThis
                  ? 'border-[#C8A2E8]/65 bg-[#C8A2E8]/12'
                  : ''
              } ${
                !isOnline || (!myAnswer && !revealed)
                  ? 'glass-card-interactive cursor-pointer'
                  : 'cursor-default'
              }`}
            >
              <span className="text-5xl select-none">{emoji}</span>
              <span className="font-display italic text-2xl sm:text-3xl font-semibold text-[#FFF7F9] leading-snug">
                {label}
              </span>

              <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                {iPickedThis && (
                  <span className="bg-[#F28B9C] text-[#1C0D16] text-xs font-semibold px-3.5 py-0.5 rounded-full">
                    {isOnline && me ? me.name : 'Your pick'}
                  </span>
                )}
                {partnerPickedThis && partner && (
                  <span className="glass-pill text-[#F5CFA0] text-xs font-semibold px-3.5 py-0.5 rounded-full">
                    {partner.name}
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {/* Floating OR emblem */}
        <div className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#1C101C] border border-[#F5CFA0]/55 text-[#F5CFA0] items-center justify-center font-display italic font-semibold text-base shadow-[0_0_24px_rgba(242,139,156,0.35)] pointer-events-none">
          or
        </div>
      </div>

      {/* Bottom control bar */}
      <div className="rounded-2xl glass-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
        {isOnline ? (
          revealed ? (
            <div className="flex items-center gap-2.5 text-sm sm:text-base text-[#FFF7F9]">
              <Sparkles className="w-4 h-4 text-[#F5CFA0] shrink-0" />
              <span>
                {isMatch
                  ? 'Same wavelength! You both chose the exact same one 💕'
                  : 'Opposites attract! Time to playfully debate this one ✨'}
              </span>
            </div>
          ) : myAnswer ? (
            <p className="text-sm text-[#CCB4BE]">
              Choice locked — waiting for {partner?.name} to pick...
            </p>
          ) : partnerAnswered ? (
            <p className="text-sm text-[#F5CFA0]">
              ✨ {partner?.name} already picked — your turn!
            </p>
          ) : (
            <p className="text-sm text-[#CCB4BE] font-light">
              Choose your side — neither sees the other’s answer until you both lock in.
            </p>
          )
        ) : (
          <p className="text-sm text-[#CCB4BE] font-light">
            {localPick
              ? 'Lovely choice! Ask your partner what they’d pick, then tap Next.'
              : 'Tap a card — or pair with a room code above to reveal answers simultaneously.'}
          </p>
        )}

        <button
          onClick={handleNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold rose-btn cursor-pointer ml-auto"
        >
          {revealed || !isOnline ? 'Next Question' : 'Skip'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </GameShell>
  );
};

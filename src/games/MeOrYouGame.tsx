import React, { useMemo, useState } from 'react';
import { ArrowRight, Heart, Shuffle, Sparkles, User } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';
import {
  ME_OR_YOU_CATEGORIES,
  ME_OR_YOU_QUESTIONS,
  MeOrYouCategory,
} from '../data/meOrYouQuestions';

interface MeOrYouGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

export const MeOrYouGame: React.FC<MeOrYouGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, meOrYouState, playerName } = useRoom();

  const [localCategory, setLocalCategory] = useState<MeOrYouCategory>('All');
  const [localOrder, setLocalOrder] = useState<number[]>(() => {
    const idxs = ME_OR_YOU_QUESTIONS.map((_, i) => i);
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idxs[i], idxs[j]] = [idxs[j], idxs[i]];
    }
    return idxs;
  });
  const [localIdx, setLocalIdx] = useState(0);
  const [localPick, setLocalPick] = useState<'me' | 'you' | null>(null);
  const [localPartnerPick, setLocalPartnerPick] = useState<'me' | 'you' | null>(null);
  const [localPhase, setLocalPhase] = useState<'p1' | 'p2' | 'revealed'>('p1');
  const [localMatches, setLocalMatches] = useState(0);
  const [localTotal, setLocalTotal] = useState(0);
  const [localAgreedOn, setLocalAgreedOn] = useState<'p1' | 'p2' | null>(null);

  const isOnline = Boolean(isPaired && room && me && partner && meOrYouState);
  const myName = me?.name || playerName.trim() || 'You';
  const partnerName = partner?.name || 'Partner';

  const currentQuestion = useMemo(() => {
    if (isOnline && meOrYouState) {
      const qIdx = meOrYouState.order[meOrYouState.questionIndex] ?? 0;
      return ME_OR_YOU_QUESTIONS[qIdx] || ME_OR_YOU_QUESTIONS[0];
    }
    const qIdx = localOrder[localIdx] ?? 0;
    return ME_OR_YOU_QUESTIONS[qIdx] || ME_OR_YOU_QUESTIONS[0];
  }, [isOnline, meOrYouState, localOrder, localIdx]);

  const activeCategory = isOnline && meOrYouState ? meOrYouState.category : localCategory;
  const totalInDeck = isOnline && meOrYouState ? meOrYouState.order.length : localOrder.length;
  const cardNumber = (isOnline && meOrYouState ? meOrYouState.questionIndex : localIdx) + 1;
  const revealed = isOnline && meOrYouState ? meOrYouState.revealed : localPhase === 'revealed';

  const myAnswer =
    isOnline && me && meOrYouState
      ? meOrYouState.answers[me.id]
      : localPhase === 'p1'
      ? null
      : localPick;
  const partnerAnswer =
    isOnline && partner && meOrYouState
      ? meOrYouState.answers[partner.id]
      : localPhase === 'revealed'
      ? localPartnerPick
      : null;
  const partnerAnswered =
    isOnline && partner && meOrYouState
      ? meOrYouState.answeredPlayerIds.includes(partner.id)
      : false;

  const agreedOnPlayerId =
    isOnline && meOrYouState ? meOrYouState.agreedOnPlayerId : null;
  const isAgree =
    revealed &&
    (isOnline
      ? Boolean(agreedOnPlayerId)
      : localAgreedOn !== null);

  const matchCount = isOnline && meOrYouState ? meOrYouState.matches : localMatches;
  const totalAnswered = isOnline && meOrYouState ? meOrYouState.totalAnswered : localTotal;
  const matchPct =
    totalAnswered > 0 ? Math.round((matchCount / totalAnswered) * 100) : null;

  const agreedName = (() => {
    if (!revealed || !isAgree) return null;
    if (isOnline && agreedOnPlayerId && me && partner) {
      return agreedOnPlayerId === me.id ? me.name : partner.name;
    }
    if (localAgreedOn === 'p1') return myName;
    if (localAgreedOn === 'p2') return partnerName;
    return null;
  })();

  const handleCategoryChange = (cat: MeOrYouCategory) => {
    if (isOnline) {
      socket?.emit('meyou:category', { category: cat });
      return;
    }
    setLocalCategory(cat);
    const next = ME_OR_YOU_QUESTIONS.map((q, idx) => ({ q, idx }))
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
    setLocalAgreedOn(null);
  };

  const handleShuffle = () => {
    if (isOnline) {
      socket?.emit('meyou:shuffle');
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
    setLocalAgreedOn(null);
  };

  const handleAnswer = (choice: 'me' | 'you') => {
    if (revealed) return;
    if (isOnline) {
      if (myAnswer) return;
      socket?.emit('meyou:answer', { choice });
      return;
    }
    if (localPhase === 'p1') {
      setLocalPick(choice);
      setLocalPhase('p2');
    } else if (localPhase === 'p2' && localPick) {
      setLocalPartnerPick(choice);
      // p1=me + p2=you => agree on p1
      // p1=you + p2=me => agree on p2
      let agreed: 'p1' | 'p2' | null = null;
      if (localPick === 'me' && choice === 'you') agreed = 'p1';
      else if (localPick === 'you' && choice === 'me') agreed = 'p2';
      setLocalAgreedOn(agreed);
      setLocalPhase('revealed');
      setLocalTotal((t) => t + 1);
      if (agreed) setLocalMatches((m) => m + 1);
    }
  };

  const handleNext = () => {
    if (isOnline) {
      socket?.emit('meyou:next');
      return;
    }
    setLocalIdx((prev) => (prev + 1) % localOrder.length);
    setLocalPick(null);
    setLocalPartnerPick(null);
    setLocalPhase('p1');
    setLocalAgreedOn(null);
  };

  const lockedOnline = Boolean(isOnline && myAnswer);

  // For reveal labels: map each player's me/you to a person name
  const resolvePickLabel = (
    pickerIsMe: boolean,
    pick: 'me' | 'you' | null | undefined
  ) => {
    if (!pick) return null;
    if (pickerIsMe) return pick === 'me' ? myName : partnerName;
    return pick === 'me' ? partnerName : myName;
  };

  return (
    <GameShell
      title="Me or You"
      subtitle="Who’s the better dancer? Pick Me or You secretly — see if you both pointed to the same person!"
      badge={`${ME_OR_YOU_QUESTIONS.length} Couple Questions`}
      accentGlow="from-[#F5CFA0]/22 via-[#F28B9C]/14 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {ME_OR_YOU_CATEGORIES.map((cat) => (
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
            ? `${matchPct}% Agreed (${matchCount}/${totalAnswered})`
            : 'Agree when you both pick the same person'}
        </span>
      </div>

      {!isOnline && localPhase === 'p2' && (
        <div className="rounded-2xl glass-card border-[#F5CFA0]/35 px-4 py-3 mb-4 text-center text-sm text-[#F5CFA0]">
          Pass the phone to {partnerName} — tap Me or You from your view!
        </div>
      )}

      <div className="rounded-[28px] glass-card p-6 sm:p-8 mb-5 text-center space-y-6">
        <div className="text-5xl">{currentQuestion.emoji}</div>
        <h2 className="font-display italic text-3xl sm:text-4xl text-rose-gradient leading-snug">
          {currentQuestion.question}
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 max-w-md mx-auto">
          {(['me', 'you'] as const).map((side) => {
            const iPicked = revealed
              ? myAnswer === side
              : lockedOnline && myAnswer === side;
            const partnerPicked = revealed && partnerAnswer === side;
            const disabled = revealed || lockedOnline;
            const sideName = side === 'me' ? myName : partnerName;

            return (
              <button
                key={side}
                type="button"
                disabled={disabled}
                onClick={() => handleAnswer(side)}
                className={`min-h-[140px] sm:min-h-[160px] rounded-[24px] border flex flex-col items-center justify-center gap-3 transition-all ${
                  iPicked && partnerPicked
                    ? 'bg-[#7CE3B0]/18 border-[#7CE3B0]/65'
                    : iPicked
                    ? 'bg-[#F5CFA0]/15 border-[#F5CFA0]/70'
                    : partnerPicked
                    ? 'bg-[#C8A2E8]/15 border-[#C8A2E8]/55'
                    : 'bg-[#FFF7F9]/[0.05] border-[#F9C6CF]/25'
                } ${
                  !disabled
                    ? 'glass-card-interactive cursor-pointer'
                    : 'cursor-default'
                }`}
              >
                <User
                  className={`w-8 h-8 ${
                    side === 'me' ? 'text-[#F5CFA0]' : 'text-[#F9C6CF]'
                  }`}
                />
                <span className="font-display italic text-3xl font-semibold text-[#FFF7F9]">
                  {side === 'me' ? 'Me' : 'You'}
                </span>
                <span className="text-xs sm:text-sm text-[#F5CFA0] font-medium px-2 truncate max-w-full">
                  {sideName}
                </span>
                {revealed && (
                  <div className="flex flex-wrap justify-center gap-1.5 px-2">
                    {iPicked && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F5CFA0] text-[#1A0B14] font-semibold">
                        {myName} → {resolvePickLabel(true, side)}
                      </span>
                    )}
                    {partnerPicked && (
                      <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full glass-pill text-[#E3CEF7] font-semibold">
                        {partnerName} → {resolvePickLabel(false, side)}
                      </span>
                    )}
                  </div>
                )}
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
              {isAgree && agreedName
                ? `You both picked ${agreedName}! 👑`
                : 'Split decision — time for a playful debate 😄'}
            </span>
          </div>
        ) : lockedOnline ? (
          <p className="text-sm text-[#CCB4BE]">
            {partnerAnswered
              ? 'Revealing...'
              : `Locked in — waiting for ${partnerName}...`}
          </p>
        ) : partnerAnswered ? (
          <p className="text-sm text-[#F5CFA0]">
            ✨ {partnerName} already picked — your turn!
          </p>
        ) : (
          <p className="text-sm text-[#CCB4BE] font-light">
            {!isOnline && localPhase === 'p2'
              ? `${partnerName}: choose Me or You from your perspective!`
              : 'Tap Me or You — answers stay secret until both lock in.'}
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

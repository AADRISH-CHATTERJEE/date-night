import React, { useState } from 'react';
import { RotateCcw, Skull, Sparkles, Trophy } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';

interface PoisonCakeGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

const CAKE_FLAVORS = [
  '🧁', '🍰', '🎂', '🍩',
  '🍓', '🍫', '🍮', '🍪',
  '🧁', '🍰', '🍩', '🎂',
  '🍪', '🍓', '🍮', '🍫',
];

export const PoisonCakeGame: React.FC<PoisonCakeGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, poisonState, playerName } = useRoom();

  // Local Pass & Play state
  const [localPhase, setLocalPhase] = useState<'p1-pick' | 'p2-pick' | 'playing' | 'finished'>('p1-pick');
  const [localPoisons, setLocalPoisons] = useState<{ p1: number | null; p2: number | null }>({
    p1: null,
    p2: null,
  });
  const [localEaten, setLocalEaten] = useState<Record<number, 'p1' | 'p2'>>({});
  const [localTurn, setLocalTurn] = useState<'p1' | 'p2'>('p1');
  const [localLoser, setLocalLoser] = useState<'p1' | 'p2' | null>(null);
  const [localHitSlice, setLocalHitSlice] = useState<number | null>(null);
  const [localScores, setLocalScores] = useState({ p1: 0, p2: 0 });
  const [passCurtain, setPassCurtain] = useState(false);

  const myName = me?.name || playerName.trim() || 'You';
  const partnerName = partner?.name || 'Partner';

  const resetLocal = () => {
    setLocalPhase('p1-pick');
    setLocalPoisons({ p1: null, p2: null });
    setLocalEaten({});
    setLocalTurn('p1');
    setLocalLoser(null);
    setLocalHitSlice(null);
    setPassCurtain(false);
  };

  // In a room but waiting for partner / game state — never show P1/P2
  if (room && me && !(isPaired && partner && poisonState)) {
    return (
      <GameShell
        title="Poison Cake"
        subtitle="Waiting for your partner so we can play with your real names."
        badge="Sweet Bluff"
        accentGlow="from-[#F28B9C]/22 via-[#E57399]/10 to-transparent"
        onOpenRoomModal={onOpenRoomModal}
      >
        <div className="rounded-[28px] glass-card p-8 text-center space-y-3">
          <p className="font-display italic text-3xl text-rose-gradient">{myName}</p>
          <p className="text-sm text-[#CCB4BE]">
            {partner
              ? 'Syncing the dessert tray…'
              : 'Share the room code — once they join, names replace Player 1 / Player 2 automatically.'}
          </p>
        </div>
      </GameShell>
    );
  }

  // ==================== ONLINE PAIRED VIEW ====================
  if (isPaired && room && me && partner && poisonState) {
    const myPoison = poisonState.pickedPoison[me.id];
    const partnerPicked = poisonState.poisonPickedPlayerIds.includes(partner.id);
    const iPicked = poisonState.poisonPickedPlayerIds.includes(me.id);
    const isMyTurn = poisonState.phase === 'playing' && poisonState.turnPlayerId === me.id;
    const iWon = poisonState.phase === 'finished' && poisonState.winnerId === me.id;

    const handleSliceClick = (idx: number) => {
      if (poisonState.phase === 'picking' && !iPicked) {
        socket?.emit('poison:pick', { sliceIndex: idx });
      } else if (poisonState.phase === 'playing' && isMyTurn && !(idx in poisonState.eatenSlices)) {
        socket?.emit('poison:eat', { sliceIndex: idx });
      }
    };

    return (
      <GameShell
        title="Poison Cake"
        subtitle="Each of you secretly poisons one dessert. Take turns tasting — don’t bite the forbidden one."
        badge="Sweet Bluff"
        accentGlow="from-[#F28B9C]/22 via-[#E57399]/10 to-transparent"
        onOpenRoomModal={onOpenRoomModal}
      >
        {/* Scoreboard */}
        <div className="grid grid-cols-2 gap-3.5 mb-5">
          {[me, partner].map((p) => {
            const active = poisonState.phase === 'playing' && poisonState.turnPlayerId === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-2xl glass-card px-5 py-4 flex items-center justify-between ${
                  active ? 'border-[#F5CFA0]/65 bg-[#F5CFA0]/10' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: p.avatarColor,
                      boxShadow: `0 0 10px ${p.avatarColor}`,
                    }}
                  />
                  <span className="font-medium text-sm sm:text-base text-[#FFF7F9]">
                    {p.name} {p.id === me.id ? '(You)' : ''}
                  </span>
                </div>
                <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
                  {poisonState.scores[p.id] ?? 0}
                </span>
              </div>
            );
          })}
        </div>

        {/* Status banner */}
        <div className="rounded-2xl glass-card px-5 py-4 mb-5 flex flex-wrap items-center justify-between gap-3">
          {poisonState.phase === 'picking' && (
            <div className="flex items-center gap-2.5 text-[#F9C6CF]">
              <Skull className="w-4 h-4 text-[#F28B9C] shrink-0" />
              <p className="text-sm sm:text-base">
                {!iPicked
                  ? 'Tap any dessert below to secretly poison it.'
                  : partnerPicked
                  ? 'Both locked in! Beginning...'
                  : `Poison hidden. Waiting for ${partner.name} to choose theirs...`}
              </p>
            </div>
          )}

          {poisonState.phase === 'playing' && (
            <div className="flex items-center gap-2.5 text-[#FFF7F9]">
              <Sparkles className="w-4 h-4 text-[#F5CFA0] shrink-0" />
              <p className="text-sm sm:text-base">
                {isMyTurn
                  ? 'Your turn — choose a safe treat to taste.'
                  : `${partner.name} is nervously choosing a treat...`}
              </p>
            </div>
          )}

          {poisonState.phase === 'finished' && (
            <div className="w-full flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Trophy className="w-5 h-5 text-[#F5CFA0] shrink-0" />
                <p className="font-display italic text-xl sm:text-2xl text-[#FFF7F9]">
                  {iWon
                    ? `You win! ${partner.name} bit the poisoned treat 💀`
                    : `Oh no! You bit the poisoned treat — ${partner.name} wins 💀`}
                </p>
              </div>
              <button
                onClick={() => socket?.emit('poison:rematch')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold rose-btn cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* 4x4 Velvet Dessert Tray */}
        <div className="rounded-[28px] glass-card p-5 sm:p-7">
          <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-lg mx-auto">
            {CAKE_FLAVORS.map((emoji, idx) => {
              const eatenBy = poisonState.eatenSlices[idx];
              const isEaten = Boolean(eatenBy);
              const isMySecret = myPoison === idx;
              const isRevealedPoison =
                poisonState.phase === 'finished' &&
                Object.values(poisonState.pickedPoison).includes(idx);
              const isHit = poisonState.poisonedSliceHit === idx;

              const clickable =
                (poisonState.phase === 'picking' && !iPicked) ||
                (poisonState.phase === 'playing' && isMyTurn && !isEaten);

              return (
                <button
                  key={idx}
                  disabled={!clickable}
                  onClick={() => handleSliceClick(idx)}
                  className={`aspect-square rounded-2xl border flex flex-col items-center justify-center relative transition-all ${
                    isHit
                      ? 'bg-[#E84A6F]/35 border-[#F28B9C] animate-wiggle'
                      : isRevealedPoison
                      ? 'bg-[#C8A2E8]/25 border-[#C8A2E8]/60'
                      : isEaten
                      ? 'bg-[#FFF7F9]/[0.02] border-[#FFF7F9]/10 opacity-35'
                      : isMySecret
                      ? 'bg-[#F28B9C]/20 border-[#F28B9C]/65'
                      : 'bg-[#FFF7F9]/[0.06] border-[#F9C6CF]/20'
                  } ${
                    clickable
                      ? 'hover:bg-[#FFF7F9]/12 hover:border-[#F5CFA0]/55 hover:-translate-y-1 cursor-pointer'
                      : 'cursor-default'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl select-none">
                    {isHit ? '💀' : isEaten ? '🍽️' : emoji}
                  </span>
                  {isMySecret && poisonState.phase !== 'finished' && (
                    <span className="absolute top-1.5 right-1.5 text-[9px] uppercase tracking-wider font-semibold bg-[#F28B9C] text-[#1A0B14] px-1.5 py-0.5 rounded-full">
                      Mine
                    </span>
                  )}
                  {isRevealedPoison && !isHit && (
                    <span className="absolute top-1.5 right-1.5 text-xs" title="Poisoned">
                      ☠️
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </GameShell>
    );
  }

  // ==================== LOCAL PASS & PLAY VIEW ====================
  const handleLocalClick = (idx: number) => {
    if (localPhase === 'p1-pick') {
      setLocalPoisons((prev) => ({ ...prev, p1: idx }));
      setPassCurtain(true);
      setLocalPhase('p2-pick');
    } else if (localPhase === 'p2-pick') {
      setLocalPoisons((prev) => ({ ...prev, p2: idx }));
      setLocalPhase('playing');
      setLocalTurn('p1');
    } else if (localPhase === 'playing' && !(idx in localEaten)) {
      const nextEaten = { ...localEaten, [idx]: localTurn };
      setLocalEaten(nextEaten);
      if (idx === localPoisons.p1 || idx === localPoisons.p2) {
        setLocalPhase('finished');
        setLocalLoser(localTurn);
        setLocalHitSlice(idx);
        const winner = localTurn === 'p1' ? 'p2' : 'p1';
        setLocalScores((prev) => ({ ...prev, [winner]: prev[winner] + 1 }));
      } else {
        setLocalTurn(localTurn === 'p1' ? 'p2' : 'p1');
      }
    }
  };

  return (
    <GameShell
      title="Poison Cake"
      subtitle="Pass & Play mode — or connect with a room code above to play from anywhere."
      badge="Sweet Bluff"
      accentGlow="from-[#F28B9C]/22 via-[#E57399]/10 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      <div className="grid grid-cols-2 gap-3.5 mb-5">
        {(['p1', 'p2'] as const).map((key) => {
          const label = key === 'p1' ? myName : partnerName;
          return (
            <div
              key={key}
              className={`rounded-2xl glass-card px-5 py-4 flex items-center justify-between ${
                localPhase === 'playing' && localTurn === key
                  ? 'border-[#F5CFA0]/65 bg-[#F5CFA0]/10'
                  : ''
              }`}
            >
              <span className="font-medium text-[#FFF7F9] truncate">{label}</span>
              <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
                {localScores[key]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl glass-card px-5 py-4 mb-5 flex flex-wrap items-center justify-between gap-3 text-sm sm:text-base">
        {localPhase === 'p1-pick' && (
          <p className="text-[#F9C6CF]">
            <strong className="text-[#FFF7F9]">{myName}:</strong> Secretly tap one dessert to poison
            it (no peeking!).
          </p>
        )}
        {localPhase === 'p2-pick' && !passCurtain && (
          <p className="text-[#F9C6CF]">
            <strong className="text-[#FFF7F9]">{partnerName}:</strong> Secretly tap one dessert to
            poison it!
          </p>
        )}
        {localPhase === 'playing' && (
          <p className="text-[#FFF7F9]">
            <strong className="text-[#F5CFA0]">
              {localTurn === 'p1' ? myName : partnerName}’s turn
            </strong>{' '}
            — pick a treat to taste.
          </p>
        )}
        {localPhase === 'finished' && (
          <div className="w-full flex flex-wrap items-center justify-between gap-3">
            <p className="font-display italic text-xl sm:text-2xl text-[#FFF7F9]">
              💀 {localLoser === 'p1' ? myName : partnerName} bit the poisoned treat!{' '}
              {localLoser === 'p1' ? partnerName : myName} wins!
            </p>
            <button
              onClick={resetLocal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold rose-btn cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        )}
      </div>

      {passCurtain ? (
        <div className="rounded-[28px] glass-card p-10 text-center space-y-4">
          <div className="text-4xl">🙈</div>
          <h3 className="font-display italic text-3xl text-rose-gradient">
            Pass the screen to {partnerName}
          </h3>
          <p className="text-sm text-[#CCB4BE]">
            {myName}’s secret is safely hidden. Tap below when {partnerName} is ready.
          </p>
          <button
            onClick={() => setPassCurtain(false)}
            className="px-7 py-3 rounded-full font-semibold text-sm rose-btn cursor-pointer"
          >
            I’m {partnerName} — Ready
          </button>
        </div>
      ) : (
        <div className="rounded-[28px] glass-card p-5 sm:p-7">
          <div className="grid grid-cols-4 gap-3 sm:gap-4 max-w-lg mx-auto">
            {CAKE_FLAVORS.map((emoji, idx) => {
              const isEaten = idx in localEaten;
              const isRevealedPoison =
                localPhase === 'finished' && (idx === localPoisons.p1 || idx === localPoisons.p2);
              const isHit = localHitSlice === idx;
              const clickable =
                localPhase === 'p1-pick' ||
                localPhase === 'p2-pick' ||
                (localPhase === 'playing' && !isEaten);

              return (
                <button
                  key={idx}
                  disabled={!clickable}
                  onClick={() => handleLocalClick(idx)}
                  className={`aspect-square rounded-2xl border flex items-center justify-center relative transition-all ${
                    isHit
                      ? 'bg-[#E84A6F]/35 border-[#F28B9C] animate-wiggle'
                      : isRevealedPoison
                      ? 'bg-[#C8A2E8]/25 border-[#C8A2E8]/60'
                      : isEaten
                      ? 'bg-[#FFF7F9]/[0.02] border-[#FFF7F9]/10 opacity-35'
                      : 'bg-[#FFF7F9]/[0.06] border-[#F9C6CF]/20'
                  } ${
                    clickable
                      ? 'hover:bg-[#FFF7F9]/12 hover:border-[#F5CFA0]/55 hover:-translate-y-1 cursor-pointer'
                      : 'cursor-default'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl select-none">
                    {isHit ? '💀' : isEaten ? '🍽️' : emoji}
                  </span>
                  {isRevealedPoison && !isHit && (
                    <span className="absolute top-1.5 right-1.5 text-xs">☠️</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </GameShell>
  );
};

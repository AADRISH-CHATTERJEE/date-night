import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Check, Lock, RotateCcw, Sparkles, Trophy, Unlock } from 'lucide-react';
import { useRoom } from '../context/RoomContext';
import { GameShell } from '../components/GameShell';

interface GuessPinGameProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

interface ClueEntry {
  pairIndex: number;
  guess: string;
  result: 'correct' | 'higher' | 'lower';
}

const PlayerClueSection: React.FC<{
  title: string;
  pairCount: number;
  entries: ClueEntry[];
  accentBorder: string;
}> = ({ title, pairCount, entries, accentBorder }) => {
  // Entries are stored newest-first; reverse to get chronological try numbers
  const chronological = [...entries].reverse();

  return (
    <div className={`rounded-[24px] glass-card p-5 border ${accentBorder}`}>
      <h3 className="text-xs uppercase tracking-[0.2em] text-[#F5CFA0] mb-4">{title}</h3>
      <div className="space-y-3">
        {Array.from({ length: pairCount }).map((_, pairIdx) => {
          const pairEntries = chronological.filter((e) => e.pairIndex === pairIdx);
          return (
            <div
              key={pairIdx}
              className="rounded-2xl bg-[#120B12]/50 border border-[#F9C6CF]/15 p-3.5"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#F9C6CF] font-medium">
                  Pair {pairIdx + 1}
                </span>
                <span className="text-[11px] text-[#CCB4BE]/65">
                  {pairEntries.length} {pairEntries.length === 1 ? 'try' : 'tries'}
                </span>
              </div>

              {pairEntries.length === 0 ? (
                <p className="text-xs text-[#CCB4BE]/45 font-light">No guesses yet</p>
              ) : (
                <div className="space-y-1.5">
                  {pairEntries.map((h, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-xs ${
                        h.result === 'correct'
                          ? 'bg-[#7CE3B0]/18 border border-[#7CE3B0]/40 text-[#7CE3B0]'
                          : 'bg-[#FFF7F9]/[0.05] text-[#FFF7F9]'
                      }`}
                    >
                      <span className="text-[#CCB4BE]/75">Try #{idx + 1}</span>
                      <strong className="tracking-[0.2em] text-sm">{h.guess}</strong>
                      {h.result === 'correct' && (
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <Check className="w-3.5 h-3.5" /> Cracked
                        </span>
                      )}
                      {h.result === 'higher' && (
                        <span className="inline-flex items-center gap-0.5 text-[#F5CFA0] font-medium">
                          <ArrowUp className="w-3.5 h-3.5" /> Higher
                        </span>
                      )}
                      {h.result === 'lower' && (
                        <span className="inline-flex items-center gap-0.5 text-[#F9C6CF] font-medium">
                          <ArrowDown className="w-3.5 h-3.5" /> Lower
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const GuessPinGame: React.FC<GuessPinGameProps> = ({ onOpenRoomModal }) => {
  const { socket, room, me, partner, isPaired, pinState, playerName } = useRoom();

  const [secretInput, setSecretInput] = useState('');
  const [selectedPairIdx, setSelectedPairIdx] = useState(0);
  const [pairGuessInput, setPairGuessInput] = useState('');

  // Local Pass & Play fallback when not paired online
  const [localLength, setLocalLength] = useState<4 | 6>(4);
  const [localPhase, setLocalPhase] = useState<'p1-set' | 'p2-set' | 'playing' | 'finished'>('p1-set');
  const [localSecrets, setLocalSecrets] = useState<{ p1: string; p2: string }>({ p1: '', p2: '' });
  const [localTurn, setLocalTurn] = useState<'p1' | 'p2'>('p1');
  const [localCracked, setLocalCracked] = useState<{ p1: (string | null)[]; p2: (string | null)[] }>({
    p1: [null, null],
    p2: [null, null],
  });
  const [localHistory, setLocalHistory] = useState<{
    p1: { pairIndex: number; guess: string; result: 'correct' | 'higher' | 'lower' }[];
    p2: { pairIndex: number; guess: string; result: 'correct' | 'higher' | 'lower' }[];
  }>({ p1: [], p2: [] });
  const [localWinner, setLocalWinner] = useState<'p1' | 'p2' | null>(null);

  const isOnline = Boolean(isPaired && room && me && partner && pinState);
  const myName = me?.name || playerName.trim() || 'You';
  const partnerName = partner?.name || 'Partner';

  // Auto-select the first uncracked pair whenever cracked pairs update
  const onlineMyCracked = isOnline && me && pinState ? pinState.crackedPairs[me.id] || [] : [];
  useEffect(() => {
    if (!isOnline) return;
    const firstOpen = onlineMyCracked.findIndex((slot) => slot === null);
    if (firstOpen !== -1) setSelectedPairIdx(firstOpen);
  }, [isOnline, JSON.stringify(onlineMyCracked)]);

  // In a room but waiting for partner / pin state — never show P1/P2
  if (room && me && !isOnline) {
    return (
      <GameShell
        title="Guess the PIN"
        subtitle="Waiting for your partner so we can play with your real names."
        badge="PIN Duel"
        accentGlow="from-[#F5CFA0]/22 via-[#F28B9C]/12 to-transparent"
        onOpenRoomModal={onOpenRoomModal}
      >
        <div className="rounded-[28px] glass-card p-8 text-center space-y-3">
          <p className="font-display italic text-3xl text-rose-gradient">{myName}</p>
          <p className="text-sm text-[#CCB4BE]">
            {partner
              ? 'Syncing PIN duel…'
              : 'Share the room code — once they join, names replace Player 1 / Player 2 automatically.'}
          </p>
        </div>
      </GameShell>
    );
  }

  // ==================== ONLINE PAIRED VIEW ====================
  if (isOnline && pinState && me && partner) {
    const pairCount = pinState.pinLength / 2;
    const iReady = pinState.readyPlayerIds.includes(me.id);
    const partnerReady = pinState.readyPlayerIds.includes(partner.id);
    const isMyTurn = pinState.phase === 'playing' && pinState.turnPlayerId === me.id;
    const myCracked = pinState.crackedPairs[me.id] || Array(pairCount).fill(null);
    const partnerCracked = pinState.crackedPairs[partner.id] || Array(pairCount).fill(null);
    const myHistory = pinState.guessHistory[me.id] || [];

    const handleSetSecret = (e: React.FormEvent) => {
      e.preventDefault();
      const clean = secretInput.replace(/\D/g, '');
      if (clean.length !== pinState.pinLength) return;
      socket?.emit('pin:set-secret', { pin: clean });
      setSecretInput('');
    };

    const handleGuessPair = (e: React.FormEvent) => {
      e.preventDefault();
      const clean = pairGuessInput.replace(/\D/g, '');
      if (clean.length !== 2 || !isMyTurn) return;
      socket?.emit('pin:guess-pair', { pairIndex: selectedPairIdx, guess: clean });
      setPairGuessInput('');
    };

    return (
      <GameShell
        title="Guess the PIN"
        subtitle="Set a secret 4 or 6-digit PIN. Take turns guessing each 2-digit pair — cracked pairs stay unlocked!"
        badge={`${pinState.pinLength}-Digit PIN · Pairs`}
        accentGlow="from-[#F5CFA0]/22 via-[#F28B9C]/12 to-transparent"
        onOpenRoomModal={onOpenRoomModal}
      >
        {/* Scoreboard */}
        <div className="grid grid-cols-2 gap-3.5 mb-5">
          {[me, partner].map((p) => {
            const active = pinState.phase === 'playing' && pinState.turnPlayerId === p.id;
            return (
              <div
                key={p.id}
                className={`rounded-2xl glass-card px-4 sm:px-5 py-3.5 flex items-center justify-between ${
                  active ? 'border-[#F5CFA0]/65 bg-[#F5CFA0]/10' : ''
                }`}
              >
                <span className="font-medium text-sm sm:text-base text-[#FFF7F9] truncate">
                  {p.name} {p.id === me.id ? '(You)' : ''}
                </span>
                <span className="font-display italic font-semibold text-2xl text-[#F5CFA0]">
                  {pinState.scores[p.id] ?? 0}
                </span>
              </div>
            );
          })}
        </div>

        {/* PHASE 1: SETUP */}
        {pinState.phase === 'setup' && (
          <div className="rounded-[28px] glass-card p-6 sm:p-8 text-center space-y-6">
            {/* 4-digit / 6-digit toggle */}
            <div className="inline-flex items-center gap-1.5 bg-[#120B12]/65 p-1.5 rounded-full border border-[#F9C6CF]/20">
              {([4, 6] as const).map((len) => (
                <button
                  key={len}
                  type="button"
                  onClick={() => socket?.emit('pin:set-length', { pinLength: len })}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    pinState.pinLength === len
                      ? 'rose-btn font-semibold'
                      : 'text-[#CCB4BE] hover:text-[#FFF7F9]'
                  }`}
                >
                  {len}-Digit ({len / 2} Pairs)
                </button>
              ))}
            </div>

            {iReady ? (
              <div className="space-y-3 py-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#7CE3B0]/15 border border-[#7CE3B0]/40 text-[#7CE3B0] text-sm font-medium">
                  <Lock className="w-4 h-4" />
                  Your secret PIN is locked
                </div>
                <p className="text-sm text-[#CCB4BE]">
                  {partnerReady
                    ? 'Both locked in! Starting...'
                    : `Waiting for ${partner.name} to set their ${pinState.pinLength}-digit PIN...`}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSetSecret} className="max-w-xs mx-auto space-y-4">
                <h2 className="font-display italic text-3xl text-rose-gradient">
                  Set your secret {pinState.pinLength}-digit PIN
                </h2>
                <p className="text-xs sm:text-sm text-[#CCB4BE] font-light">
                  Pick a meaningful date, lucky number, or total mystery!
                </p>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={pinState.pinLength}
                  value={secretInput}
                  onChange={(e) =>
                    setSecretInput(e.target.value.replace(/\D/g, '').slice(0, pinState.pinLength))
                  }
                  placeholder={'•'.repeat(pinState.pinLength)}
                  autoFocus
                  className="w-full px-4 py-3.5 rounded-2xl romantic-input text-2xl text-center tracking-[0.4em] text-[#F5CFA0]"
                />
                <button
                  type="submit"
                  disabled={secretInput.length !== pinState.pinLength}
                  className="w-full py-3.5 rounded-full font-semibold text-sm sm:text-base rose-btn cursor-pointer"
                >
                  Lock In Secret PIN
                </button>
              </form>
            )}
          </div>
        )}

        {/* PHASE 2: PLAYING */}
        {pinState.phase === 'playing' && (
          <div className="space-y-5">
            {/* Turn banner */}
            <div className="rounded-2xl glass-card px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-sm sm:text-base">
                <Sparkles className="w-4 h-4 text-[#F5CFA0] shrink-0" />
                <span>
                  {isMyTurn
                    ? `Your turn! Guess a 2-digit pair of ${partner.name}’s PIN.`
                    : `${partner.name} is guessing a pair of your PIN...`}
                </span>
              </div>
              <span className="text-xs text-[#CCB4BE] shrink-0">
                Partner cracked: {partnerCracked.filter(Boolean).length}/{pairCount}
              </span>
            </div>

            {/* Partner's PIN Pair Slots (cracked pairs stay selected/highlighted!) */}
            <div className="rounded-[28px] glass-card p-6 sm:p-8 text-center space-y-6">
              <p className="text-xs uppercase tracking-[0.22em] text-[#F5CFA0]">
                {partner.name}’s Secret PIN — Tap a pair to target
              </p>

              <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
                {myCracked.map((val, idx) => {
                  const isCracked = val !== null;
                  const isSelected = !isCracked && selectedPairIdx === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isCracked}
                      onClick={() => setSelectedPairIdx(idx)}
                      className={`w-24 sm:w-28 py-4 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                        isCracked
                          ? 'bg-[#7CE3B0]/18 border-[#7CE3B0]/65 text-[#7CE3B0] shadow-[0_0_24px_rgba(124,227,176,0.22)] cursor-default'
                          : isSelected
                          ? 'bg-[#F5CFA0]/18 border-[#F5CFA0] text-[#FFF7F9] scale-105 cursor-pointer'
                          : 'bg-[#FFF7F9]/[0.05] border-[#F9C6CF]/25 text-[#CCB4BE] hover:border-[#F5CFA0]/60 cursor-pointer'
                      }`}
                    >
                      <span className="text-[10px] uppercase tracking-[0.2em] flex items-center gap-1">
                        {isCracked ? (
                          <>
                            <Unlock className="w-3 h-3" /> Cracked
                          </>
                        ) : (
                          `Pair ${idx + 1}`
                        )}
                      </span>
                      <span className="font-sans text-2xl sm:text-3xl font-semibold tracking-[0.2em]">
                        {isCracked ? val : '••'}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* 2-digit pair guess form */}
              <form
                onSubmit={handleGuessPair}
                className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto pt-1"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={2}
                  disabled={!isMyTurn}
                  value={pairGuessInput}
                  onChange={(e) =>
                    setPairGuessInput(e.target.value.replace(/\D/g, '').slice(0, 2))
                  }
                  placeholder="00–99"
                  className="w-full sm:w-36 px-4 py-3.5 rounded-full romantic-input text-xl text-center font-semibold tracking-[0.25em] text-[#F5CFA0]"
                />
                <button
                  type="submit"
                  disabled={!isMyTurn || pairGuessInput.length !== 2}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
                >
                  Guess Pair {selectedPairIdx + 1}
                </button>
              </form>
            </div>

            {/* Separate Clue Sections for Both Players, organized by Pair & Try */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <PlayerClueSection
                title={`${me.name}’s Guesses (You)`}
                pairCount={pairCount}
                entries={myHistory}
                accentBorder="border-[#F5CFA0]/25"
              />
              <PlayerClueSection
                title={`${partner.name}’s Guesses`}
                pairCount={pairCount}
                entries={pinState.guessHistory[partner.id] || []}
                accentBorder="border-[#C8A2E8]/25"
              />
            </div>
          </div>
        )}

        {/* PHASE 3: FINISHED */}
        {pinState.phase === 'finished' && (
          <div className="rounded-[28px] glass-card p-8 text-center space-y-5">
            <Trophy className="w-10 h-10 text-[#F5CFA0] mx-auto" />
            <h2 className="font-display italic text-4xl text-rose-gradient">
              {pinState.winnerId === me.id
                ? `You cracked ${partner.name}’s PIN! 🔓`
                : `${partner.name} cracked your PIN! 🔓`}
            </h2>
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
              {[me, partner].map((p) => (
                <div
                  key={p.id}
                  className="rounded-2xl bg-[#FFF7F9]/[0.05] border border-[#F5CFA0]/30 p-4"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-[#CCB4BE] mb-1">
                    {p.name}’s PIN
                  </p>
                  <p className="font-sans text-2xl font-semibold tracking-[0.25em] text-[#F5CFA0]">
                    {pinState.revealedSecrets[p.id] || '••••'}
                  </p>
                </div>
              ))}
            </div>
            <button
              onClick={() => socket?.emit('pin:rematch')}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
          </div>
        )}
      </GameShell>
    );
  }

  // ==================== LOCAL PASS & PLAY FALLBACK ====================
  const localPairCount = localLength / 2;

  const resetLocal = (nextLen: 4 | 6 = localLength) => {
    setLocalLength(nextLen);
    setLocalPhase('p1-set');
    setLocalSecrets({ p1: '', p2: '' });
    setLocalTurn('p1');
    setLocalCracked({
      p1: Array(nextLen / 2).fill(null),
      p2: Array(nextLen / 2).fill(null),
    });
    setLocalHistory({ p1: [], p2: [] });
    setLocalWinner(null);
    setSecretInput('');
    setPairGuessInput('');
    setSelectedPairIdx(0);
  };

  const handleLocalSetSecret = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = secretInput.replace(/\D/g, '');
    if (clean.length !== localLength) return;
    if (localPhase === 'p1-set') {
      setLocalSecrets((prev) => ({ ...prev, p1: clean }));
      setSecretInput('');
      setLocalPhase('p2-set');
    } else if (localPhase === 'p2-set') {
      setLocalSecrets((prev) => ({ ...prev, p2: clean }));
      setSecretInput('');
      setLocalPhase('playing');
    }
  };

  const handleLocalGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pairGuessInput.replace(/\D/g, '');
    if (clean.length !== 2) return;
    const other = localTurn === 'p1' ? 'p2' : 'p1';
    const targetSecret = localSecrets[other];
    const targetPair = targetSecret.slice(selectedPairIdx * 2, selectedPairIdx * 2 + 2);
    const result: 'correct' | 'higher' | 'lower' =
      clean === targetPair ? 'correct' : Number(clean) < Number(targetPair) ? 'higher' : 'lower';

    setLocalHistory((prev) => ({
      ...prev,
      [localTurn]: [{ pairIndex: selectedPairIdx, guess: clean, result }, ...prev[localTurn]],
    }));

    if (result === 'correct') {
      const updated = [...localCracked[localTurn]];
      updated[selectedPairIdx] = targetPair;
      setLocalCracked((prev) => ({ ...prev, [localTurn]: updated }));
      if (updated.every((s) => s !== null)) {
        setLocalWinner(localTurn);
        setLocalPhase('finished');
        setPairGuessInput('');
        return;
      }
    }

    setPairGuessInput('');
    const nextTurn = other;
    setLocalTurn(nextTurn);
    const nextOpen = localCracked[nextTurn].findIndex((s) => s === null);
    if (nextOpen !== -1) setSelectedPairIdx(nextOpen);
  };

  return (
    <GameShell
      title="Guess the PIN"
      subtitle="Pass & Play mode — or pair with a room code above to play across two phones!"
      badge={`${localLength}-Digit PIN · Pairs`}
      accentGlow="from-[#F5CFA0]/22 via-[#F28B9C]/12 to-transparent"
      onOpenRoomModal={onOpenRoomModal}
    >
      {(localPhase === 'p1-set' || localPhase === 'p2-set') && (
        <div className="rounded-[28px] glass-card p-6 sm:p-8 text-center space-y-6">
          <div className="inline-flex items-center gap-1.5 bg-[#120B12]/65 p-1.5 rounded-full border border-[#F9C6CF]/20">
            {([4, 6] as const).map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => resetLocal(len)}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium cursor-pointer ${
                  localLength === len ? 'rose-btn font-semibold' : 'text-[#CCB4BE]'
                }`}
              >
                {len}-Digit ({len / 2} Pairs)
              </button>
            ))}
          </div>

          <form onSubmit={handleLocalSetSecret} className="max-w-xs mx-auto space-y-4">
            <h2 className="font-display italic text-3xl text-rose-gradient">
              {localPhase === 'p1-set' ? myName : partnerName}: Set your {localLength}-digit PIN
            </h2>
            <input
              type="password"
              inputMode="numeric"
              maxLength={localLength}
              value={secretInput}
              onChange={(e) =>
                setSecretInput(e.target.value.replace(/\D/g, '').slice(0, localLength))
              }
              placeholder={'•'.repeat(localLength)}
              autoFocus
              className="w-full px-4 py-3.5 rounded-2xl romantic-input text-2xl text-center tracking-[0.4em] text-[#F5CFA0]"
            />
            <button
              type="submit"
              disabled={secretInput.length !== localLength}
              className="w-full py-3.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              Lock In PIN
            </button>
          </form>
        </div>
      )}

      {localPhase === 'playing' && (
        <div className="rounded-[28px] glass-card p-6 sm:p-8 text-center space-y-6">
          <p className="text-sm text-[#F5CFA0]">
            <strong>{localTurn === 'p1' ? myName : partnerName}’s turn</strong> — guess a 2-digit
            pair!
          </p>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            {localCracked[localTurn].map((val, idx) => {
              const isCracked = val !== null;
              const isSelected = !isCracked && selectedPairIdx === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isCracked}
                  onClick={() => setSelectedPairIdx(idx)}
                  className={`w-24 py-4 rounded-2xl border flex flex-col items-center gap-1 ${
                    isCracked
                      ? 'bg-[#7CE3B0]/18 border-[#7CE3B0]/65 text-[#7CE3B0]'
                      : isSelected
                      ? 'bg-[#F5CFA0]/18 border-[#F5CFA0] text-[#FFF7F9]'
                      : 'bg-[#FFF7F9]/[0.05] border-[#F9C6CF]/25 text-[#CCB4BE]'
                  }`}
                >
                  <span className="text-[10px] uppercase tracking-[0.2em]">
                    {isCracked ? 'Cracked' : `Pair ${idx + 1}`}
                  </span>
                  <span className="text-2xl font-semibold tracking-[0.2em]">
                    {isCracked ? val : '••'}
                  </span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleLocalGuess}
            className="flex flex-col sm:flex-row items-center justify-center gap-3 max-w-sm mx-auto"
          >
            <input
              type="text"
              inputMode="numeric"
              maxLength={2}
              value={pairGuessInput}
              onChange={(e) => setPairGuessInput(e.target.value.replace(/\D/g, '').slice(0, 2))}
              placeholder="00–99"
              className="w-full sm:w-36 px-4 py-3.5 rounded-full romantic-input text-xl text-center tracking-[0.25em] text-[#F5CFA0]"
            />
            <button
              type="submit"
              disabled={pairGuessInput.length !== 2}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              Guess Pair {selectedPairIdx + 1}
            </button>
          </form>
        </div>
      )}

      {localPhase === 'playing' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          <PlayerClueSection
            title={`${myName}’s Guesses`}
            pairCount={localPairCount}
            entries={localHistory.p1}
            accentBorder="border-[#F5CFA0]/25"
          />
          <PlayerClueSection
            title={`${partnerName}’s Guesses`}
            pairCount={localPairCount}
            entries={localHistory.p2}
            accentBorder="border-[#C8A2E8]/25"
          />
        </div>
      )}

      {localPhase === 'finished' && (
        <div className="rounded-[28px] glass-card p-8 text-center space-y-5">
          <Trophy className="w-10 h-10 text-[#F5CFA0] mx-auto" />
          <h2 className="font-display italic text-4xl text-rose-gradient">
            {localWinner === 'p1' ? myName : partnerName} cracked the PIN! 🔓
          </h2>
          <p className="text-sm text-[#CCB4BE]">
            {myName}: <strong className="text-[#F5CFA0]">{localSecrets.p1}</strong> · {partnerName}:{' '}
            <strong className="text-[#F5CFA0]">{localSecrets.p2}</strong>
          </p>
          <button
            onClick={() => resetLocal(localLength)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full font-semibold text-sm rose-btn cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </button>
        </div>
      )}
    </GameShell>
  );
};

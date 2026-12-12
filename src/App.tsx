import React, { useState } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { RoomProvider, useRoom } from './context/RoomContext';
import { Navbar } from './components/Navbar';
import { RoomModal } from './components/RoomModal';
import { EnvelopeHome } from './components/EnvelopeHome';
import { FloatingHearts } from './components/FloatingHearts';
import {
  GuessPinIllustration,
  JinxIllustration,
  MeOrYouIllustration,
  PoisonCakeIllustration,
  ScribbleIllustration,
  ThisOrThatIllustration,
  TriviaIllustration,
} from './components/GameIllustrations';
import { PoisonCakeGame } from './games/PoisonCakeGame';
import { ScribbleGame } from './games/ScribbleGame';
import { JinxGame } from './games/JinxGame';
import { ThisOrThatGame } from './games/ThisOrThatGame';
import { GuessPinGame } from './games/GuessPinGame';
import { TriviaGame } from './games/TriviaGame';
import { MeOrYouGame } from './games/MeOrYouGame';
import { GameId } from './types/game';
import { THIS_OR_THAT_QUESTIONS } from './data/thisOrThatQuestions';
import { TRIVIA_QUESTIONS } from './data/triviaQuestions';
import { ME_OR_YOU_QUESTIONS } from './data/meOrYouQuestions';

interface GameCardMeta {
  id: GameId;
  title: string;
  tag: string;
  description: string;
  glowGradient: string;
  illustration: React.ReactNode;
}

const GAMES: GameCardMeta[] = [
  {
    id: 'poison-cake',
    title: 'Poison Cake',
    tag: 'Sweet Bluff',
    description: 'Secretly poison one dessert each. Take turns tasting — try not to pick the forbidden slice.',
    glowGradient: 'from-[#F28B9C]/20 via-[#E57399]/8 to-transparent',
    illustration: <PoisonCakeIllustration className="w-36 h-28" />,
  },
  {
    id: 'scribble',
    title: 'Scribble',
    tag: 'Live Sketch',
    description: 'Sketch a secret prompt on a shared canvas while your partner guesses before the timer fades.',
    glowGradient: 'from-[#F5CFA0]/20 via-[#F28B9C]/8 to-transparent',
    illustration: <ScribbleIllustration className="w-36 h-28" />,
  },
  {
    id: 'jinx',
    title: 'Jinx',
    tag: 'Jumbled Words',
    description: 'Create as many words as you can from 6–7 jumbled letters — matching words score a JINX!',
    glowGradient: 'from-[#C8A2E8]/22 via-[#F28B9C]/8 to-transparent',
    illustration: <JinxIllustration className="w-36 h-28" />,
  },
  {
    id: 'this-or-that',
    title: 'This or That',
    tag: `${THIS_OR_THAT_QUESTIONS.length} Questions`,
    description: '110 romantic & playful couples questions. Pick secretly and discover how often your hearts match.',
    glowGradient: 'from-[#F28B9C]/18 via-[#F5CFA0]/12 to-transparent',
    illustration: <ThisOrThatIllustration className="w-36 h-28" />,
  },
  {
    id: 'guess-the-pin',
    title: 'Guess the PIN',
    tag: '4 or 6 Digits',
    description: 'Set a secret PIN each and race to crack your partner’s code pair by pair — unlocked pairs stay lit!',
    glowGradient: 'from-[#F5CFA0]/22 via-[#F28B9C]/10 to-transparent',
    illustration: <GuessPinIllustration className="w-36 h-28" />,
  },
  {
    id: 'trivia',
    title: 'Couple Trivia',
    tag: `${TRIVIA_QUESTIONS.length} Personal`,
    description: 'Answer the same personal questions secretly — see how often you pick the exact same option!',
    glowGradient: 'from-[#C8A2E8]/22 via-[#F5CFA0]/12 to-transparent',
    illustration: <TriviaIllustration className="w-36 h-28" />,
  },
  {
    id: 'me-or-you',
    title: 'Me or You',
    tag: `${ME_OR_YOU_QUESTIONS.length} Questions`,
    description: 'Who’s the better dancer? Pick Me or You — find out if you both pointed to the same person!',
    glowGradient: 'from-[#F5CFA0]/22 via-[#F28B9C]/12 to-transparent',
    illustration: <MeOrYouIllustration className="w-36 h-28" />,
  },
];

const DateNightShell: React.FC = () => {
  const { room, localGame, selectGame, isPaired } = useRoom();
  const [entered, setEntered] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'host' | 'join'>('host');

  const activeGame = room ? room.activeGame : localGame;

  const openModal = (tab: 'host' | 'join') => {
    setModalTab(tab);
    setModalOpen(true);
  };

  if (!entered && !room) {
    return <EnvelopeHome onEnter={() => setEntered(true)} />;
  }

  return (
    <div className="min-h-screen romantic-bg text-[#FFF7F9] flex flex-col relative overflow-x-hidden">
      <FloatingHearts />
      <div className="app-shell-live flex flex-col flex-1 min-h-screen">
      <Navbar onOpenRoomModal={openModal} />

      <main className="flex-1 relative z-[1]">
        {activeGame === 'poison-cake' && <PoisonCakeGame onOpenRoomModal={openModal} />}
        {activeGame === 'scribble' && <ScribbleGame onOpenRoomModal={openModal} />}
        {activeGame === 'jinx' && <JinxGame onOpenRoomModal={openModal} />}
        {activeGame === 'this-or-that' && <ThisOrThatGame onOpenRoomModal={openModal} />}
        {activeGame === 'guess-the-pin' && <GuessPinGame onOpenRoomModal={openModal} />}
        {activeGame === 'trivia' && <TriviaGame onOpenRoomModal={openModal} />}
        {activeGame === 'me-or-you' && <MeOrYouGame onOpenRoomModal={openModal} />}

        {!activeGame && (
          <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-24">
            {/* Romantic Centered Editorial Hero */}
            <section className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs uppercase tracking-[0.24em] text-[#F5CFA0] mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Made for Two</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-medium tracking-tight leading-[1.03] mb-5">
                Miles apart,
                <br />
                <span className="italic font-semibold text-rose-gradient">
                  still close tonight.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#CCB4BE] font-light leading-relaxed max-w-xl mx-auto mb-8">
                A candlelit corner of the internet for cozy two-player games &amp; heartfelt
                questions — no login, just your name and a secret code.
              </p>

              {/* Direct Pairing Actions */}
              {!isPaired && (
                <div className="flex flex-wrap items-center justify-center gap-3.5">
                  <button
                    onClick={() => openModal('host')}
                    className="px-7 py-3.5 rounded-full font-semibold text-sm sm:text-base rose-btn cursor-pointer"
                  >
                    Create a Private Room
                  </button>
                  <button
                    onClick={() => openModal('join')}
                    className="px-7 py-3.5 rounded-full font-medium text-sm sm:text-base velvet-btn cursor-pointer"
                  >
                    I Have a Room Code
                  </button>
                </div>
              )}
            </section>

            {/* Delicate Ornamental Divider */}
            <div className="flex items-center justify-center gap-4 mb-10">
              <div className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-[#F9C6CF]/35" />
              <span className="font-display italic text-lg text-[#F5CFA0]">
                Choose Tonight’s Game
              </span>
              <div className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-[#F9C6CF]/35" />
            </div>

            {/* Romantic Glass Games Grid */}
            <section aria-label="Games" className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {GAMES.map((game) => (
                <button
                  key={game.id}
                  onClick={() => selectGame(game.id)}
                  className="text-left rounded-[28px] glass-card glass-card-interactive overflow-hidden flex flex-col cursor-pointer group"
                >
                  <div
                    className={`bg-gradient-to-br ${game.glowGradient} px-6 pt-5 pb-4 border-b border-[#F9C6CF]/12 flex items-center justify-between gap-4 min-h-[144px]`}
                  >
                    <div className="space-y-2.5">
                      <span className="inline-block px-3 py-1 rounded-full bg-[#FFF7F9]/8 border border-[#F5CFA0]/30 text-[#F5CFA0] text-[11px] uppercase tracking-[0.18em] font-medium">
                        {game.tag}
                      </span>
                      <h3 className="font-display italic text-3xl font-semibold text-[#FFF7F9] group-hover:text-[#F9C6CF] transition-colors">
                        {game.title}
                      </h3>
                    </div>
                    <div className="shrink-0 transition-transform duration-300 group-hover:scale-105 animate-float">
                      {game.illustration}
                    </div>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <p className="text-sm text-[#CCB4BE] font-light leading-relaxed">
                      {game.description}
                    </p>
                    <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-semibold text-[#F5CFA0] group-hover:gap-2.5 transition-all">
                      <span>{isPaired ? 'Start together' : 'Play now'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </button>
              ))}
            </section>
          </div>
        )}
      </main>

      <footer className="w-full max-w-5xl mx-auto px-5 py-8 text-center text-xs tracking-wide text-[#CCB4BE]/55">
        Velvet &amp; Us · More games &amp; custom home page coming soon
      </footer>

      <RoomModal
        open={modalOpen}
        initialTab={modalTab}
        onClose={() => setModalOpen(false)}
      />
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <RoomProvider>
      <DateNightShell />
    </RoomProvider>
  );
};

export default App;

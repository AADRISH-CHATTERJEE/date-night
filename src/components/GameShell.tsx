import React from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useRoom } from '../context/RoomContext';

interface GameShellProps {
  title: string;
  subtitle: string;
  badge: string;
  accentGlow?: string;
  onOpenRoomModal: (tab: 'host' | 'join') => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  subtitle,
  badge,
  accentGlow = 'from-[#F28B9C]/20 via-[#E57399]/10 to-transparent',
  onOpenRoomModal,
  children,
}) => {
  const { selectGame, room, isPaired } = useRoom();

  return (
    <div className="w-full max-w-4xl mx-auto px-5 sm:px-8 pb-20 pt-2 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          onClick={() => selectGame(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full velvet-btn text-xs sm:text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-[#F5CFA0]" />
          Back to Games
        </button>

        {!isPaired && (
          <div>
            {room ? (
              <span className="text-xs sm:text-sm glass-pill px-4 py-2 rounded-full text-[#F9C6CF]">
                Waiting for partner · code{' '}
                <strong className="tracking-[0.2em] text-[#F5CFA0]">{room.code}</strong>
              </span>
            ) : (
              <button
                onClick={() => onOpenRoomModal('host')}
                className="inline-flex items-center gap-1.5 glass-pill px-4 py-2 rounded-full text-xs sm:text-sm text-[#F5CFA0] hover:border-[#F5CFA0]/50 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Pair with a code to play remotely
              </button>
            )}
          </div>
        )}
      </div>

      {/* Romantic editorial header */}
      <div className={`rounded-[28px] glass-card p-6 sm:p-7 mb-6 bg-gradient-to-br ${accentGlow}`}>
        <span className="inline-block px-3 py-1 rounded-full bg-[#FFF7F9]/10 border border-[#F5CFA0]/30 text-[#F5CFA0] text-[11px] uppercase tracking-[0.2em] font-medium mb-2.5">
          {badge}
        </span>
        <h1 className="font-display italic text-3xl sm:text-4xl font-semibold text-rose-gradient">
          {title}
        </h1>
        <p className="text-sm sm:text-base text-[#CCB4BE] mt-1 font-light">{subtitle}</p>
      </div>

      {children}
    </div>
  );
};

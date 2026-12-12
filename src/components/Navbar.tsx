import React, { useState } from 'react';
import { Check, Copy, LogOut, Sparkles } from 'lucide-react';
import { HeartIcon } from './GameIllustrations';
import { useRoom } from '../context/RoomContext';

interface NavbarProps {
  onOpenRoomModal: (tab: 'host' | 'join') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenRoomModal }) => {
  const { room, me, partner, isPaired, leaveRoom, selectGame } = useRoom();
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    if (!room) return;
    navigator.clipboard.writeText(room.code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <header className="w-full max-w-5xl mx-auto px-5 sm:px-8 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3">
      {/* Brand */}
      <button
        onClick={() => selectGame(null)}
        className="inline-flex items-center gap-2.5 group cursor-pointer"
        aria-label="Velvet & Us home"
      >
        <span className="w-10 h-10 rounded-full glass-pill flex items-center justify-center group-hover:border-[#F5CFA0]/50 transition-colors">
          <HeartIcon className="w-5 h-5" />
        </span>
        <div className="text-left leading-none">
          <span className="font-display italic font-semibold text-2xl tracking-wide text-rose-gradient block">
            Velvet &amp; Us
          </span>
          <span className="text-[10px] uppercase tracking-[0.26em] text-[#CCB4BE]/80">
            date night
          </span>
        </div>
      </button>

      {/* Right controls */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {room ? (
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full glass-pill text-xs sm:text-sm font-medium ${
                isPaired ? 'border-[#F5CFA0]/45 text-[#FFF7F9]' : 'text-[#F9C6CF]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isPaired
                    ? 'bg-[#7CE3B0] shadow-[0_0_8px_#7CE3B0]'
                    : 'bg-[#F5CFA0] animate-pulse shadow-[0_0_8px_#F5CFA0]'
                }`}
              />
              <span>
                {me?.name}
                {partner ? ` & ${partner.name}` : ' · waiting for your love'}
              </span>
            </div>

            <button
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-pill text-xs sm:text-sm font-semibold tracking-[0.2em] text-[#F5CFA0] hover:border-[#F5CFA0]/55 transition-colors cursor-pointer"
              title="Copy room code"
            >
              <span>{room.code}</span>
              {copied ? (
                <Check className="w-3.5 h-3.5 text-[#7CE3B0]" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-[#F5CFA0]/80" />
              )}
            </button>

            <button
              onClick={leaveRoom}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full glass-pill text-[#CCB4BE] hover:text-[#FFF7F9] hover:border-[#F28B9C]/50 transition-colors cursor-pointer"
              title="Leave room"
              aria-label="Leave room"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <>
            <button
              onClick={() => onOpenRoomModal('join')}
              className="px-4 py-2 rounded-full text-sm font-medium text-[#F9C6CF] hover:text-[#FFF7F9] transition-colors cursor-pointer"
            >
              Enter Code
            </button>
            <button
              onClick={() => onOpenRoomModal('host')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold rose-btn cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Play Together</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

import React, { useState, useEffect } from 'react';
import { Heart, Sparkles } from 'lucide-react';

interface EnvelopeHomeProps {
  onEnter: () => void;
}

export const EnvelopeHome: React.FC<EnvelopeHomeProps> = ({ onEnter }) => {
  const [stage, setStage] = useState<'sealed' | 'opened' | 'no-tease'>('sealed');

  useEffect(() => {
    if (stage !== 'no-tease') return;
    const timer = setTimeout(() => {
      onEnter();
    }, 1850);
    return () => clearTimeout(timer);
  }, [stage, onEnter]);

  return (
    <div className="min-h-screen romantic-bg text-[#FFF7F9] flex flex-col items-center justify-center px-5 py-10 relative overflow-hidden">
      {/* Soft ambient floating sparkles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute top-[16%] left-[12%] w-2 h-2 rounded-full bg-[#F5CFA0]/60 animate-pulse" />
        <div className="absolute top-[24%] right-[16%] w-1.5 h-1.5 rounded-full bg-[#F9C6CF]/70 animate-pulse" />
        <div className="absolute bottom-[22%] left-[20%] w-1.5 h-1.5 rounded-full bg-[#F28B9C]/60 animate-pulse" />
        <div className="absolute bottom-[18%] right-[14%] w-2 h-2 rounded-full bg-[#F5CFA0]/50 animate-pulse" />
      </div>

      {/* Subtle brand whisper at top */}
      <div className="mb-8 sm:mb-10 text-center animate-fade-up">
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-[11px] uppercase tracking-[0.26em] text-[#F5CFA0]">
          <Sparkles className="w-3.5 h-3.5" />
          Velvet &amp; Us
        </span>
      </div>

      {/* STAGE 1: SEALED CUTE ENVELOPE */}
      {stage === 'sealed' && (
        <div className="flex flex-col items-center text-center max-w-sm w-full animate-fade-up">
          <button
            onClick={() => setStage('opened')}
            className="group relative w-full max-w-[310px] sm:max-w-[350px] aspect-[1.42/1] cursor-pointer focus:outline-none animate-float"
            aria-label="Open love letter envelope"
          >
            {/* Outer warm glow */}
            <div className="absolute -inset-3 rounded-[32px] bg-gradient-to-tr from-[#F28B9C]/30 via-[#F5CFA0]/20 to-[#C8A2E8]/25 blur-xl opacity-75 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Envelope SVG */}
            <svg
              viewBox="0 0 340 240"
              fill="none"
              className="relative w-full h-full drop-shadow-[0_20px_38px_rgba(0,0,0,0.55)] transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[0.98]"
            >
              <defs>
                <linearGradient id="envBody" x1="0" y1="0" x2="340" y2="240" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFF5F7" />
                  <stop offset="1" stopColor="#F9DCE3" />
                </linearGradient>
                <linearGradient id="envFlap" x1="170" y1="16" x2="170" y2="148" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFE8EE" />
                  <stop offset="1" stopColor="#F6CBD6" />
                </linearGradient>
                <linearGradient id="waxSeal" x1="142" y1="104" x2="198" y2="160" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#F28B9C" />
                  <stop offset="0.6" stopColor="#E05A7A" />
                  <stop offset="1" stopColor="#C93B60" />
                </linearGradient>
              </defs>

              {/* Envelope base */}
              <rect
                x="14"
                y="22"
                width="312"
                height="196"
                rx="22"
                fill="url(#envBody)"
                stroke="#F5CFA0"
                strokeWidth="2"
              />

              {/* Bottom fold lines */}
              <path
                d="M22 210L138 122C156 109 184 109 202 122L318 210"
                fill="#F7D2DC"
                fillOpacity="0.65"
                stroke="#E8B4C2"
                strokeWidth="1.5"
              />
              <path d="M22 34L130 128" stroke="#E8B4C2" strokeWidth="1.4" strokeOpacity="0.8" />
              <path d="M318 34L210 128" stroke="#E8B4C2" strokeWidth="1.4" strokeOpacity="0.8" />

              {/* Top triangular flap */}
              <path
                d="M20 34C20 27.4 25.4 22 32 22H308C314.6 22 320 27.4 320 34L185 138C176.2 144.8 163.8 144.8 155 138L20 34Z"
                fill="url(#envFlap)"
                stroke="#E8B4C2"
                strokeWidth="1.6"
              />

              {/* Wax Heart Seal */}
              <circle
                cx="170"
                cy="132"
                r="26"
                fill="url(#waxSeal)"
                stroke="#F5CFA0"
                strokeWidth="2"
              />
              <path
                d="M170 144C170 144 156 135.4 156 126.8C156 122.8 159.1 119.8 162.8 119.8C165.2 119.8 167.4 121.1 168.4 123C169.4 121.1 171.6 119.8 174 119.8C177.7 119.8 180.8 122.8 180.8 126.8C180.8 135.4 170 144 170 144Z"
                fill="#FFF5F7"
              />
            </svg>
          </button>

          <h1 className="font-display italic text-3xl sm:text-4xl text-rose-gradient mt-8 mb-2">
            A little letter for you
          </h1>
          <p className="text-sm text-[#CCB4BE] font-light">
            Tap the envelope to open it ✨
          </p>
        </div>
      )}

      {/* STAGE 2: OPENED LETTER — "SHALL WE BEGIN?" */}
      {stage === 'opened' && (
        <div className="w-full max-w-md rounded-[30px] glass-card border-[#F5CFA0]/35 p-7 sm:p-9 text-center space-y-6 animate-fade-up">
          <div className="w-12 h-12 rounded-full bg-[#F28B9C]/15 border border-[#F28B9C]/35 flex items-center justify-center mx-auto">
            <Heart className="w-6 h-6 fill-[#F28B9C] text-[#F28B9C]" />
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#F5CFA0]">
              Tonight’s Invitation
            </p>
            <h1 className="font-display italic text-4xl sm:text-5xl font-semibold text-rose-gradient leading-tight">
              Shall we begin?
            </h1>
            <p className="text-sm text-[#CCB4BE] font-light">
              A cozy night of games &amp; questions, just for the two of us.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 pt-2">
            <button
              onClick={onEnter}
              className="py-3.5 sm:py-4 rounded-full font-semibold text-base rose-btn cursor-pointer"
            >
              1. Yes 💕
            </button>
            <button
              onClick={() => setStage('no-tease')}
              className="py-3.5 sm:py-4 rounded-full font-medium text-base velvet-btn cursor-pointer"
            >
              2. No
            </button>
          </div>
        </div>
      )}

      {/* STAGE 3: "NO IS NEVER AN OPTION!" -> AUTO REDIRECT TO GAMES */}
      {stage === 'no-tease' && (
        <div className="w-full max-w-md rounded-[30px] glass-card border-[#F28B9C]/45 bg-[#F28B9C]/10 p-8 sm:p-10 text-center space-y-4 animate-fade-up">
          <div className="text-5xl animate-wiggle">😌💘</div>
          <h2 className="font-display italic text-4xl sm:text-5xl font-semibold text-rose-gradient leading-tight">
            No is never an option!
          </h2>
          <p className="text-sm text-[#F9C6CF] font-light">
            Taking you to our date night games anyway…
          </p>
          <div className="pt-2">
            <div className="w-36 h-1 bg-[#FFF7F9]/15 rounded-full mx-auto overflow-hidden">
              <div className="h-full bg-gradient-to-r from-[#F28B9C] to-[#F5CFA0] animate-pulse w-full" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

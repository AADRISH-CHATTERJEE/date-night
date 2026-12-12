import React, { useState, useEffect } from 'react';
import { Check, Copy, Heart, Sparkles, X } from 'lucide-react';
import { useRoom } from '../context/RoomContext';

interface RoomModalProps {
  open: boolean;
  initialTab: 'host' | 'join';
  onClose: () => void;
}

export const RoomModal: React.FC<RoomModalProps> = ({ open, initialTab, onClose }) => {
  const { playerName, createRoom, joinRoom, room, connected } = useRoom();
  const [tab, setTab] = useState<'host' | 'join'>(initialTab);
  const [name, setName] = useState(playerName);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [createdCode, setCreatedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setError(null);
    if (!open) {
      setCreatedCode(null);
    }
  }, [initialTab, open]);

  useEffect(() => {
    if (playerName && !name) setName(playerName);
  }, [playerName, name]);

  if (!open) return null;

  const handleHost = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Type your name first so your partner knows it’s you.');
      return;
    }
    setLoading(true);
    const res = await createRoom(trimmed);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not create room.');
    } else if (res.code) {
      setCreatedCode(res.code);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedName = name.trim();
    const trimmedCode = code.trim().toUpperCase();
    if (!trimmedName) {
      setError('Enter your name to join.');
      return;
    }
    if (trimmedCode.length < 4) {
      setError('Enter the 6-character code from your partner.');
      return;
    }
    setLoading(true);
    const res = await joinRoom(trimmedCode, trimmedName);
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Could not join room.');
    } else {
      onClose();
    }
  };

  const copyCode = (value: string) => {
    navigator.clipboard.writeText(value).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09040A]/75 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-[28px] bg-gradient-to-b from-[#231423] to-[#170D17] border border-[#F9C6CF]/25 shadow-[0_30px_80px_-20px_rgba(242,139,156,0.35)] p-7 relative animate-fade-up">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full glass-pill text-[#CCB4BE] hover:text-[#FFF7F9] flex items-center justify-center cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {createdCode && room ? (
          <div className="text-center space-y-5 py-2">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F28B9C]/15 border border-[#F28B9C]/35 text-[#F9C6CF] text-xs font-medium tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Your Private Room
            </div>
            <h2 className="font-display italic text-3xl sm:text-4xl font-semibold text-rose-gradient">
              Share this little secret
            </h2>
            <p className="text-sm text-[#CCB4BE] leading-relaxed">
              Send this code to your partner. They tap <strong className="text-[#FFF7F9]">Enter Code</strong>, type their name, and you’re together.
            </p>

            <button
              onClick={() => copyCode(createdCode)}
              className="w-full rounded-2xl bg-[#120B12]/70 border border-[#F5CFA0]/35 py-5 px-5 flex items-center justify-center gap-3.5 cursor-pointer hover:border-[#F5CFA0]/65 transition-colors"
            >
              <span className="font-sans text-3xl sm:text-4xl font-semibold tracking-[0.28em] text-[#F5CFA0]">
                {createdCode}
              </span>
              {copied ? (
                <Check className="w-5 h-5 text-[#7CE3B0]" />
              ) : (
                <Copy className="w-5 h-5 text-[#F5CFA0]/75" />
              )}
            </button>
            <p className="text-xs text-[#CCB4BE]/70">
              {copied ? 'Copied to clipboard' : 'Tap the code to copy'}
            </p>

            <button
              onClick={onClose}
              className="w-full py-3.5 rounded-full font-semibold text-sm rose-btn cursor-pointer"
            >
              Choose our first game →
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2 text-[#F5CFA0] text-xs uppercase tracking-[0.22em] mb-1">
              <Heart className="w-3.5 h-3.5 fill-[#F28B9C] text-[#F28B9C]" />
              <span>Private Room</span>
            </div>
            <h2 className="font-display italic text-3xl sm:text-4xl font-semibold text-rose-gradient mb-1.5">
              Just the two of you
            </h2>
            <p className="text-sm text-[#CCB4BE] mb-6">
              No sign-in needed. Enter your name and connect with a 6-letter code.
            </p>

            {/* Tabs */}
            <div className="grid grid-cols-2 gap-1.5 bg-[#120B12]/65 p-1.5 rounded-full border border-[#F9C6CF]/15 mb-6">
              <button
                type="button"
                onClick={() => {
                  setTab('host');
                  setError(null);
                }}
                className={`py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  tab === 'host'
                    ? 'bg-[#F28B9C]/20 text-[#FFF7F9] border border-[#F9C6CF]/30'
                    : 'text-[#CCB4BE] hover:text-[#FFF7F9]'
                }`}
              >
                Create Room
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('join');
                  setError(null);
                }}
                className={`py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  tab === 'join'
                    ? 'bg-[#F5CFA0]/20 text-[#FFF7F9] border border-[#F5CFA0]/35'
                    : 'text-[#CCB4BE] hover:text-[#FFF7F9]'
                }`}
              >
                I Have a Code
              </button>
            </div>

            {!connected && (
              <div className="mb-4 text-xs text-[#F9C6CF] bg-[#F28B9C]/15 border border-[#F28B9C]/30 px-4 py-2.5 rounded-2xl">
                Connecting to the realtime server…
              </div>
            )}

            {tab === 'host' ? (
              <form onSubmit={handleHost} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.18em] text-[#CCB4BE] mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex, Love, Cutie..."
                    maxLength={20}
                    autoFocus
                    className="w-full px-4 py-3.5 rounded-2xl romantic-input text-base"
                  />
                </div>

                {error && (
                  <p className="text-xs sm:text-sm text-[#FFB3C1] bg-[#E84A6F]/15 border border-[#E84A6F]/35 px-4 py-2.5 rounded-2xl">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="w-full py-3.5 rounded-full font-semibold text-sm sm:text-base rose-btn cursor-pointer"
                >
                  {loading ? 'Creating room...' : 'Create Room & Get Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleJoin} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.18em] text-[#CCB4BE] mb-2">
                    Room Code
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                    }
                    placeholder="6-LETTER CODE"
                    maxLength={6}
                    autoFocus
                    className="w-full px-4 py-3.5 rounded-2xl romantic-input text-xl font-semibold tracking-[0.28em] text-center uppercase text-[#F5CFA0]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.18em] text-[#CCB4BE] mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Type your name"
                    maxLength={20}
                    className="w-full px-4 py-3.5 rounded-2xl romantic-input text-base"
                  />
                </div>

                {error && (
                  <p className="text-xs sm:text-sm text-[#FFB3C1] bg-[#E84A6F]/15 border border-[#E84A6F]/35 px-4 py-2.5 rounded-2xl">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !connected}
                  className="w-full py-3.5 rounded-full font-semibold text-sm sm:text-base rose-btn cursor-pointer"
                >
                  {loading ? 'Joining...' : 'Join My Partner'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
};

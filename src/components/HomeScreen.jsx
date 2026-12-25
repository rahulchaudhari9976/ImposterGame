import { useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Loader2,
  LogIn,
  PlusCircle,
  ShieldAlert,
  Sparkles,
  Users,
} from 'lucide-react';

const NAME_STORAGE_KEY = 'imposter_game_player_name';

export function HomeScreen({
  status,
  error,
  onClearError,
  onCreateRoom,
  onJoinRoom,
}) {
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem(NAME_STORAGE_KEY) || '';
    } catch {
      return '';
    }
  });
  const [mode, setMode] = useState('create');
  const [roomCode, setRoomCode] = useState('');
  const [showRules, setShowRules] = useState(false);

  const isLoading = status === 'creating' || status === 'joining';

  const persistName = (value) => {
    setName(value);
    try {
      localStorage.setItem(NAME_STORAGE_KEY, value);
    } catch {
      // ignore storage errors
    }
    if (error) onClearError();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;
    if (mode === 'create') {
      onCreateRoom(name);
    } else {
      onJoinRoom(name, roomCode);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-4 py-8">
      {/* Header / Brand */}
      <div className="mb-7 text-center">
        <div className="animate-float-slow mx-auto mb-4 flex h-18 w-18 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 via-amber-500 to-rose-600 shadow-xl shadow-orange-500/25 ring-1 ring-white/20">
          <ShieldAlert className="h-9 w-9 text-white" strokeWidth={2.2} />
        </div>
        <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Party Word Game • 2 to 15+ Players
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl">
          Imposter Game
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          Create a room or join with a 4-digit code to find the imposter!
        </p>
      </div>

      {/* Main Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-white/10 bg-[#171b36]/85 p-5 shadow-2xl backdrop-blur-md"
      >
        {/* Mode Switcher */}
        <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-950/60 p-1.5">
          <button
            type="button"
            onClick={() => {
              setMode('create');
              if (error) onClearError();
            }}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition ${
              mode === 'create'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/20'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <PlusCircle className="h-4 w-4" />
            Create Room
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('join');
              if (error) onClearError();
            }}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-sm font-bold transition ${
              mode === 'join'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/20'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <LogIn className="h-4 w-4" />
            Join Room
          </button>
        </div>

        {/* Name Input */}
        <div className="mb-4">
          <label
            htmlFor="player-name"
            className="mb-1.5 block text-sm font-semibold text-slate-200"
          >
            Your Name
          </label>
          <input
            id="player-name"
            type="text"
            maxLength={20}
            value={name}
            onChange={(e) => persistName(e.target.value)}
            placeholder="e.g. Alex, Priya..."
            autoComplete="nickname"
            className="min-h-12 w-full rounded-2xl border border-white/15 bg-slate-950/60 px-4 text-base font-medium text-white placeholder-slate-500 transition focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25"
          />
        </div>

        {/* Room Code Input (Join Mode) */}
        {mode === 'join' && (
          <div className="mb-4">
            <label
              htmlFor="room-code"
              className="mb-1.5 block text-sm font-semibold text-slate-200"
            >
              4-Digit Room Code
            </label>
            <input
              id="room-code"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={4}
              value={roomCode}
              onChange={(e) => {
                setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4));
                if (error) onClearError();
              }}
              placeholder="1234"
              className="min-h-14 w-full rounded-2xl border border-white/15 bg-slate-950/60 px-4 text-center text-2xl font-extrabold tracking-[0.45em] text-amber-300 placeholder-slate-600 transition focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/25"
            />
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/12 px-3.5 py-3 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || !name.trim() || (mode === 'join' && roomCode.length !== 4)}
          className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 px-5 text-base font-extrabold text-slate-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              {status === 'creating' ? 'Creating room...' : 'Joining room...'}
            </>
          ) : mode === 'create' ? (
            <>
              <PlusCircle className="h-5 w-5" />
              Create New Room
            </>
          ) : (
            <>
              <LogIn className="h-5 w-5" />
              Join Room
            </>
          )}
        </button>

        {/* Footer Info */}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Users className="h-3.5 w-3.5 text-amber-400" />
          <span>Direct WebRTC connection — no login or server needed</span>
        </div>
      </form>

      {/* Collapsible Rules */}
      <div className="mt-4 rounded-2xl border border-white/10 bg-[#171b36]/60 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => setShowRules((prev) => !prev)}
          className="flex min-h-12 w-full items-center justify-between px-4 text-sm font-semibold text-slate-200"
        >
          <span className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-amber-400" />
            How to play
          </span>
          {showRules ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>
        {showRules && (
          <ol className="space-y-2 border-t border-white/10 px-4 py-3 text-sm leading-relaxed text-slate-300">
            <li>1. The host creates a room and shares the 4-digit code.</li>
            <li>2. Most players get the <strong>common word</strong>, while 1 <strong>imposter</strong> gets a similar but different word.</li>
            <li>3. In group chat, everyone gives clues about their word (do not say it directly!).</li>
            <li>4. Vote in secret — if the imposter gets the most votes, the players win. Otherwise, the imposter wins!</li>
          </ol>
        )}
      </div>
    </div>
  );
}

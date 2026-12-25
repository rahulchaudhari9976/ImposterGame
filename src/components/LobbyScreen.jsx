import { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Crown,
  LogOut,
  Play,
  Share2,
  SlidersHorizontal,
  UserMinus,
  Users,
} from 'lucide-react';
import { CATEGORY_LABELS } from '../data/wordPairs';
import { Avatar } from './Avatar';

const TIMER_OPTIONS = [
  { label: 'Off', value: 0 },
  { label: '1 min', value: 60 },
  { label: '2 min', value: 120 },
  { label: '3 min', value: 180 },
  { label: '5 min', value: 300 },
];

export function LobbyScreen({
  gameState,
  isHost,
  myId,
  error,
  onUpdateSettings,
  onKickPlayer,
  onStartGame,
  onLeave,
}) {
  const [copied, setCopied] = useState(false);

  const connectedCount = gameState.players.filter((p) => p.connected).length;
  const canStart = isHost && connectedCount >= 2;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(gameState.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleShare = async () => {
    const shareText = `Join my Imposter Game! Room code: ${gameState.roomCode}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Imposter Game',
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    handleCopy();
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-5 pb-28">
      {/* Top bar */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="text-sm font-bold text-slate-200">Lobby</span>
        </div>
        <button
          type="button"
          onClick={onLeave}
          className="flex min-h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-xs font-semibold text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-200"
        >
          <LogOut className="h-3.5 w-3.5" />
          Leave
        </button>
      </div>

      {/* Room Code Hero Card */}
      <div className="mb-4 rounded-3xl border border-amber-400/25 bg-gradient-to-br from-orange-500/15 via-[#171b36]/90 to-amber-500/10 p-5 text-center shadow-xl backdrop-blur-md">
        <p className="text-xs font-semibold tracking-wide text-amber-300/90">
          Room Code (Share with friends)
        </p>
        <div className="mt-2 pl-[0.28em] text-5xl font-black tracking-[0.28em] text-white sm:text-6xl">
          {gameState.roomCode}
        </div>
        <div className="mt-4 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-10 items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 text-sm font-bold text-white transition hover:bg-white/15 active:scale-95"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-400/20 px-4 text-sm font-bold text-amber-200 ring-1 ring-amber-400/30 transition hover:bg-amber-400/30 active:scale-95"
          >
            <Share2 className="h-4 w-4" />
            Share
          </button>
        </div>
      </div>

      {/* Settings Card */}
      <div className="mb-4 rounded-3xl border border-white/10 bg-[#171b36]/80 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-100">
          <SlidersHorizontal className="h-4 w-4 text-orange-400" />
          Game Settings
          {!isHost && (
            <span className="ml-auto text-xs font-medium text-slate-400">
              Host controls
            </span>
          )}
        </div>

        <div className="space-y-3">
          {/* Category */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              Word Category
            </label>
            {isHost ? (
              <div className="flex flex-wrap gap-1.5">
                {Object.keys(CATEGORY_LABELS).map((catId) => {
                  const selected = gameState.settings.category === catId;
                  return (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => onUpdateSettings({ category: catId })}
                      className={`min-h-8 rounded-xl px-3 text-xs font-bold transition ${
                        selected
                          ? 'bg-orange-500 text-slate-950 shadow-md shadow-orange-500/25'
                          : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                      }`}
                    >
                      {CATEGORY_LABELS[catId]}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inline-flex rounded-xl bg-white/5 px-3 py-1.5 text-sm font-semibold text-amber-200 ring-1 ring-white/10">
                {CATEGORY_LABELS[gameState.settings.category]}
              </div>
            )}
          </div>

          {/* Timer */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-400">
              <Clock className="h-3.5 w-3.5" />
              Chat Timer (Optional)
            </label>
            {isHost ? (
              <div className="grid grid-cols-5 gap-1.5">
                {TIMER_OPTIONS.map((opt) => {
                  const selected = gameState.settings.timerSeconds === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onUpdateSettings({ timerSeconds: opt.value })}
                      className={`min-h-9 rounded-xl px-1 text-xs font-bold transition ${
                        selected
                          ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/25'
                          : 'bg-white/5 text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="inline-flex rounded-xl bg-white/5 px-3 py-1.5 text-sm font-semibold text-slate-200 ring-1 ring-white/10">
                {TIMER_OPTIONS.find((t) => t.value === gameState.settings.timerSeconds)?.label ||
                  '3 min'}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Players List */}
      <div className="flex-1 rounded-3xl border border-white/10 bg-[#171b36]/80 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-100">
            <Users className="h-4 w-4 text-emerald-400" />
            Players
          </div>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/30">
            {connectedCount} joined
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {gameState.players.map((player) => {
            const isMe = player.id === myId;
            return (
              <div
                key={player.id}
                className={`flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition ${
                  isMe
                    ? 'border-orange-400/35 bg-orange-500/10'
                    : 'border-white/8 bg-slate-950/40'
                }`}
              >
                <Avatar
                  name={player.name}
                  color={player.color}
                  isHost={player.isHost}
                  connected={player.connected}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-white">
                      {player.name}
                    </span>
                    {isMe && (
                      <span className="shrink-0 rounded-md bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-bold text-orange-300">
                        You
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] font-medium text-slate-400">
                    {player.isHost ? (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Crown className="h-3 w-3" /> Host
                      </span>
                    ) : (
                      'Player'
                    )}
                  </div>
                </div>
                {isHost && !player.isHost && (
                  <button
                    type="button"
                    onClick={() => onKickPlayer(player.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                    title="Remove player"
                  >
                    <UserMinus className="h-4 w-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {connectedCount === 2 && (
          <p className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/8 px-3 py-2 text-center text-xs text-amber-200">
            Tip: You can play with 2 players, but 3 or more is much more fun!
          </p>
        )}
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed right-0 bottom-0 left-0 border-t border-white/10 bg-[#0f1226]/92 px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-lg">
        <div className="mx-auto max-w-lg">
          {error && (
            <p className="mb-2 text-center text-xs font-semibold text-rose-300">{error}</p>
          )}
          {isHost ? (
            <button
              type="button"
              disabled={!canStart}
              onClick={onStartGame}
              className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 text-base font-extrabold text-slate-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Play className="h-5 w-5 fill-current" />
              {connectedCount < 2
                ? 'Waiting for at least 2 players...'
                : `Start Game (${connectedCount} players)`}
            </button>
          ) : (
            <div className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              Waiting for host to start the game...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MessageSquare,
  ShieldQuestion,
  Tag,
} from 'lucide-react';
import { Avatar } from './Avatar';

export function WordRevealScreen({
  gameState,
  assignment,
  isHost,
  myId,
  onSetReady,
  onStartChat,
}) {
  const [revealed, setRevealed] = useState(false);

  const me = gameState.players.find((p) => p.id === myId);
  const isReady = Boolean(me?.ready);

  const connectedPlayers = gameState.players.filter((p) => p.connected);
  const readyCount = connectedPlayers.filter((p) => p.ready).length;
  const allReady = connectedPlayers.length > 0 && readyCount === connectedPlayers.length;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-5 pb-28">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold text-amber-300">
            Round {gameState.round} • Room {gameState.roomCode}
          </span>
          <h2 className="font-display text-2xl font-bold text-white">Your Secret Word</h2>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/25 bg-orange-500/12 px-3 py-1 text-xs font-bold text-orange-200">
          <Tag className="h-3.5 w-3.5" />
          {assignment?.categoryName || gameState.categoryName}
        </div>
      </div>

      {/* Private Word Card */}
      <div className="mb-4 rounded-3xl border border-white/12 bg-[#171b36]/90 p-5 shadow-2xl backdrop-blur-md">
        <div className="mb-3 flex items-center justify-center gap-2 text-xs font-semibold text-slate-300">
          <Lock className="h-3.5 w-3.5 text-amber-400" />
          Keep it secret — only you can see this
        </div>

        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          className={`group relative flex min-h-48 w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 px-5 py-7 text-center transition-all active:scale-[0.985] ${
            revealed
              ? 'border-amber-400/50 bg-gradient-to-br from-amber-500/18 via-orange-500/12 to-slate-950/60 shadow-inner'
              : 'border-dashed border-white/20 bg-slate-950/65 hover:border-orange-400/45'
          }`}
        >
          {revealed && assignment ? (
            <>
              <span className="mb-2 text-xs font-bold tracking-wide text-amber-300">
                Your Word
              </span>
              <span className="font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                {assignment.word}
              </span>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200">
                <EyeOff className="h-3.5 w-3.5" />
                Tap to hide
              </span>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-300 ring-1 ring-orange-400/30 transition group-hover:scale-105">
                <ShieldQuestion className="h-7 w-7" />
              </div>
              <span className="text-lg font-bold text-white">
                {assignment ? 'Tap to see your word' : 'Loading your word...'}
              </span>
              <span className="mt-1.5 text-xs text-slate-400">
                Be careful! One of you is the imposter.
              </span>
            </>
          )}
        </button>

        {/* Toggle + Ready Buttons */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setRevealed((prev) => !prev)}
            disabled={!assignment}
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/8 px-3 text-sm font-bold text-white transition hover:bg-white/14 active:scale-[0.98] disabled:opacity-40"
          >
            {revealed ? (
              <>
                <EyeOff className="h-4 w-4 text-amber-300" />
                Hide
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 text-amber-300" />
                Show
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSetReady(!isReady)}
            disabled={!assignment}
            className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-extrabold transition active:scale-[0.98] disabled:opacity-40 ${
              isReady
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/20'
            }`}
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            {isReady ? 'Ready ✓' : "I'm Ready"}
          </button>
        </div>
      </div>

      {/* Ready Status List */}
      <div className="flex-1 rounded-3xl border border-white/10 bg-[#171b36]/80 p-4 shadow-lg backdrop-blur-md">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-100">Players Ready</span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${
              allReady
                ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/35'
                : 'bg-amber-500/15 text-amber-200 ring-amber-400/25'
            }`}
          >
            {readyCount} / {connectedPlayers.length} ready
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {gameState.players.map((p) => (
            <div
              key={p.id}
              className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 transition ${
                p.ready
                  ? 'border-emerald-500/35 bg-emerald-500/10'
                  : 'border-white/8 bg-slate-950/40'
              }`}
            >
              <Avatar name={p.name} color={p.color} size="sm" connected={p.connected} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">{p.name}</p>
                <p
                  className={`text-[10px] font-semibold ${
                    p.ready ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {!p.connected ? 'Offline' : p.ready ? 'Ready ✓' : 'Viewing...'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="fixed right-0 bottom-0 left-0 border-t border-white/10 bg-[#0f1226]/92 px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-lg">
        <div className="mx-auto max-w-lg">
          {isHost ? (
            <button
              type="button"
              onClick={onStartChat}
              className={`flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl text-base font-extrabold transition active:scale-[0.98] ${
                allReady
                  ? 'animate-pulse-ring bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-lg shadow-emerald-500/30'
                  : 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/20'
              }`}
            >
              <MessageSquare className="h-5 w-5" />
              {allReady
                ? 'Everyone ready! Start Chat'
                : `Start Chat (${readyCount}/${connectedPlayers.length} ready)`}
            </button>
          ) : (
            <div className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              {allReady
                ? 'Everyone is ready! Waiting for host...'
                : 'Waiting for other players to get ready...'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

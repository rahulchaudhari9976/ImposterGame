import { useState } from 'react';
import { Check, CheckCircle2, Lock, ShieldAlert, Vote } from 'lucide-react';
import { Avatar } from './Avatar';

export function VotingScreen({
  gameState,
  isHost,
  myId,
  myVote,
  onSubmitVote,
  onRevealResultNow,
}) {
  const [selectedId, setSelectedId] = useState(null);

  // Exclude self from votable players
  const votablePlayers = gameState.players.filter((p) => p.id !== myId);
  const connectedPlayers = gameState.players.filter((p) => p.connected);
  const votedCount = connectedPlayers.filter((p) => p.hasVoted).length;
  const hasLockedVote = Boolean(myVote);

  const selectedPlayer = votablePlayers.find((p) => p.id === (myVote || selectedId));

  const handleConfirm = () => {
    if (!selectedId || hasLockedVote) return;
    onSubmitVote(selectedId);
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-5 pb-28">
      {/* Header */}
      <div className="mb-4 text-center">
        <div className="mx-auto mb-2.5 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/35">
          <Vote className="h-6 w-6" />
        </div>
        <h2 className="font-display text-3xl font-bold text-white">Blind Voting</h2>
        <p className="mt-1 text-sm text-slate-300">
          Who do you think is the imposter? (You cannot vote for yourself)
        </p>
      </div>

      {/* Blind Vote Progress */}
      <div className="mb-4 flex items-center justify-between rounded-2xl border border-white/10 bg-[#171b36]/85 px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
          <Lock className="h-4 w-4 text-amber-400" />
          All votes are secret
        </div>
        <span className="rounded-full bg-amber-400/15 px-3 py-1 text-xs font-extrabold text-amber-300 ring-1 ring-amber-400/25">
          {votedCount} / {connectedPlayers.length} votes
        </span>
      </div>

      {/* Candidate List (Excludes Self) */}
      <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {votablePlayers.map((player) => {
          const isSelected = (myVote || selectedId) === player.id;
          return (
            <button
              key={player.id}
              type="button"
              disabled={hasLockedVote}
              onClick={() => setSelectedId(player.id)}
              className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition active:scale-[0.985] ${
                isSelected
                  ? 'border-rose-400 bg-rose-500/18 shadow-lg shadow-rose-500/15'
                  : 'border-white/10 bg-[#171b36]/80 hover:border-white/25'
              } ${hasLockedVote && !isSelected ? 'opacity-55' : ''}`}
            >
              <Avatar
                name={player.name}
                color={player.color}
                size="md"
                connected={player.connected}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold text-white">{player.name}</p>
                <p className="text-[11px] font-medium text-slate-400">
                  {player.hasVoted ? 'Voted ✓' : 'Waiting'}
                </p>
              </div>
              <div
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  isSelected
                    ? 'border-rose-400 bg-rose-500 text-white'
                    : 'border-white/20 bg-transparent'
                }`}
              >
                {isSelected && <Check className="h-4 w-4 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Voting Status Chips */}
      <div className="rounded-2xl border border-white/10 bg-[#171b36]/70 p-3.5">
        <p className="mb-2 text-xs font-bold text-slate-300">Who has voted?</p>
        <div className="flex flex-wrap gap-1.5">
          {gameState.players.map((p) => (
            <span
              key={p.id}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                p.hasVoted
                  ? 'bg-emerald-500/18 text-emerald-300 ring-1 ring-emerald-500/30'
                  : 'bg-white/5 text-slate-400 ring-1 ring-white/10'
              }`}
            >
              {p.hasVoted && <CheckCircle2 className="h-3 w-3" />}
              {p.name}
            </span>
          ))}
        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed right-0 bottom-0 left-0 border-t border-white/10 bg-[#0f1226]/92 px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-lg">
        <div className="mx-auto max-w-lg space-y-2">
          {!hasLockedVote ? (
            <button
              type="button"
              disabled={!selectedId}
              onClick={handleConfirm}
              className="flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 text-base font-extrabold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ShieldAlert className="h-5 w-5" />
              {selectedPlayer
                ? `Confirm Vote for ${selectedPlayer.name}`
                : 'Select a player'}
            </button>
          ) : (
            <div className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-4 text-sm font-bold text-emerald-200">
              <CheckCircle2 className="h-4.5 w-4.5" />
              Vote submitted! Waiting for others... ({votedCount}/{connectedPlayers.length})
            </div>
          )}

          {isHost && hasLockedVote && votedCount < connectedPlayers.length && (
            <button
              type="button"
              onClick={onRevealResultNow}
              className="flex min-h-10 w-full items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/12 text-xs font-bold text-amber-200 hover:bg-amber-400/20"
            >
              Show results now without waiting
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

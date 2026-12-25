import {
  Home,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { Avatar } from './Avatar';

export function ResultScreen({
  gameState,
  isHost,
  onPlayAgain,
  onReturnToLobby,
}) {
  const result = gameState.result;
  if (!result) return null;

  const citizensWon = result.winner === 'citizens';
  const maxVotes = Math.max(1, ...Object.values(result.voteCounts));

  const sortedPlayers = [...gameState.players].sort(
    (a, b) => (result.voteCounts[b.id] || 0) - (result.voteCounts[a.id] || 0),
  );

  const reasonText = {
    caught: `${result.eliminatedPlayerName || result.imposterName} got the most votes — and they were the imposter!`,
    wrong_vote: `${result.eliminatedPlayerName || ''} got the most votes, but the real imposter was someone else!`,
    tie: 'The vote ended in a tie, so the imposter escaped!',
    no_votes: 'No votes were cast, so the imposter wins!',
  }[result.reason];

  const imposterPlayer = gameState.players.find((p) => p.id === result.imposterId);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 py-5 pb-32">
      {/* Winner Hero Banner */}
      <div
        className={`mb-4 rounded-3xl border p-6 text-center shadow-2xl ${
          citizensWon
            ? 'border-emerald-400/40 bg-gradient-to-br from-emerald-500/25 via-[#171b36]/95 to-teal-500/15'
            : 'border-rose-400/40 bg-gradient-to-br from-rose-500/25 via-[#171b36]/95 to-orange-500/15'
        }`}
      >
        <div
          className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-3xl shadow-lg ${
            citizensWon
              ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30'
              : 'bg-rose-500 text-white shadow-rose-500/30'
          }`}
        >
          {citizensWon ? (
            <Trophy className="h-8 w-8" />
          ) : (
            <ShieldAlert className="h-8 w-8" />
          )}
        </div>

        <div className="mb-1 inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-0.5 text-xs font-bold text-amber-200">
          <Sparkles className="h-3 w-3" />
          Round {gameState.round} Result
        </div>

        <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
          {citizensWon ? 'Players Win! 🎉' : 'Imposter Wins! 🕵️'}
        </h2>
        <p className="mt-2 text-sm text-slate-200">{reasonText}</p>
      </div>

      {/* Imposter Reveal Card */}
      <div className="mb-4 rounded-3xl border border-amber-400/25 bg-[#171b36]/85 p-4 shadow-lg">
        <p className="mb-2 text-center text-xs font-bold uppercase tracking-wide text-amber-300">
          The imposter was
        </p>
        <div className="flex items-center justify-center gap-3">
          <Avatar
            name={result.imposterName}
            color={imposterPlayer?.color || '#f43f5e'}
            size="lg"
          />
          <div>
            <p className="text-2xl font-extrabold text-white">{result.imposterName}</p>
            <p className="text-xs font-semibold text-rose-300">Category: {result.categoryName}</p>
          </div>
        </div>

        {/* Both Words Side by Side */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5 text-center">
            <span className="flex items-center justify-center gap-1 text-[11px] font-bold text-emerald-300">
              <Users className="h-3.5 w-3.5" />
              Common Word
            </span>
            <p className="font-display mt-1.5 text-xl font-extrabold text-white">
              {result.commonWord}
            </p>
          </div>
          <div className="rounded-2xl border border-rose-400/30 bg-rose-500/12 p-3.5 text-center">
            <span className="flex items-center justify-center gap-1 text-[11px] font-bold text-rose-300">
              <ShieldAlert className="h-3.5 w-3.5" />
              Imposter Word
            </span>
            <p className="font-display mt-1.5 text-xl font-extrabold text-white">
              {result.imposterWord}
            </p>
          </div>
        </div>
      </div>

      {/* Vote Breakdown */}
      <div className="rounded-3xl border border-white/10 bg-[#171b36]/80 p-4 shadow-lg">
        <h3 className="mb-3 text-sm font-bold text-slate-100">Vote Breakdown</h3>
        <div className="space-y-2.5">
          {sortedPlayers.map((player) => {
            const count = result.voteCounts[player.id] || 0;
            const pct = Math.round((count / maxVotes) * 100);
            const isImp = player.id === result.imposterId;
            const voters = result.voteDetails
              .filter((v) => v.targetId === player.id)
              .map((v) => v.voterName);

            return (
              <div key={player.id} className="rounded-2xl bg-slate-950/45 p-2.5">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <Avatar name={player.name} color={player.color} size="sm" />
                    <span className="truncate text-sm font-bold text-white">
                      {player.name}
                    </span>
                    {isImp && (
                      <span className="shrink-0 rounded-md bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                        Imposter
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-sm font-extrabold text-amber-300">
                    {count} {count === 1 ? 'vote' : 'votes'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isImp ? 'bg-rose-500' : 'bg-amber-400'
                    }`}
                    style={{ width: `${count > 0 ? Math.max(8, pct) : 0}%` }}
                  />
                </div>
                {voters.length > 0 && (
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    Voted by: {voters.join(', ')}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed right-0 bottom-0 left-0 border-t border-white/10 bg-[#0f1226]/92 px-4 pt-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] backdrop-blur-lg">
        <div className="mx-auto max-w-lg">
          {isHost ? (
            <div className="grid grid-cols-5 gap-2">
              <button
                type="button"
                onClick={onReturnToLobby}
                className="col-span-2 flex min-h-13 items-center justify-center gap-1.5 rounded-2xl border border-white/15 bg-white/8 px-3 text-sm font-bold text-white transition hover:bg-white/15 active:scale-[0.98]"
              >
                <Home className="h-4 w-4" />
                Lobby
              </button>
              <button
                type="button"
                onClick={onPlayAgain}
                className="col-span-3 flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 px-4 text-base font-extrabold text-slate-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110 active:scale-[0.98]"
              >
                <RotateCcw className="h-5 w-5" />
                Play Again
              </button>
            </div>
          ) : (
            <div className="flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm font-semibold text-slate-200">
              <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
              Waiting for host to start the next round...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

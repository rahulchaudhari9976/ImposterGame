import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Eye,
  EyeOff,
  Send,
  Vote,
  X,
} from 'lucide-react';
import { formatClockTime, formatTime } from '../utils/helpers';
import { Avatar } from './Avatar';

export function ChatScreen({
  gameState,
  assignment,
  isHost,
  myId,
  onSendMessage,
  onStartVoting,
}) {
  const [draft, setDraft] = useState('');
  const [showWordModal, setShowWordModal] = useState(false);
  const [wordVisible, setWordVisible] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const bottomRef = useRef(null);

  // Synced countdown timer
  useEffect(() => {
    if (!gameState.timerEndsAt) {
      setRemainingSeconds(null);
      return;
    }

    const update = () => {
      const diff = Math.ceil((gameState.timerEndsAt - Date.now()) / 1000);
      setRemainingSeconds(Math.max(0, diff));
    };

    update();
    const id = window.setInterval(update, 500);
    return () => window.clearInterval(id);
  }, [gameState.timerEndsAt]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.messages.length]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft('');
  };

  const timerEnded = remainingSeconds === 0;
  const timerUrgent = remainingSeconds !== null && remainingSeconds <= 20 && remainingSeconds > 0;

  return (
    <div className="mx-auto flex h-dvh w-full max-w-lg flex-col bg-[#0f1226]/40">
      {/* Top Sticky Bar */}
      <header className="shrink-0 border-b border-white/10 bg-[#171b36]/92 px-3 py-2.5 backdrop-blur-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold text-white">Group Chat</span>
              <span className="rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-bold text-amber-200">
                {assignment?.categoryName || gameState.categoryName}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Give clues, do not say the word!
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {remainingSeconds !== null && (
              <div
                className={`flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-extrabold tabular-nums ${
                  timerEnded
                    ? 'animate-pulse bg-rose-500/25 text-rose-200 ring-1 ring-rose-500/45'
                    : timerUrgent
                    ? 'bg-orange-500/25 text-orange-200 ring-1 ring-orange-400/40'
                    : 'bg-slate-950/60 text-amber-300 ring-1 ring-white/10'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                {timerEnded ? "Time's up!" : formatTime(remainingSeconds)}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setWordVisible(false);
                setShowWordModal(true);
              }}
              className="flex min-h-9 items-center gap-1 rounded-xl border border-amber-400/30 bg-amber-400/15 px-2.5 text-xs font-bold text-amber-200 transition hover:bg-amber-400/25 active:scale-95"
            >
              <Eye className="h-3.5 w-3.5" />
              Word
            </button>
          </div>
        </div>

        {/* Host Vote Now Bar */}
        {isHost && (
          <button
            type="button"
            onClick={onStartVoting}
            className={`mt-2.5 flex min-h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-extrabold transition active:scale-[0.98] ${
              timerEnded
                ? 'animate-pulse-ring bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-lg shadow-rose-500/25'
                : 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-md shadow-orange-500/20'
            }`}
          >
            <Vote className="h-4 w-4" />
            {timerEnded ? "Time's up — Vote Now!" : 'Vote Now'}
          </button>
        )}
      </header>

      {/* Messages Area */}
      <main className="custom-scrollbar flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
        {gameState.messages.map((msg) => {
          if (msg.isSystem) {
            return (
              <div key={msg.id} className="flex justify-center py-1">
                <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-3.5 py-1 text-center text-xs font-semibold text-amber-200">
                  {msg.text}
                </span>
              </div>
            );
          }

          const isMe = msg.senderId === myId;
          return (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {!isMe && <Avatar name={msg.senderName} color={msg.senderColor} size="sm" />}
              <div className={`flex max-w-[78%] flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="mb-0.5 ml-1 text-[11px] font-bold text-slate-300">
                    {msg.senderName}
                  </span>
                )}
                <div
                  className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isMe
                      ? 'rounded-br-sm bg-gradient-to-br from-orange-500 to-amber-500 font-semibold text-slate-950'
                      : 'rounded-bl-sm border border-white/10 bg-[#1e2344] text-slate-100'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-0.5 px-1 text-[10px] text-slate-500">
                  {formatClockTime(msg.timestamp)}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </main>

      {/* Message Composer */}
      <form
        onSubmit={handleSubmit}
        className="shrink-0 border-t border-white/10 bg-[#171b36]/95 px-3 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-lg"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            maxLength={300}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write your clue here..."
            className="min-h-12 flex-1 rounded-2xl border border-white/15 bg-slate-950/65 px-4 text-sm text-white placeholder-slate-400 transition focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-400/25"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-slate-950 shadow-lg shadow-orange-500/25 transition hover:brightness-110 active:scale-95 disabled:opacity-40"
            aria-label="Send message"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </form>

      {/* Quick Word Peek Modal */}
      {showWordModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setShowWordModal(false)}
        >
          <div
            className="w-full max-w-xs rounded-3xl border border-white/15 bg-[#171b36] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold text-amber-300">
                Category: {assignment?.categoryName || gameState.categoryName}
              </span>
              <button
                type="button"
                onClick={() => setShowWordModal(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/10 text-slate-200 hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setWordVisible((v) => !v)}
              className="flex min-h-32 w-full flex-col items-center justify-center rounded-2xl border border-dashed border-amber-400/35 bg-slate-950/70 p-4"
            >
              {wordVisible && assignment ? (
                <span className="font-display text-3xl font-extrabold text-white">
                  {assignment.word}
                </span>
              ) : (
                <span className="text-sm font-semibold text-slate-300">
                  Tap to reveal
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setWordVisible((v) => !v)}
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-white/10 text-sm font-bold text-white hover:bg-white/15"
            >
              {wordVisible ? (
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
          </div>
        </div>
      )}
    </div>
  );
}

import { Crown } from 'lucide-react';
import { getInitials } from '../utils/helpers';

const SIZE_CLASSES = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export function Avatar({ name, color, size = 'md', isHost = false, connected = true }) {
  return (
    <div className="relative shrink-0">
      <div
        className={`${SIZE_CLASSES[size]} flex items-center justify-center rounded-full font-bold text-white shadow-inner ring-2 ring-white/15 ${
          connected ? '' : 'opacity-45 grayscale'
        }`}
        style={{ backgroundColor: color }}
      >
        {getInitials(name)}
      </div>
      {isHost && (
        <span
          className="absolute -top-1.5 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-md ring-2 ring-[#0f1226]"
          title="Host"
        >
          <Crown className="h-2.5 w-2.5 fill-current" />
        </span>
      )}
      {!connected && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-rose-500 ring-2 ring-[#0f1226]"
          title="Disconnected"
        />
      )}
    </div>
  );
}

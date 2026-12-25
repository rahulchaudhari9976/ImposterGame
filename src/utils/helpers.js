export function generateRoomCode() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getPeerIdForRoom(roomCode) {
  return `imposter-game-v1-${roomCode.trim()}`;
}

export function formatTime(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatClockTime(timestamp) {
  try {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function getInitials(name) {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  if (parts.length >= 2) {
    return Array.from(parts[0])[0] + Array.from(parts[1])[0];
  }
  return Array.from(trimmed).slice(0, 2).join('');
}

export function uniqueId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

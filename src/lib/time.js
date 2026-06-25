// Compact relative timestamp: "just now", "3m ago", "5h ago", "2d ago".
export function relativeTime(ts) {
  if (ts == null) return '—';
  const ms = typeof ts === 'number' ? ts : new Date(ts).getTime();
  if (Number.isNaN(ms)) return '—';

  const secs = Math.round((Date.now() - ms) / 1000);
  if (secs < 0) return 'just now';
  if (secs < 45) return 'just now';

  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins}m ago`;

  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

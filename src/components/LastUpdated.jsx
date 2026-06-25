import { useEffect, useState } from 'react';
import { relativeTime } from '../lib/time.js';

// Shows "Updated Nm ago" and re-renders every 30s so the label stays current.
export default function LastUpdated({ timestamp, onRefresh }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="last-updated">
      <span className="last-updated-label">Updated {relativeTime(timestamp)}</span>
      <button
        type="button"
        className="refresh-btn"
        onClick={onRefresh}
        aria-label="Refresh now"
        title="Refresh now"
      >
        ⟳
      </button>
    </div>
  );
}

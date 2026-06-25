import { useState } from 'react';
import { useAppStore } from '../../context/AppStore.jsx';
import { formatPrice, formatPct, changeClass } from '../../lib/format.js';

export default function Watchlist({ quotes }) {
  const { watchlist, addTicker, removeTicker } = useAppStore();
  const [input, setInput] = useState('');

  const bySymbol = new Map((quotes.data?.quotes || []).map((q) => [q.symbol, q]));
  const loadingFirst = quotes.loading && !quotes.data;

  const submit = (e) => {
    e.preventDefault();
    input.split(/[,\s]+/).forEach((t) => addTicker(t));
    setInput('');
  };

  return (
    <section className="panel watchlist">
      <h3 className="section-title">Watchlist</h3>

      <form className="watchlist-add" onSubmit={submit}>
        <input
          className="watchlist-input"
          placeholder="Add ticker — e.g. KTOS, VOO"
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          aria-label="Add ticker symbol"
        />
        <button type="submit" className="btn-add">Add</button>
      </form>

      {watchlist.length === 0 ? (
        <p className="empty small">No tickers yet. Add one above.</p>
      ) : (
        <ul className="watchlist-list">
          {watchlist.map((sym) => {
            const q = bySymbol.get(sym);
            return (
              <li key={sym} className="watch-row">
                <div className="watch-id">
                  <span className="watch-symbol">{sym}</span>
                  {q?.ok && q.name && q.name !== sym && <span className="watch-name">{q.name}</span>}
                </div>
                <div className="watch-nums">
                  {q?.ok ? (
                    <>
                      <span className="watch-price">{formatPrice(q.price, q.currency)}</span>
                      <span className={`chg ${changeClass(q.changePct)}`}>{formatPct(q.changePct)}</span>
                    </>
                  ) : (
                    <span className="watch-unavailable">{loadingFirst ? '…' : 'n/a'}</span>
                  )}
                </div>
                <button
                  type="button"
                  className="watch-remove"
                  onClick={() => removeTicker(sym)}
                  aria-label={`Remove ${sym}`}
                >
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

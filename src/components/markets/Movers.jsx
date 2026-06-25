import { formatPrice, formatPct, changeClass } from '../../lib/format.js';

function MoverColumn({ title, rows }) {
  return (
    <div className="mover-col">
      <h4 className="mover-col-title">{title}</h4>
      {rows.length === 0 ? (
        <p className="empty small">No data.</p>
      ) : (
        <ul className="mover-list">
          {rows.map((r) => (
            <li key={r.symbol} className="mover-row">
              <div className="mover-id">
                <span className="mover-symbol">{r.symbol}</span>
                <span className="mover-name">{r.name}</span>
              </div>
              <div className="mover-nums">
                <span className="mover-price">{formatPrice(r.price, r.currency)}</span>
                <span className={`chg ${changeClass(r.changePct)}`}>{formatPct(r.changePct)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Movers({ movers }) {
  const data = movers.data || {};
  const loading = movers.loading && !movers.data;

  return (
    <section className="panel movers">
      <h3 className="section-title">Biggest movers <span className="muted">· today</span></h3>
      {loading ? (
        <p className="empty">Loading movers…</p>
      ) : (
        <div className="movers-grid">
          <MoverColumn title="▲ Gainers" rows={data.gainers || []} />
          <MoverColumn title="▼ Losers" rows={data.losers || []} />
        </div>
      )}
      {data.error && <p className="error-note">Movers temporarily unavailable.</p>}
    </section>
  );
}

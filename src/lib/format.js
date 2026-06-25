// Number formatting shared by the markets views.

export function formatPrice(v, currency = 'USD') {
  if (v == null || Number.isNaN(v)) return '—';
  try {
    return v.toLocaleString(undefined, {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 2,
    });
  } catch {
    return `$${Number(v).toFixed(2)}`;
  }
}

export function formatPct(v) {
  if (v == null || Number.isNaN(v)) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(2)}%`;
}

export function changeClass(v) {
  if (v == null || Number.isNaN(v)) return '';
  return v > 0 ? 'chg-up' : v < 0 ? 'chg-down' : '';
}

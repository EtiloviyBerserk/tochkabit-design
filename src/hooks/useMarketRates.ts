import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';
import type { MarketSnapshot } from '../market-rates';
// Shared request cache also serves the read-only phone preview without extra upstream calls.
let cached: MarketSnapshot | null = null;
let pending: Promise<MarketSnapshot> | null = null;
function loadRates() {
  if (cached && Date.now() - Date.parse(cached.updatedAt) < 15000) return Promise.resolve(cached);
  if (!pending) pending = api<MarketSnapshot>('/market/rates').then(data => {
    if (data.source !== 'Demo' || !Array.isArray(data.pairs) || Date.parse(data.expiresAt) <= Date.now()) throw Error('Курс устарел. Повторите расчёт.');
    cached = data; return data;
  }).finally(() => { pending = null; });
  return pending;
}
export function useMarketRates() {
  const [market, setMarket] = useState<MarketSnapshot | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const refresh = () => { setLoading(true); void loadRates().then(data => { if (active) { setMarket(data); setError(''); } }).catch(err => { if (active) { setMarket(null); setError(errorMessage(err)); } }).finally(() => { if (active) setLoading(false); }); };
    const forcedRefresh = () => { cached = null; refresh(); };
    refresh(); const timer = window.setInterval(refresh, 15000);
    window.addEventListener('focus', refresh);
    window.addEventListener('tochkabit:refresh-rates', forcedRefresh);
    return () => { active = false; window.clearInterval(timer); window.removeEventListener('focus',refresh); window.removeEventListener('tochkabit:refresh-rates',forcedRefresh); };
  }, []);
  useEffect(() => {
    if (!market) return;
    const timeout = window.setTimeout(() => { setMarket(null); setError('Курс устарел. Ожидаем обновление Rapira.'); }, Math.max(0,Date.parse(market.expiresAt)-Date.now()));
    return () => window.clearTimeout(timeout);
  }, [market]);
  return { market, error, loading };
}

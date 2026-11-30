// Only route names and campaign labels leave the app; never account/order identifiers.
const publicPaths = new Set(['/', '/buy-usdt', '/sell-usdt', '/ved', '/news']);
const privatePaths = new Set(['/account','/account/login','/account/register','/account/verification','/account/exchanges','/account/history','/account/profile','/account/security','/account/support','/account/referrals','/exchange/confirm']);
export function metrikaUrl(href: string) {
  const url = new URL(href);
  const route = url.hash.startsWith('#/') ? url.hash.slice(1).split('?')[0] : url.pathname;
  let path = publicPaths.has(route) || privatePaths.has(route) ? route : /^\/news\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(route) ? route : route.startsWith('/exchange/test') ? '/exchange/test' : route.startsWith('/exchange/') ? '/exchange/status' : route.startsWith('/documents/') ? '/documents' : '/other';
  if (path.startsWith('/account') || path.startsWith('/exchange') || path === '/documents' || path === '/other') path = '/#' + path;
  const safe = new URL(path, url.origin);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']) {
    const value = url.searchParams.get(key);
    if (value && value.length <= 100 && /^[a-zA-Zа-яА-ЯёЁ0-9_. -]+$/.test(value) && !/\d{7,}/.test(value)) safe.searchParams.set(key,value);
  }
  return safe.href;
}
export function metrikaReferrer(value: string) {
  try { const url = new URL(value); return ['https:','http:'].includes(url.protocol) ? url.origin + '/' : ''; } catch { return ''; }
}
export const METRIKA_GOALS = ['exchange_start','registration_complete','verification_start','verification_complete','exchange_confirmed','exchange_complete','ved_request_sent','support_click'] as const;
export type MetrikaGoal = typeof METRIKA_GOALS[number];

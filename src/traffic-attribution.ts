export type Attribution = { source: string; medium: string; campaign: string; content: string; term: string; referrer: string };
const keys = ['source','medium','campaign','content','term'] as const;
export function trafficAttribution(href: string, referrer: string): Attribution {
  const url=new URL(href), hash=url.hash.includes('?') ? new URLSearchParams(url.hash.slice(url.hash.indexOf('?')+1)) : new URLSearchParams();
  const fields=Object.fromEntries(keys.map(key=>[key,(hash.get('utm_'+key) || url.searchParams.get('utm_'+key) || '').trim().slice(0,160)])) as Omit<Attribution,'referrer'>;
  let host='';try{const from=new URL(referrer);if(['http:','https:'].includes(from.protocol)&&from.host!==url.host)host=from.hostname.toLowerCase().replace(/^www\./,'');}catch{/* Direct visits have no referrer. */}
  return {...fields,referrer:host};
}
export function trafficPath(href: string) {
  const url=new URL(href); let path=url.hash.startsWith('#/') ? url.hash.slice(1).split('?')[0] : url.hash ? '/'+url.hash.split('?')[0] : url.pathname;
  // Store route templates rather than order identifiers or arbitrary query values.
  path=path.replace(/\/[a-f0-9]{8}-[a-f0-9-]{27,}/gi,'/:id').replace(/\/ref\/[^/]+/gi,'/ref/:code');
  if(!/^\/[a-zA-Z0-9_/#:.-]*$/.test(path)||path.length>180)return '/other';
  return path || '/';
}

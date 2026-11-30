import { formatUnits } from "./exchange";
const storageKey = "tochkabit:referral";
export const referralPath = (code: string) => `/?ref=${encodeURIComponent(code)}`;
export function captureReferral() {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("ref") || window.location.search.match(/^\?(?:=)?ref\/([a-z0-9_-]{1,15})$/i)?.[1];
  if (code && /^[a-z0-9_-]{1,15}$/i.test(code)) {
    try { sessionStorage.setItem(storageKey, code.toLowerCase()); } catch { /* The URL remains usable with storage disabled. */ }
  }
}
export function referralForRegistration() {
  captureReferral();
  try { return sessionStorage.getItem(storageKey) || undefined; } catch { return new URLSearchParams(window.location.search).get("ref") || undefined; }
}
export function clearReferral() {
  try { sessionStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
}

export const formatReferralRub = (minor: string) => `${formatUnits(BigInt(minor), 2)} ₽`;

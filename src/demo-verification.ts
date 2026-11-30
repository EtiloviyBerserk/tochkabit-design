/** Local-only demo state: never store phone numbers, photos, tokens or identity data. */
export type DemoVerificationStatus = 'required' | 'pending' | 'approved' | 'retry';
export const DEMO_VERIFICATION_EVENT = 'tochkabit:demo-verification';
const key = 'tochkabit:demo-verification-status';
export function getDemoVerification() {
  let status:DemoVerificationStatus='required';
  try { const saved=sessionStorage.getItem(key);if(saved==='pending'||saved==='approved'||saved==='retry') status=saved; } catch { /* Storage is optional. */ }
  return {status,reason:'',verificationAvailable:false,testPreviewAvailable:false,testVerified:false};
}
export function setDemoVerification(status:DemoVerificationStatus) {
  try { sessionStorage.setItem(key,status); } catch { /* Keep walkthrough usable without storage. */ }
  window.dispatchEvent(new Event(DEMO_VERIFICATION_EVENT));
}

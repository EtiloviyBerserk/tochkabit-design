import {DEMO_VERIFICATION_EVENT} from '../demo-verification';
import { metrikaGoal } from "../metrika";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorMessage } from "../api";
type Verification = { testVerified?: boolean; status: string; reason: string; verificationAvailable: boolean; testPreviewAvailable: boolean };
export function useAccountVerification(enabled = true) {
  const [data, setData] = useState<Verification | null>(null);
  const [error, setError] = useState("");
  const previousStatus = useRef<string | null>(null);
  useEffect(() => {
    if (!data) return;
    if (previousStatus.current && previousStatus.current !== "approved" && data.status === "approved" && !data.testVerified) metrikaGoal("verification_complete", "account");
    previousStatus.current = data.status;
  }, [data]);
  const load = useCallback(async () => {
    try { setData(await api<Verification>("/account/verification")); setError(""); }
    catch (failure) { setError(errorMessage(failure)); }
  }, []);
  useEffect(() => { if (!enabled) return; let active = true; void api<Verification>("/account/verification").then(value => { if (active) setData(value); }).catch(failure => { if (active) setError(errorMessage(failure)); }); return () => { active = false; }; }, [enabled]);
  useEffect(() => { if (!enabled || !data || !["in_progress", "pending", "retry"].includes(data.status)) return; const timer = setInterval(() => { if (!document.hidden) void load(); }, 15000); return () => clearInterval(timer); }, [data, load, enabled]);
  useEffect(() => { const refresh=()=>{void load();}; window.addEventListener(DEMO_VERIFICATION_EVENT,refresh); return()=>window.removeEventListener(DEMO_VERIFICATION_EVENT,refresh); },[load]);
  return { data, error, load };
}

import { metrikaGoal } from "../metrika";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, errorMessage } from "../api";
import type { User, SavedQuote, QuoteInput } from "../types";
type AccountState = {
  user: User | null;
  quotes: SavedQuote[];
  loading: boolean;
  error: string;
};
export function useAccount() {
  const [state, setState] = useState<AccountState>({
    user: null,
    quotes: [],
    loading: true,
    error: "",
  });
  const version = useRef(0);
  const refresh = useCallback(async () => {
    const run = ++version.current;
    try {
      const { user } = await api<{ user: User | null }>("/auth/me");
      const quotes = user
        ? (await api<{ quotes: SavedQuote[] }>("/quotes")).quotes
        : [];
      if (run === version.current)
        setState({ user, quotes, loading: false, error: "" });
    } catch (error) {
      if (run === version.current)
        setState({
          user: null,
          quotes: [],
          loading: false,
          error: errorMessage(error),
        });
    }
  }, []);
  useEffect(() => {
    // The initial fetch updates state asynchronously after the server responds.
    // oxlint-disable-next-line react/set-state-in-effect
    void refresh();
    const expired = () => {
      version.current++;
      setState({ user: null, quotes: [], loading: false, error: "" });
    };
    const focus = () => {
      void refresh();
    };
    window.addEventListener("tochkabit:expired", expired);
    window.addEventListener("focus", focus);
    return () => {
      // Invalidate pending network responses; this ref is a request counter, not a DOM ref.
      // oxlint-disable-next-line react-hooks/exhaustive-deps
      version.current++;
      window.removeEventListener("tochkabit:expired", expired);
      window.removeEventListener("focus", focus);
    };
  }, [refresh]);
  const authenticate = async (
    mode: "login" | "register",
    values: { email: string; password: string; name?: string; referralCode?: string; mfaCode?: string },
  ) => {
    const { user } = await api<{ user: User }>(`/auth/${mode}`, "POST", values);
    if (mode === "register") metrikaGoal("registration_complete", user.id);
    version.current++;
    setState({ user, quotes: [], loading: false, error: "" });
    await refresh();
  };
  const logout = async () => {
    await api("/auth/logout", "POST", {});
    version.current++;
    setState({ user: null, quotes: [], loading: false, error: "" });
  };
  const saveQuote = async (input: QuoteInput) => {
    const userId = state.user?.id;
    const { quote } = await api<{ quote: SavedQuote }>(
      "/quotes",
      "POST",
      input,
    );
    setState((current) =>
      current.user?.id === userId
        ? {
            ...current,
            quotes: [quote, ...current.quotes.filter((q) => q.id !== quote.id)],
          }
        : current,
    );
  };
  const saveName = async (name: string) => {
    const { user } = await api<{ user: User }>("/account/profile", "PATCH", {
      name,
    });
    setState((current) =>
      current.user?.id === user.id ? { ...current, user } : current,
    );
  };
  return { ...state, refresh, authenticate, logout, saveQuote, saveName };
}

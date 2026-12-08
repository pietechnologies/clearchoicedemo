import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { DemoState, buildSeed } from "./data";
import { defaultRateCard } from "./pricing";

const KEY = "clearchoice-demo-v2";

interface StoreCtx {
  state: DemoState;
  set: (fn: (s: DemoState) => DemoState) => void;
  reset: () => void;
  toast: (msg: string, kind?: "ok" | "err" | "info") => void;
  toasts: { id: number; msg: string; kind: string }[];
}

const Ctx = createContext<StoreCtx | null>(null);

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const p = JSON.parse(raw); // Saved browsers from earlier builds may hold illustrative rates (version < 3). Clear them: prices are set by Clear Choice later.
      if (p && p.leads) return { ...buildSeed(), ...p, rateCard: !p.rateCardVersion || p.rateCardVersion < 3 ? defaultRateCard() : (p.rateCard ?? defaultRateCard()), rateCardVersion: 3 }; }
  } catch { /* ignore */ }
  return buildSeed();
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(load);
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ } }, [state]);

  const toast = (msg: string, kind: "ok" | "err" | "info" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  };

  const value = useMemo<StoreCtx>(() => ({
    state,
    set: (fn) => setState((s) => fn(s)),
    reset: () => { setState(buildSeed()); toast("Demo data reset to sample dataset."); },
    toast, toasts,
  }), [state, toasts]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}

export function uid(prefix: string) { return `${prefix}-${Date.now().toString(36)}-${Math.floor(Math.random() * 999)}`; }

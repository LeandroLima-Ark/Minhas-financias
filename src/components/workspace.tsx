"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { localDay } from "@/lib/ledger";
import { useLedger } from "@/lib/use-ledger";

type WorkspaceState = ReturnType<typeof useLedger> & {
  month: string;
  setMonth: (month: string) => void;
};
const Context = createContext<WorkspaceState | null>(null);

export function Workspace({ children }: { children: ReactNode }) {
  const [month, setMonth] = useState(() => localDay().slice(0, 7));
  const ledger = useLedger();
  return (
    <Context.Provider value={{ ...ledger, month, setMonth }}>
      {children}
    </Context.Provider>
  );
}

export function useWorkspace() {
  const state = useContext(Context);
  if (!state) throw new Error("Área financeira indisponível");
  return state;
}

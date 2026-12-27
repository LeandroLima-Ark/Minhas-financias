import { useSyncExternalStore } from "react";
import { useAuth } from "./supabase";
import { decode } from "./backup";
import { empty, type Ledger } from "./ledger";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("ledger", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("ledger", refresh);
  };
}

export function useLedger() {
  const { user } = useAuth();
  const key = "financas:v1:" + (user?.id ?? "local");
  const raw = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key);
      } catch {
        return "";
      }
    },
    () => undefined,
  );
  let data: Ledger | undefined;
  try {
    if (raw !== undefined) data = raw === null ? empty : decode(raw);
  } catch {
    /* Preserva os dados em caso de erro de leitura. */
  }

  function save(next: Ledger) {
    try {
      if (localStorage.getItem(key) !== raw) {
        window.dispatchEvent(new Event("ledger"));
        alert("Os dados mudaram em outra aba. Revise e tente novamente.");
        return false;
      }
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event("ledger"));
      return true;
    } catch {
      alert("Falha ao salvar. Confira o espaço e as permissões do navegador.");
      return false;
    }
  }
  return { data, save, loading: raw === undefined };
}

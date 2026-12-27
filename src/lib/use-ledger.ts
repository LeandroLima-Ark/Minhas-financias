import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useAuth } from "./supabase";
import { decode } from "./backup";
import { empty, type Ledger } from "./ledger";
import { readCloud, writeCloud, table, type Snapshot } from "./cloud";

const localKey = "financas:v1:local";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener("ledger", refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener("ledger", refresh);
  };
}

function localRead() {
  try {
    return localStorage.getItem(localKey);
  } catch {
    return "";
  }
}

export function useLedger() {
  const { client, user, configured } = useAuth();
  const id = user?.id;
  const raw = useSyncExternalStore(
    subscribe,
    configured ? () => undefined : localRead,
    () => undefined,
  );
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const active = useRef(false);
  const accept = useCallback((next: Snapshot) => {
    setSnapshot((old) => (old && old.revision >= next.revision ? old : next));
    setError("");
  }, []);
  const refresh = useCallback(async () => {
    if (!client || !id) return;
    try {
      const next = await readCloud(client, id);
      if (active.current) accept(next);
    } catch {
      if (active.current)
        setError(
          "Falha na sincronização. Confira a conexão e a configuração do Supabase.",
        );
    }
  }, [client, id, accept]);

  useEffect(() => {
    active.current = true;
    if (!client || !id)
      return () => {
        active.current = false;
      };
    const channel = client
      .channel("ledger:" + id)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table, filter: "user_id=eq." + id },
        refresh,
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") void refresh();
      });
    const check = () => {
      if (!document.hidden) void refresh();
    };
    const timer = setInterval(check, 60000);
    window.addEventListener("online", check);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    const initial = setTimeout(refresh, 0);
    return () => {
      clearTimeout(initial);
      active.current = false;
      clearInterval(timer);
      window.removeEventListener("online", check);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
      void client.removeChannel(channel);
    };
  }, [client, id, refresh]);

  let data = snapshot?.data;
  let problem = error;
  if (!configured && raw !== undefined) {
    try {
      data = raw === null ? empty : decode(raw);
    } catch {
      problem = "Falha ao ler os dados locais.";
    }
  }

  async function save(next: Ledger) {
    if (!active.current || busy.current) return false;
    if (!configured) {
      try {
        if (localStorage.getItem(localKey) !== raw) {
          window.dispatchEvent(new Event("ledger"));
          alert(
            "Os dados mudaram em outra aba. Reabra e revise antes de salvar.",
          );
          return false;
        }
        localStorage.setItem(localKey, JSON.stringify(next));
        window.dispatchEvent(new Event("ledger"));
        return true;
      } catch {
        alert(
          "Falha ao salvar. Confira o espaço e as permissões do navegador.",
        );
        return false;
      }
    }
    if (!client || !id || !snapshot) return false;
    busy.current = true;
    setSaving(true);
    try {
      const saved = await writeCloud(client, id, snapshot.revision, next);
      if (!active.current) return false;
      if (saved) {
        accept(saved);
        return true;
      }
      await refresh();
      alert(
        "Outra alteração foi salva antes desta. Feche o formulário e revise os dados atualizados.",
      );
    } catch {
      if (active.current) {
        setError("Não foi possível confirmar a gravação.");
        alert(
          "Falha ao confirmar a gravação. Confira a conexão e revise os dados antes de tentar novamente.",
        );
        void refresh();
      }
    } finally {
      busy.current = false;
      setSaving(false);
    }
    return false;
  }
  return {
    data,
    save,
    loading: !data && !problem,
    error: problem,
    saving,
    refresh,
    cloud: configured,
    revision: snapshot?.revision,
  };
}


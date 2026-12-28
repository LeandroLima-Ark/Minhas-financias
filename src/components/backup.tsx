"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { decode } from "@/lib/backup";
import { localDay } from "@/lib/ledger";
import { useAuth } from "@/lib/supabase";
import { useWorkspace } from "./workspace";

export function Backup() {
  const { data, save, loading, cloud, error, saving, refresh } = useWorkspace();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  return (
    <section className="panel grid gap-4 content-start">
      <h2>Backup e importação</h2>
      <p>
        {cloud
          ? "A restauração altera os dados da conta em todos os dispositivos."
          : "Os lançamentos e limites ficam somente neste navegador."}{" "}
        Guarde uma cópia em local seguro antes de trocar de aparelho ou limpar
        os dados. O arquivo contém seus valores em texto aberto.
      </p>
      <button
        className="action"
        disabled={!data}
        onClick={() => {
          const url = URL.createObjectURL(
            new Blob([JSON.stringify(data)], { type: "application/json" }),
          );
          const link = document.createElement("a");
          link.href = url;
          link.download = "financas-" + localDay() + ".json";
          link.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }}
      >
        <Download size={18} />
        Baixar backup
      </button>
      {cloud && user && data && (
        <button
          className="choice"
          disabled={saving}
          onClick={async () => {
            setMessage("");
            try {
              const sources = ["financas:v1:" + user.id, "financas:v1:local"];
              const entries = [...data.entries];
              const ids = new Set(entries.map((e) => e.id));
              const limits = { ...data.limits };
              const goals = { ...data.goals };
              const monthlyLimits = { ...data.monthlyLimits };
              let months = 0,
                targets = 0;
              for (const key of sources) {
                const raw = localStorage.getItem(key);
                if (raw === null) continue;
                const local = decode(raw);
                for (const entry of local.entries) {
                  if (!ids.has(entry.id)) {
                    entries.push(entry);
                    ids.add(entry.id);
                  }
                }
                for (const [month, goal] of Object.entries(local.goals ?? {})) {
                  if (!goals[month]) {
                    goals[month] = goal;
                    targets++;
                  }
                }
                for (const [month, plan] of Object.entries(
                  local.monthlyLimits ?? {},
                )) {
                  if (!monthlyLimits[month]) {
                    monthlyLimits[month] = plan;
                    months++;
                  }
                }
                for (const [name, value] of Object.entries(local.limits))
                  limits[name] ??= value;
              }
              const added = entries.length - data.entries.length;
              const budgets =
                Object.keys(limits).length - Object.keys(data.limits).length;
              if (!added && !budgets && !months && !targets)
                return setMessage(
                  "Nenhum dado novo encontrado neste navegador.",
                );
              if (
                confirm(
                  "Importar " +
                    added +
                    " lançamento(s) e " +
                    budgets +
                    " limite(s) gerais e " +
                    months +
                    " orçamento(s) e " +
                    targets +
                    " meta(s) para " +
                    user.email +
                    "? Inclui o perfil sem login. Confirme apenas se os dados deste navegador forem seus. Os dados atuais da conta serão preservados.",
                ) &&
                (await save({ ...data, entries, limits, monthlyLimits, goals }))
              )
                setMessage("Dados importados. A cópia local foi mantida.");
            } catch {
              setMessage(
                "Não foi possível ler o histórico local. Nenhum dado foi importado.",
              );
            }
          }}
        >
          Importar histórico deste navegador
        </button>
      )}
      <details>
        <summary className="py-2">Restaurar backup</summary>
        <p className="negative my-3">
          O arquivo escolhido substituirá os dados atuais após sua confirmação.
        </p>
        <label>
          <span className="flex gap-2">
            <Upload size={18} />
            Restaurar arquivo JSON
          </span>
          <input
            type="file"
            accept=".json"
            disabled={loading || saving || (cloud && !data)}
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              e.target.value = "";
              setMessage("");
              try {
                const restored = decode(await file.text());
                if (
                  confirm(
                    "Substituir todos os lançamentos, limites e metas deste perfil pelo conteúdo do arquivo?",
                  ) &&
                  (await save(restored))
                )
                  setMessage("Backup restaurado.");
              } catch {
                setMessage("Arquivo inválido. Seus dados foram mantidos.");
              }
            }}
          />
        </label>
      </details>
      {error && (
        <p role="alert">
          {error} {cloud && <button onClick={refresh}>Tentar novamente</button>}
        </p>
      )}
      <p role="status">{message}</p>
    </section>
  );
}

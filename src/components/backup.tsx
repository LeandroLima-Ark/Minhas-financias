"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { decode } from "@/lib/backup";
import { localDay } from "@/lib/ledger";
import { useLedger } from "@/lib/use-ledger";

export function Backup() {
  const { data, save, loading, cloud, error, saving, refresh } = useLedger();
  const [message, setMessage] = useState("");
  return (
    <section className="panel grid gap-4 mt-5">
      <h2>Backup dos dados</h2>
      <p>
        {cloud
          ? "A restauração altera os dados da conta em todos os dispositivos."
          : "Os lançamentos e limites ficam somente neste navegador."}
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
                  "Substituir todos os lançamentos e limites deste perfil pelo conteúdo do arquivo?",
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
      {error && (
        <p role="alert">
          {error} {cloud && <button onClick={refresh}>Tentar novamente</button>}
        </p>
      )}
      <p role="status">{message}</p>
    </section>
  );
}

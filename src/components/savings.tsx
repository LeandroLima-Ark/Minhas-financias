import { useState } from "react";
import { PiggyBank } from "lucide-react";
import { money, parseMoney, type Ledger } from "@/lib/ledger";

export function Savings({
  data,
  month,
  save,
  surplus,
}: {
  data: Ledger;
  month: string;
  save: (next: Ledger) => Promise<boolean>;
  surplus: number;
}) {
  const [commit, setCommit] = useState<typeof save | null>(null);
  const [error, setError] = useState("");
  const goal = data.goals?.[month] ?? 0;
  const possible = Math.max(0, surplus);
  const label = new Date(month + "-01T12:00").toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
  return (
    <section className="panel savings">
      <div className="bar flex-wrap">
        <h2>
          <PiggyBank size={20} />
          Meta de economia
        </h2>
        {!commit && (
          <button
            className="positive py-2 font-semibold"
            onClick={() => setCommit(() => save)}
          >
            {goal ? "Editar meta" : "Definir meta"}
          </button>
        )}
      </div>
      {commit ? (
        <form
          className="grid gap-3 mt-3"
          onSubmit={async (e) => {
            e.preventDefault();
            const value = String(
              new FormData(e.currentTarget).get("goal"),
            ).trim();
            const cents = parseMoney(value);
            if (value && !cents)
              return setError(
                "Digite um valor positivo ou deixe em branco para remover.",
              );
            const goals = { ...data.goals };
            if (cents) goals[month] = cents;
            else delete goals[month];
            if (await commit({ ...data, goals })) {
              setError("");
              setCommit(null);
            }
          }}
        >
          <label>
            Quanto quer guardar em {label}? (R$)
            <input
              name="goal"
              inputMode="decimal"
              placeholder="0,00"
              defaultValue={
                goal ? (goal / 100).toFixed(2).replace(".", ",") : ""
              }
            />
          </label>
          <small>Deixe em branco para remover a meta deste mês.</small>
          {error && (
            <p role="alert" className="negative">
              {error}
            </p>
          )}
          <div className="flex gap-4">
            <button className="action">Salvar meta</button>
            <button
              type="button"
              onClick={() => {
                setCommit(null);
                setError("");
              }}
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : goal ? (
        <div className="mt-3">
          <div className="bar flex-wrap">
            <span>Meta de {money(goal)}</span>
            <b className={possible >= goal ? "positive" : "text-amber-300"}>
              {possible >= goal
                ? "Meta coberta pela previsão"
                : `Faltam ${money(goal - possible)} para a meta`}
            </b>
          </div>
          <progress
            aria-label="Cobertura prevista da meta"
            className="w-full h-2 positive my-2"
            max={goal}
            value={Math.min(goal, possible)}
          />
          <small>
            A previsão considera o que sobra depois das despesas. O aplicativo
            não movimenta dinheiro.
          </small>
        </div>
      ) : (
        <small>
          Escolha quanto reservar em {label}. A meta reduz o dinheiro livre do
          mês.
        </small>
      )}
    </section>
  );
}

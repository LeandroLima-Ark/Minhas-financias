import { Projection } from "./projection";
import { Savings } from "./savings";
import { limitStatus, monthlyPlan } from "@/lib/planning";
import { PlanSummary } from "./plan-summary";
import { useState } from "react";

import {
  categories,
  money,
  parseMoney,
  shift,
  type Ledger,
  type Row,
} from "@/lib/ledger";

const colors = [
  "#70e5bf",
  "#9e9aff",
  "#5cbaff",
  "#f8ad79",
  "#ee82bd",
  "#f5d471",
  "#6fd7ee",
  "#a6de78",
  "#b7c2db",
];

export function Budget({
  month,
  addIncome,
  data,
  list,
  save,
}: {
  month: string;
  addIncome: () => void;
  data: Ledger;
  list: Row[];
  save: (next: Ledger) => Promise<boolean>;
}) {
  const [commit, setCommit] = useState<typeof save | null>(null);
  const editing = !!commit;
  const setEditing = (open: boolean) => setCommit(open ? () => save : null);
  const [error, setError] = useState("");
  const plan = monthlyPlan(list, data.goals?.[month]);
  const current = data.monthlyLimits?.[month] ?? data.limits;
  const previous = data.monthlyLimits?.[shift(month, -1)] ?? data.limits;
  const groups = categories.expense
    .map((name, i) => ({
      name,
      color: colors[i],
      limit: current[name] || 0,
      amount: list.reduce(
        (sum, r) =>
          sum + (r.kind === "expense" && r.category === name ? r.cents : 0),
        0,
      ),
    }))
    .filter((g) => g.amount || g.limit)
    .sort((a, b) => b.amount - a.amount);
  const alerts = groups.filter((g) => limitStatus(g.amount, g.limit));
  const total = groups.reduce((sum, g) => sum + g.amount, 0);
  let angle = 0;
  const stops = groups.map(({ amount, color }) => {
    const start = angle;
    angle += (360 * amount) / (total || 1);
    return color + " " + start + "deg " + angle + "deg";
  });
  return (
    <div className="planning">
      <PlanSummary plan={plan} addIncome={addIncome} />
      <Savings data={data} month={month} save={save} surplus={plan.surplus} />
      <section className="panel budget">
        <div className="bar">
          <h2>{editing ? "Limites mensais" : "Gastos por categoria"}</h2>
          {!editing && (
            <button className="action" onClick={() => setEditing(true)}>
              {Object.keys(current).length
                ? "Editar limites"
                : "Definir limites"}
            </button>
          )}
        </div>
        {editing ? (
          <form
            className="limits-form grid gap-2 mt-4"
            onSubmit={async (e) => {
              e.preventDefault();
              const fields = new FormData(e.currentTarget);
              const limits: Ledger["limits"] = {};
              for (const name of categories.expense) {
                const value = String(fields.get(name)).trim();
                if (!value) continue;
                const cents = parseMoney(value);
                if (!cents)
                  return setError("Confira o limite de " + name + ".");
                limits[name] = cents;
              }
              if (
                await commit({
                  ...data,
                  monthlyLimits: { ...data.monthlyLimits, [month]: limits },
                })
              ) {
                setEditing(false);
                setError("");
              }
            }}
          >
            <small>
              Alterações valem só para{" "}
              {new Date(month + "-01T12:00").toLocaleDateString("pt-BR", {
                month: "long",
                year: "numeric",
              })}
              . Deixe em branco para remover.
            </small>
            {month > "1900-01" && Object.keys(previous).length > 0 && (
              <button
                type="button"
                className="positive py-2"
                onClick={(e) => {
                  const form = e.currentTarget.form!;
                  for (const name of categories.expense) {
                    const input = form.elements.namedItem(
                      name,
                    ) as HTMLInputElement;
                    input.value = previous[name]
                      ? (previous[name] / 100).toFixed(2).replace(".", ",")
                      : "";
                  }
                }}
              >
                Copiar limites do mês anterior
              </button>
            )}
            {categories.expense.map((name) => (
              <label className="grid grid-cols-2 items-center" key={name}>
                {name}
                <input
                  name={name}
                  inputMode="decimal"
                  placeholder="Sem limite"
                  defaultValue={
                    current[name]
                      ? (current[name] / 100).toFixed(2).replace(".", ",")
                      : ""
                  }
                />
              </label>
            ))}
            <p className="negative" role="alert">
              {error}
            </p>
            <button className="action">Salvar limites</button>
            <button type="button" onClick={() => setEditing(false)}>
              Cancelar
            </button>
          </form>
        ) : (
          <>
            {alerts.length > 0 && (
              <aside className="limit-alerts" role="status">
                <b>Atenção aos limites</b>
                {alerts.map(({ name, amount, limit }) => {
                  const status = limitStatus(amount, limit);
                  return (
                    <div className="bar" key={name}>
                      <span>
                        {name} · {Math.floor((100 * amount) / limit)}% usado
                      </span>
                      <b className={status === "exceeded" ? "negative" : ""}>
                        {status === "exceeded"
                          ? money(amount - limit) + " acima do limite"
                          : status === "reached"
                            ? "Limite atingido"
                            : "Restam " + money(limit - amount)}
                      </b>
                    </div>
                  );
                })}
              </aside>
            )}
            <div className="budget-content">
              <div className="budget-overview">
                <div
                  className="budget-ring"
                  style={{
                    background: total
                      ? "conic-gradient(" + stops.join(",") + ")"
                      : "#23324a",
                  }}
                >
                  <div>
                    <small>Total previsto</small>
                    <b>{money(total)}</b>
                  </div>
                </div>
                <small>Inclui despesas pagas e pendentes.</small>
              </div>
              <div>
                {!groups.length && (
                  <div className="empty">
                    <b>Planeje os gastos do mês</b>Defina um limite para cada
                    categoria ou adicione uma despesa.
                  </div>
                )}
                {groups.map(({ name, limit, amount, color }) => (
                  <div key={name} className="budget-row">
                    <div className="bar">
                      <span>
                        <i style={{ background: color }} />
                        {name}
                      </span>
                      <b>{money(amount)}</b>
                    </div>
                    {limit > 0 && (
                      <>
                        <progress
                          aria-label={"Uso do limite de " + name}
                          className="block w-full h-2 my-2"
                          style={{
                            color:
                              amount > limit
                                ? "#ff91a1"
                                : limitStatus(amount, limit)
                                  ? "#f5c66c"
                                  : color,
                          }}
                          value={Math.min(amount, limit)}
                          max={limit}
                        />
                        <small className={amount > limit ? "negative" : ""}>
                          {amount > limit
                            ? money(amount - limit) + " acima do limite"
                            : money(limit - amount) + " disponíveis"}{" "}
                          · Limite {money(limit)}
                        </small>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </section>
      <Projection month={month} data={data} />
    </div>
  );
}

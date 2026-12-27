import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import {
  categories,
  money,
  parseMoney,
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
  data,
  list,
  save,
}: {
  data: Ledger;
  list: Row[];
  save: (next: Ledger) => Promise<boolean>;
}) {
  const [commit, setCommit] = useState<typeof save | null>(null);
  const editing = !!commit;
  const setEditing = (open: boolean) => setCommit(open ? () => save : null);
  const [error, setError] = useState("");
  const groups = categories.expense
    .map((name, i) => ({
      name,
      color: colors[i],
      limit: data.limits[name] || 0,
      amount: list.reduce(
        (sum, r) =>
          sum + (r.kind === "expense" && r.category === name ? r.cents : 0),
        0,
      ),
    }))
    .filter((g) => g.amount || g.limit)
    .sort((a, b) => b.amount - a.amount);
  const total = groups.reduce((sum, g) => sum + g.amount, 0);
  let angle = 0;
  const stops = groups.map(({ amount, color }) => {
    const start = angle;
    angle += (360 * amount) / (total || 1);
    return color + " " + start + "deg " + angle + "deg";
  });
  return (
    <section className="panel">
      <div className="bar">
        <h2>Gastos por categoria</h2>
        <button
          className="add"
          aria-label="Configurar limites"
          onClick={() => setEditing(!editing)}
        >
          <SlidersHorizontal size={17} />
        </button>
      </div>
      {editing ? (
        <form
          className="grid gap-2 mt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget);
            const limits: Ledger["limits"] = {};
            for (const name of categories.expense) {
              const value = String(fields.get(name)).trim();
              if (!value) continue;
              const cents = parseMoney(value);
              if (!cents) return setError("Confira o limite de " + name + ".");
              limits[name] = cents;
            }
            if (await commit({ ...data, limits })) {
              setEditing(false);
              setError("");
            }
          }}
        >
          <small>
            Limites em reais para todos os meses. Deixe em branco para remover.
          </small>
          {categories.expense.map((name) => (
            <label className="grid grid-cols-2 items-center" key={name}>
              {name}
              <input
                name={name}
                inputMode="decimal"
                placeholder="Sem limite"
                defaultValue={
                  data.limits[name]
                    ? (data.limits[name] / 100).toFixed(2).replace(".", ",")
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
          {groups.map(({ name, limit, amount, color }) => (
            <div key={name} className="mb-4">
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
                    className="block w-full h-2 my-2"
                    style={{ color: amount > limit ? "#ff91a1" : color }}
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
          <small className="block text-center">
            {groups.length
              ? "Inclui despesas pagas e pendentes."
              : "Suas despesas aparecerão aqui."}
          </small>
          <button
            className="positive w-full mt-4 font-semibold"
            onClick={() => setEditing(true)}
          >
            Definir limites mensais
          </button>
        </>
      )}
    </section>
  );
}

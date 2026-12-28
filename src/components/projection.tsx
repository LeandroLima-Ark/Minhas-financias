import { CalendarRange, ChevronRight } from "lucide-react";
import { money, rows, shift, type Ledger } from "@/lib/ledger";
import { monthlyPlan } from "@/lib/planning";
import { useWorkspace } from "./workspace";

export function Projection({ data, month }: { data: Ledger; month: string }) {
  const { setMonth } = useWorkspace();
  const next = Array.from({ length: 6 }, (_, index) => index + 1)
    .filter(
      (n) =>
        n <=
        (9999 - Number(month.slice(0, 4))) * 12 + 12 - Number(month.slice(5)),
    )
    .map((n) => shift(month, n));
  if (!next.length) return null;
  return (
    <section className="panel projection">
      <h2>
        <CalendarRange size={20} />
        Projeção dos próximos meses
      </h2>
      <small>
        Previsão mensal com base nos lançamentos e metas cadastrados. Parcelas
        já fazem parte das despesas. Selecione um mês para ver os detalhes.
      </small>
      <div className="projection-row projection-head" aria-hidden="true">
        {[
          "Mês",
          "Renda",
          "Despesas",
          "Parcelas incluídas",
          "Meta",
          "Livre",
        ].map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      {next.map((period) => {
        const plan = monthlyPlan(rows(data, period), data.goals?.[period]);
        const label = new Date(period + "-01T12:00").toLocaleDateString(
          "pt-BR",
          { month: "short", year: "numeric" },
        );
        const fields = [
          ["Renda", plan.income],
          ["Despesas", plan.expenses],
          ["Parcelas incluídas", plan.installments],
          ["Meta", plan.goal],
          ["Livre", plan.available],
        ] as const;
        return (
          <button
            type="button"
            className="projection-row"
            key={period}
            onClick={() => {
              setMonth(period);
              window.scrollTo({ top: 0 });
            }}
          >
            <b>
              {label} <ChevronRight size={14} />
            </b>
            {fields.map(([name, amount]) => (
              <span
                key={name}
                className={
                  name === "Livre" ? (amount < 0 ? "negative" : "positive") : ""
                }
              >
                <small>{name}</small>
                {money(amount)}
              </span>
            ))}
          </button>
        );
      })}
    </section>
  );
}

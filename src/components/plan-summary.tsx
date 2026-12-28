import { Wallet, ReceiptText, Coins } from "lucide-react";
import { money } from "@/lib/ledger";
import { monthlyPlan } from "@/lib/planning";

export function PlanSummary({
  plan,
  addIncome,
}: {
  plan: ReturnType<typeof monthlyPlan>;
  addIncome: () => void;
}) {
  return (
    <div className="plan-cards">
      <section className="panel hero">
        <h2>
          <Coins size={18} />
          {plan.available < 0
            ? plan.surplus < 0
              ? "Déficit previsto"
              : "Falta para reservar a meta"
            : "Dinheiro livre previsto"}
        </h2>
        <strong className={plan.available < 0 ? "negative" : ""}>
          {money(plan.available)}
        </strong>
        <small>
          Renda prevista menos despesas pagas e pendentes
          {plan.goal > 0 ? ` e a meta de ${money(plan.goal)}` : ""}.
        </small>
        <div className="bar">
          <small>Só com a renda recebida</small>
          <b>{money(plan.covered)}</b>
        </div>
      </section>
      <section className="panel">
        <h2>
          <Wallet size={18} />
          Renda prevista
        </h2>
        <strong>{money(plan.income)}</strong>
        <div className="bar">
          <small>Salários</small>
          <span>{money(plan.salary)}</span>
        </div>
        <div className="bar">
          <small>Outras receitas</small>
          <span>{money(plan.other)}</span>
        </div>
        {plan.income > 0 ? (
          <small>Já recebido {money(plan.received)}</small>
        ) : (
          <button className="positive text-left" onClick={addIncome}>
            + Adicionar receita
          </button>
        )}
      </section>
      <section className="panel">
        <h2>
          <ReceiptText size={18} />
          Despesas previstas
        </h2>
        <strong>{money(plan.expenses)}</strong>
        <div className="bar">
          <small>Fixas</small>
          <span>{money(plan.fixed)}</span>
        </div>
        <div className="bar">
          <small>Variáveis</small>
          <span>{money(plan.variable)}</span>
        </div>
        <small>
          {money(plan.expenses - plan.paid)} a pagar
          {plan.installments > 0 &&
            ` · Parcelas incluídas no total de despesas (${money(plan.installments)})`}
        </small>
      </section>
    </div>
  );
}

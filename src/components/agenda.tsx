import { useState } from "react";
import { localDay, money, type Row } from "@/lib/ledger";
import { Movements } from "./movements";

export function Agenda({
  list,
  edit,
  create,
}: {
  list: Row[];
  edit: (r: Row) => void;
  create: (mode: "monthly" | "split") => void;
}) {
  const [tab, setTab] = useState("Pendentes");
  const today = localDay();
  const sorted = [...list].reverse();
  const pending = sorted.filter((r) => !r.done);
  const fixed = sorted.filter((r) => r.monthly && !r.installment);
  const plans = sorted.filter((r) => r.installment);
  const tabs = [
    ["Pendentes", pending],
    ["Fixas", fixed],
    ["Parcelas", plans],
  ] as const;
  const sum = (kind: Row["kind"]) =>
    money(pending.reduce((n, r) => (r.kind === kind ? n + r.cents : n), 0));
  const groups = [
    ["Em atraso", pending.filter((r) => r.date < today)],
    ["Hoje", pending.filter((r) => r.date === today)],
    ["A vencer", pending.filter((r) => r.date > today)],
  ] as const;
  return (
    <>
      <div className="agenda-summary panel">
        <div>
          <small>A pagar</small>
          <strong className="negative">{sum("expense")}</strong>
        </div>
        <div>
          <small>A receber</small>
          <strong className="positive">{sum("income")}</strong>
        </div>
        <div>
          <small>Em atraso</small>
          <strong>{groups[0][1].length}</strong>
        </div>
      </div>
      <section className="panel">
        <div className="switcher" role="group" aria-label="Mostrar na agenda">
          {tabs.map(([name, items]) => (
            <button
              className="choice"
              key={name}
              aria-pressed={tab === name}
              onClick={() => setTab(name)}
            >
              {name} <small>{items.length}</small>
            </button>
          ))}
        </div>
        {tab === "Pendentes" ? (
          <>
            {!pending.length && <p className="empty">Tudo em dia neste mês.</p>}
            {groups.map(
              ([name, items]) =>
                items.length > 0 && (
                  <section key={name} className="day">
                    <h2>{name}</h2>
                    <Movements items={items} edit={edit} empty="" />
                  </section>
                ),
            )}
          </>
        ) : (
          <>
            <div className="bar flex-wrap mt-5">
              <h2>
                {tab === "Fixas"
                  ? "Receitas e despesas mensais"
                  : "Compras parceladas"}
              </h2>
              <button
                className="positive py-2"
                onClick={() => create(tab === "Fixas" ? "monthly" : "split")}
              >
                {tab === "Fixas"
                  ? "+ Novo lançamento mensal"
                  : "+ Nova compra parcelada"}
              </button>
            </div>
            <Movements
              items={tab === "Fixas" ? fixed : plans}
              edit={edit}
              empty={
                tab === "Fixas"
                  ? "Sem lançamentos fixos neste mês."
                  : "Sem parcelas neste mês."
              }
            />
          </>
        )}
      </section>
    </>
  );
}

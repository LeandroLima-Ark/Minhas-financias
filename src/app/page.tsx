"use client";

import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  ReceiptText,
  Wallet,
  Circle,
  CircleCheck,
  Pencil,
  Search,
} from "lucide-react";
import {
  categories,
  change,
  createSeries,
  inMonth,
  localDay,
  money,
  rows,
  shift,
  totals,
  type Row,
} from "@/lib/ledger";
import { useLedger } from "@/lib/use-ledger";
import { Budget } from "@/components/budget";
import { Editor } from "@/components/editor";

export default function Home() {
  const { data, save, loading, error, saving, refresh, cloud } = useLedger();
  const today = localDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [draft, setDraft] = useState<{ item: Row; commit: typeof save } | null>(
    null,
  );
  const item = draft?.item;
  const setItem = (row: Row | null) =>
    setDraft(row ? { item: row, commit: save } : null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  if (!data)
    return (
      <p role="status">
        {loading ? "Carregando…" : error}
        {cloud && error && (
          <button className="action" onClick={refresh}>
            Tentar novamente
          </button>
        )}
      </p>
    );
  const list = rows(data, month);
  const { income, expense, balance, forecast } = totals(list);
  const pending = list.filter((r) => !r.done).reverse();
  const visible = list.filter(
    (r) =>
      (!filter || (filter === "pending" ? !r.done : r.kind === filter)) &&
      (r.title + " " + r.category)
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  function create(kind: Row["kind"]) {
    setItem({
      kind,
      id: "",
      category: categories[kind][0],
      title: "",
      date: inMonth(today, month),
      cents: 0,
      done: month <= today.slice(0, 7),
      monthly: false,
    });
  }
  return (
    <>
      <div className="bar heading">
        <div>
          <h1>Visão geral</h1>
          {cloud && (
            <small role="status">
              {saving ? "Salvando…" : error || "Dados na nuvem"}
            </small>
          )}
        </div>
        <div className="period">
          <button
            aria-label="Mês anterior"
            disabled={month === "1900-01"}
            onClick={() => setMonth(shift(month, -1))}
          >
            <ChevronLeft />
          </button>
          <button
            title="Voltar ao mês atual"
            onClick={() => setMonth(today.slice(0, 7))}
          >
            <CalendarDays size={17} />
            {new Date(month + "-01T12:00").toLocaleDateString("pt-BR", {
              month: "long",
              year: "numeric",
            })}
          </button>
          <button
            aria-label="Próximo mês"
            disabled={month === "9999-12"}
            onClick={() => setMonth(shift(month, 1))}
          >
            <ChevronRight />
          </button>
        </div>
        <button className="action" onClick={() => create("expense")}>
          <Plus size={19} />
          Novo lançamento
        </button>
      </div>
      <section className="summary">
        <div className="panel hero">
          <svg
            viewBox="0 0 400 180"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {Array.from({ length: 26 }, (_, i) => (
              <path
                key={i}
                d={`M 40 205 Q 190 ${100 + i * 5} 280 ${103 + i * 3} T 430 ${-40 + i * 6}`}
              />
            ))}
          </svg>
          <span>
            <Wallet size={18} />
            Saldo do mês
          </span>
          <strong>{money(balance)}</strong>
          <small>Previsto {money(forecast)}</small>
        </div>
        {(["income", "expense"] as const).map((kind) => {
          const inc = kind === "income";
          return (
            <div className="panel" key={kind}>
              <div className="bar">
                <span>
                  {inc ? (
                    <ArrowDownLeft className="badge positive" />
                  ) : (
                    <ArrowUpRight className="badge negative" />
                  )}
                  {inc ? "Receitas" : "Despesas"}
                </span>
                <button
                  className="add"
                  aria-label={inc ? "Nova receita" : "Nova despesa"}
                  onClick={() => create(kind)}
                >
                  <Plus size={18} />
                </button>
              </div>
              <strong>{money(inc ? income : expense)}</strong>
              <small>
                {inc ? "A receber" : "A pagar"}{" "}
                {money(
                  list.reduce(
                    (sum, r) =>
                      sum + (!r.done && r.kind === kind ? r.cents : 0),
                    0,
                  ),
                )}
              </small>
            </div>
          );
        })}
      </section>
      {pending.length > 0 && (
        <button
          className="notice"
          onClick={() => {
            setFilter("pending");
            setQuery("");
          }}
        >
          <CalendarDays size={18} />
          <span>
            {pending.length} {pending.length === 1 ? "pendente" : "pendentes"} ·{" "}
            {pending.filter((r) => r.date < today).length} em atraso
          </span>
          <b>
            {pending[0].title} · dia {pending[0].date.slice(8)}
          </b>
          <ChevronRight size={17} />
        </button>
      )}
      <div className="details">
        <section className="panel">
          <div className="bar">
            <h2>Movimentações</h2>
            <select
              className="filter"
              aria-label="Filtrar movimentações"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Todas</option>
              <option value="income">Receitas</option>
              <option value="expense">Despesas</option>
              <option value="pending">Pendentes</option>
            </select>
          </div>
          {(list.length > 0 || query) && (
            <label className="search">
              <Search size={17} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar descrição ou categoria"
              />
            </label>
          )}
          {!visible.length && (
            <div className="empty">
              <ReceiptText size={38} />
              <b>{list.length ? "Nenhum resultado" : "Nenhuma movimentação"}</b>
              {list.length
                ? "Revise a busca e os filtros."
                : "Adicione uma receita ou despesa para começar."}
            </div>
          )}
          {visible.map((r) => {
            const inc = r.kind === "income";
            const status = r.done
              ? inc
                ? "Recebido"
                : "Pago"
              : r.date < today
                ? "Em atraso"
                : "Pendente";
            return (
              <div className="line" key={r.id}>
                <button
                  title={
                    r.done
                      ? "Marcar como pendente"
                      : inc
                        ? "Marcar como recebido"
                        : "Marcar como pago"
                  }
                  onClick={() => save(change(data, r, { ...r, done: !r.done }))}
                >
                  {r.done ? <CircleCheck className="positive" /> : <Circle />}
                </button>
                <button
                  className="bar flex-1 min-w-0 text-left"
                  onClick={() => setItem(r)}
                >
                  <div className="min-w-0">
                    <b className="block break-words">{r.title}</b>
                    <small>
                      {r.date.slice(8)}/{r.date.slice(5, 7)} · {r.category}{" "}
                      {r.installment
                        ? `· Parcela ${r.installment.number}/${r.installment.count}`
                        : r.monthly && "· Mensal"}{" "}
                      ·{" "}
                      <span
                        className={status === "Em atraso" ? "negative" : ""}
                      >
                        {status}
                      </span>
                    </small>
                  </div>
                  <b className={inc ? "positive" : "negative"}>
                    {inc ? "+" : "−"} {money(r.cents)}
                  </b>
                  <Pencil size={15} />
                </button>
              </div>
            );
          })}
        </section>
        <Budget data={data} list={list} save={save} />
      </div>
      {item && (
        <Editor
          item={item}
          close={() => setItem(null)}
          remove={async (future) => {
            if (
              confirm(
                future
                  ? "Excluir esta ocorrência e todas as seguintes, inclusive as já confirmadas?"
                  : "Excluir este lançamento?",
              ) &&
              (await draft.commit(change(data, item, null, future)))
            )
              setItem(null);
          }}
          submit={async (entry, monthly, plan) => {
            const next = item.id
              ? change(data, item, entry)
              : {
                  ...data,
                  entries: [
                    createSeries(
                      crypto.getRandomValues(new Uint32Array(4)).join("-"),
                      entry,
                      monthly,
                      plan,
                    ),
                    ...data.entries,
                  ],
                };
            if (await draft.commit(next)) {
              setMonth(
                shift(
                  entry.date.slice(0, 7),
                  plan ? Math.min(plan.paid, plan.count - 1) : 0,
                ),
              );
              setQuery("");
              setFilter("");
              setItem(null);
            }
          }}
        />
      )}
    </>
  );
}

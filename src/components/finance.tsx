"use client";

import { useState, useRef, useEffect } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarCheck,
  Wallet,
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
import Link from "next/link";
import { useWorkspace } from "./workspace";
import { Agenda } from "./agenda";
import { Statement } from "./statement";
import { Movements } from "./movements";
import { Budget } from "@/components/budget";
import { Editor } from "@/components/editor";

const titles = {
  home: "Visão geral",
  list: "Extrato",
  calendar: "Agenda",
  budget: "Orçamento",
};
export function Finance({ view }: { view: keyof typeof titles }) {
  const {
    data,
    save,
    loading,
    error,
    saving,
    refresh,
    cloud,
    month,
    setMonth,
  } = useWorkspace();
  const today = localDay();
  const chooser = useRef<HTMLDialogElement>(null);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(timer);
  }, [notice]);
  const [initialMode, setInitialMode] = useState("single");
  const [draft, setDraft] = useState<{ item: Row; commit: typeof save } | null>(
    null,
  );
  const item = draft?.item;
  const setItem = (row: Row | null) =>
    setDraft(row ? { item: row, commit: save } : null);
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
  function create(kind: Row["kind"], mode = "single") {
    setInitialMode(mode);
    setItem({
      kind,
      id: "",
      category: categories[kind][0],
      title: "",
      date: inMonth(today, month),
      cents: 0,
      done: mode === "single" && month <= today.slice(0, 7),
      monthly: false,
    });
  }
  return (
    <>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
      <dialog ref={chooser} aria-label="Escolher mês">
        <form
          method="dialog"
          className="grid gap-4"
          onSubmit={(event) => {
            const selected = String(
              new FormData(event.currentTarget).get("month"),
            );
            if (
              /^\d{4}-(0[1-9]|1[0-2])$/.test(selected) &&
              selected >= "1900-01"
            )
              setMonth(selected);
            else event.preventDefault();
          }}
        >
          <h2>Escolher mês</h2>
          <input
            key={month}
            aria-label="Mês e ano"
            type="month"
            name="month"
            placeholder="AAAA-MM"
            defaultValue={month}
            min="1900-01"
            max="9999-12"
            required
          />
          <button className="action">Aplicar</button>
          <button
            type="button"
            className="positive"
            onClick={() => {
              setMonth(today.slice(0, 7));
              chooser.current?.close();
            }}
          >
            Voltar ao mês atual
          </button>
          <button type="button" onClick={() => chooser.current?.close()}>
            Cancelar
          </button>
        </form>
      </dialog>
      <div className="bar heading">
        <div>
          <h1>{titles[view]}</h1>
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
            title="Escolher mês"
            onClick={() => chooser.current?.showModal()}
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
      {view === "home" && (
        <>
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

          <div className="dashboard">
            <section className="panel">
              <div className="bar">
                <h2>
                  <CalendarCheck size={19} />
                  Vencimentos em aberto
                </h2>
                <Link href="/agenda">Ver agenda</Link>
              </div>
              <Movements
                items={pending.slice(0, 4)}
                edit={setItem}
                empty="Tudo em dia neste mês."
              />
            </section>
            <section className="panel">
              <div className="bar">
                <h2>Lançamentos confirmados</h2>
                <Link href="/extrato">Ver extrato</Link>
              </div>
              <Movements
                items={list.filter((r) => r.done).slice(0, 4)}
                edit={setItem}
                empty="Nenhum pagamento ou recebimento confirmado."
              />
            </section>
          </div>
        </>
      )}
      {view === "budget" && <Budget data={data} list={list} save={save} />}
      {view === "list" && <Statement key={month} list={list} edit={setItem} />}
      {view === "calendar" && (
        <Agenda
          list={list}
          edit={setItem}
          create={(mode) => create("expense", mode)}
        />
      )}
      {item && (
        <Editor
          item={item}
          initialMode={item.id ? "single" : initialMode}
          saving={saving}
          close={() => setItem(null)}
          remove={async (future) => {
            if (
              confirm(
                future
                  ? "Excluir esta ocorrência e todas as seguintes, inclusive as já confirmadas?"
                  : "Excluir este lançamento?",
              ) &&
              (await draft.commit(change(data, item, null, future)))
            ) {
              setNotice("Lançamento excluído.");
              setItem(null);
            }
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
              setNotice(
                item.id
                  ? "Alterações salvas."
                  : plan
                    ? "Compra parcelada salva."
                    : "Lançamento salvo.",
              );
              setMonth(
                shift(
                  entry.date.slice(0, 7),
                  plan ? Math.min(plan.paid, plan.count - 1) : 0,
                ),
              );

              setItem(null);
            }
          }}
        />
      )}
    </>
  );
}

import { useState } from "react";
import { Search } from "lucide-react";
import { money, totals, type Row } from "@/lib/ledger";
import { Movements } from "./movements";

function normalize(text: string) {
  return text
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function Statement({
  list,
  edit,
}: {
  list: Row[];
  edit: (r: Row) => void;
}) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const matching = list.filter(
    (r) =>
      (!kind || r.kind === kind) &&
      (!category || category === r.category) &&
      (!status || r.done === (status === "done")) &&
      normalize(r.title + " " + r.category).includes(normalize(query)),
  );
  const filtered = query || kind || status || category;
  const days = Array.from(new Set(matching.map((r) => r.date)));
  return (
    <section className="panel">
      <div className="filters">
        <label className="search">
          <Search size={17} />
          <input
            type="search"
            aria-label="Buscar lançamentos"
            placeholder="Buscar descrição ou categoria"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Tipo"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="">Todos os tipos</option>
          <option value="income">Receitas</option>
          <option value="expense">Despesas</option>
        </select>
        <select
          aria-label="Situação"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todas as situações</option>
          <option value="pending">Pendentes</option>
          <option value="done">Confirmados</option>
        </select>
        <select
          aria-label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {Array.from(new Set(list.map((r) => r.category)))
            .sort()
            .map((c) => (
              <option key={c}>{c}</option>
            ))}
        </select>
      </div>
      <div className="bar mt-4 flex-wrap">
        <small>
          {matching.length}{" "}
          {matching.length === 1 ? "lançamento" : "lançamentos"} · Saldo
          previsto {money(totals(matching).forecast)}
        </small>
        {filtered && (
          <button
            className="positive"
            onClick={() => {
              setKind("");
              setStatus("");
              setCategory("");
              setQuery("");
            }}
          >
            Limpar filtros
          </button>
        )}
      </div>
      {!matching.length && (
        <p className="empty">
          {filtered
            ? "Nenhum resultado. Tente remover um filtro."
            : "Adicione o primeiro lançamento deste mês."}
        </p>
      )}
      {days.map((day) => {
        const items = matching.filter((r) => r.date === day);
        return (
          <section key={day} className="day">
            <div className="bar">
              <h2>
                {new Date(day + "T12:00").toLocaleDateString("pt-BR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </h2>
              <small>{money(totals(items).forecast)}</small>
            </div>
            <Movements items={items} edit={edit} empty="" />
          </section>
        );
      })}
    </section>
  );
}

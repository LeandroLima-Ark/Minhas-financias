import { useEffect, useRef, useState } from "react";
import { X, Trash2 } from "lucide-react";
import {
  inMonth,
  categories,
  parseMoney,
  type Entry,
  type Row,
} from "@/lib/ledger";

export function Editor({
  item,
  close,
  submit,
  remove,
}: {
  item: Row;
  close: () => void;
  submit: (entry: Entry, monthly: boolean) => void;
  remove: (future: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState(item.kind);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const income = kind === "income";
  return (
    <dialog ref={dialog} onCancel={close} aria-labelledby="editor-title">
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          const fields = new FormData(event.currentTarget);
          const get = (name: string) => String(fields.get(name) ?? "").trim();
          const cents = parseMoney(get("amount"));
          if (!get("title") || !cents)
            return setError(
              "Informe uma descrição e um valor positivo, como 120,50.",
            );
          submit(
            {
              kind,
              title: get("title"),
              category: get("category"),
              date: get("date"),
              done: fields.has("done"),
              cents,
            },
            fields.has("monthly"),
          );
        }}
      >
        <div className="bar">
          <h2 id="editor-title">
            {item.id ? "Editar lançamento" : "Novo lançamento"}
          </h2>
          <button type="button" aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </div>
        <div className="flex gap-2">
          {(["expense", "income"] as const).map((k) => (
            <button
              type="button"
              key={k}
              className="choice flex-1"
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
            >
              {k === "expense" ? "Despesa" : "Receita"}
            </button>
          ))}
        </div>
        <label>
          Descrição
          <input
            name="title"
            required
            maxLength={80}
            placeholder={income ? "Ex. Salário" : "Ex. Supermercado"}
            defaultValue={item.title}
          />
        </label>
        <label>
          Valor (R$)
          <input
            name="amount"
            inputMode="decimal"
            required
            placeholder="0,00"
            defaultValue={
              item.cents ? (item.cents / 100).toFixed(2).replace(".", ",") : ""
            }
          />
        </label>
        <label>
          Categoria
          <select
            key={kind}
            name="category"
            defaultValue={
              kind === item.kind ? item.category : categories[kind][0]
            }
          >
            {categories[kind].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Data ou vencimento
          <input
            type="date"
            name="date"
            required
            min={item.monthly ? item.date.slice(0, 8) + "01" : "1900-01-01"}
            max={
              item.monthly
                ? inMonth("9999-12-31", item.date.slice(0, 7))
                : "9999-12-31"
            }
            defaultValue={item.date}
          />
        </label>
        <label>
          <input type="checkbox" name="done" defaultChecked={item.done} />
          {income ? "Já recebi" : "Já paguei"}
        </label>
        {!item.id && (
          <label>
            <input type="checkbox" name="monthly" />
            Repetir todo mês
          </label>
        )}
        {item.monthly && (
          <small>
            Alterações valem apenas para este mês. Para mudar o valor fixo,
            encerre a série e cadastre outra.
          </small>
        )}
        {error && (
          <p role="alert" className="negative">
            {error}
          </p>
        )}
        <button className="action">Salvar lançamento</button>
        {item.id && (
          <button
            type="button"
            className="negative flex items-center justify-center gap-2"
            onClick={() => remove(false)}
          >
            <Trash2 size={16} />
            {item.monthly ? "Excluir só este mês" : "Excluir lançamento"}
          </button>
        )}
        {item.monthly && (
          <button
            type="button"
            className="negative"
            onClick={() => remove(true)}
          >
            Excluir este mês e os seguintes
          </button>
        )}
      </form>
    </dialog>
  );
}

import { useEffect, useRef, useState } from "react";
import { X, Trash2 } from "lucide-react";
import {
  inMonth,
  installmentValue,
  money,
  shift,
  validPlan,
  type Installments,
  categories,
  parseMoney,
  type Entry,
  type Row,
} from "@/lib/ledger";

export function Editor({
  item,
  initialMode,
  saving,
  close,
  submit,
  remove,
}: {
  item: Row;
  initialMode: string;
  saving: boolean;
  close: () => void;
  submit: (entry: Entry, monthly: boolean, plan?: Installments) => void;
  remove: (future: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [kind, setKind] = useState(item.kind);
  const [error, setError] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [amount, setAmount] = useState(
    item.cents ? (item.cents / 100).toFixed(2).replace(".", ",") : "",
  );
  const [count, setCount] = useState("2");
  const [paid, setPaid] = useState("");
  const [firstDate, setFirstDate] = useState<string>();
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const income = kind === "income";
  const split = !item.id && !income && mode === "split";
  const plan = { count: Number(count), paid: Number(paid) };
  const total = parseMoney(amount);
  const month = item.date.slice(0, 7);
  const offset =
    Number.isInteger(plan.paid) && plan.paid > 0 && plan.paid <= plan.count
      ? Math.min(plan.paid, plan.count - 1)
      : 0;
  const start =
    firstDate ??
    (offset <=
    (Number(month.slice(0, 4)) - 1900) * 12 + Number(month.slice(5)) - 1
      ? inMonth(item.date, shift(month, -offset))
      : item.date);
  const preview = split && start && validPlan(total, start, plan);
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
          if (split && !validPlan(cents, get("date"), plan))
            return setError(
              "Confira as quantidades e as datas. Cada parcela deve valer pelo menos R$ 0,01.",
            );
          submit(
            {
              kind,
              title: get("title"),
              category: get("category"),
              date: get("date"),
              done: fields.has("done"),
              fixed: income ? undefined : get("costType") === "fixed",
              cents,
            },
            mode === "monthly",
            split ? plan : undefined,
          );
        }}
      >
        <div className="bar">
          <h2 id="editor-title">
            {item.id
              ? "Editar lançamento"
              : split
                ? "Nova compra parcelada"
                : income
                  ? "Nova receita"
                  : "Nova despesa"}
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
              disabled={!!item.installment && k === "income"}
              onClick={() => {
                if (k === "income" && split) setMode("single");
                setKind(k);
                setError("");
              }}
            >
              {k === "expense" ? "Despesa" : "Receita"}
            </button>
          ))}
        </div>
        {!item.id && (
          <div className="flex gap-2" role="group" aria-label="Frequência">
            {["single", "monthly", ...(!income ? ["split"] : [])].map(
              (value) => (
                <button
                  key={value}
                  type="button"
                  className="choice flex-1 px-1!"
                  aria-pressed={mode === value}
                  onClick={() => {
                    setMode(value);
                    setError("");
                  }}
                >
                  {value === "split"
                    ? "Parcelada"
                    : value === "monthly"
                      ? "Mensal"
                      : income
                        ? "Única"
                        : "À vista"}
                </button>
              ),
            )}
          </div>
        )}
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
          {split
            ? "Valor total da compra (R$)"
            : item.installment
              ? "Valor da parcela (R$)"
              : "Valor (R$)"}
          <input
            name="amount"
            inputMode="decimal"
            required
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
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
        {!income && (
          <label>
            Tipo de despesa no orçamento
            <select
              name="costType"
              key={mode}
              defaultValue={
                (item.fixed ?? (item.monthly || mode !== "single"))
                  ? "fixed"
                  : "variable"
              }
            >
              <option value="fixed">Fixa</option>
              <option value="variable">Variável</option>
            </select>
          </label>
        )}
        {split && (
          <div className="grid grid-cols-2 gap-3">
            <label>
              Nº de parcelas
              <input
                type="number"
                inputMode="numeric"
                name="count"
                min="2"
                required
                value={count}
                onChange={(e) => setCount(e.target.value)}
              />
            </label>
            <label>
              Já pagas (opcional)
              <input
                type="number"
                inputMode="numeric"
                name="paid"
                min="0"
                max={count}
                placeholder="0"
                value={paid}
                onChange={(e) => setPaid(e.target.value)}
              />
            </label>
          </div>
        )}
        <label>
          {split ? "Vencimento da primeira parcela" : "Data ou vencimento"}
          <input
            key={split ? "first" : "date"}
            type="date"
            name="date"
            required
            min={item.monthly ? item.date.slice(0, 8) + "01" : "1900-01-01"}
            max={
              item.monthly
                ? inMonth("9999-12-31", item.date.slice(0, 7))
                : "9999-12-31"
            }
            {...(split
              ? {
                  value: start,
                  onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
                    setFirstDate(e.target.value),
                }
              : { defaultValue: item.date })}
          />
        </label>
        {preview && (
          <div role="status" className="rounded-xl bg-emerald-950 p-3">
            <b className="positive">
              {total % plan.count > 0 && (
                <>
                  {total % plan.count} ×{" "}
                  {money(installmentValue(total, plan.count, 0))} +{" "}
                </>
              )}
              {plan.count - (total % plan.count)} ×{" "}
              {money(installmentValue(total, plan.count, plan.count - 1))}
            </b>
            <small className="block">
              {plan.count === plan.paid
                ? "Compra quitada"
                : `${plan.count - plan.paid} em aberto`}{" "}
              · Última em{" "}
              {inMonth(start, shift(start.slice(0, 7), plan.count - 1))
                .split("-")
                .reverse()
                .join("/")}
            </small>
          </div>
        )}
        {!split && (
          <label>
            <input type="checkbox" name="done" defaultChecked={item.done} />
            {income ? "Já recebi" : "Já paguei"}
          </label>
        )}
        {item.installment ? (
          <small>
            Parcela {item.installment.number} de {item.installment.count}.
            Alterações valem apenas para esta parcela.
          </small>
        ) : (
          item.monthly && (
            <small>
              Alterações valem apenas para este mês. Para mudar o valor fixo,
              encerre a série e cadastre outra.
            </small>
          )
        )}
        {error && (
          <p role="alert" className="negative">
            {error}
          </p>
        )}
        <button className="action" disabled={saving}>
          {saving
            ? "Salvando…"
            : item.id
              ? "Salvar alterações"
              : split
                ? "Salvar compra"
                : income
                  ? "Salvar receita"
                  : "Salvar despesa"}
        </button>
        {item.id && (
          <details className="text-center">
            <summary className="negative py-2">Excluir lançamento</summary>
            <div className="grid gap-4 py-3">
              <button
                type="button"
                className="negative flex items-center justify-center gap-2"
                onClick={() => remove(false)}
              >
                <Trash2 size={16} />
                {item.monthly ? "Excluir só este mês" : "Excluir lançamento"}
              </button>
              {item.monthly && (
                <button
                  type="button"
                  className="negative"
                  onClick={() => remove(true)}
                >
                  Excluir este mês e os seguintes
                </button>
              )}
            </div>
          </details>
        )}
      </form>
    </dialog>
  );
}

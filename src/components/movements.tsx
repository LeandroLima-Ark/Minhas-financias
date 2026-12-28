import { CalendarCheck, Pencil } from "lucide-react";
import { change, money, localDay, type Row } from "@/lib/ledger";
import { useWorkspace } from "./workspace";

export function Movements({
  items,
  edit,
  empty,
}: {
  items: Row[];
  edit?: (r: Row) => void;
  empty: string;
}) {
  const { data, save, saving } = useWorkspace();
  const today = localDay();
  if (!data) return null;
  if (!items.length)
    return (
      <div className="empty">
        <CalendarCheck size={30} />
        {empty}
      </div>
    );
  return (
    <div className="entries">
      {items.map((r) => {
        const inc = r.kind === "income";
        const status = r.done
          ? inc
            ? "Recebido"
            : "Pago"
          : r.date < today
            ? "Em atraso"
            : r.date === today
              ? "Vence hoje"
              : "Pendente";
        const description = (
          <>
            <span>
              <b>{r.title}</b>
              {edit && <Pencil size={13} />}
            </span>
            <small>
              {r.date.slice(8)}/{r.date.slice(5, 7)} · {r.category}
              {r.installment
                ? ` · Parcela ${r.installment.number}/${r.installment.count}`
                : r.monthly
                  ? " · Mensal"
                  : ""}
            </small>
          </>
        );
        return (
          <div className="movement" key={r.id}>
            {edit ? (
              <button
                type="button"
                className="entry-info"
                aria-label={"Editar " + r.title}
                onClick={() => edit(r)}
              >
                {description}
              </button>
            ) : (
              <div className="entry-info">{description}</div>
            )}
            <div className="entry-value">
              <b className={inc ? "positive" : "negative"}>
                {inc ? "+" : "−"} {money(r.cents)}
              </b>
              <small className={!r.done && r.date < today ? "negative" : ""}>
                {status}
              </small>
            </div>
            {edit && (
              <button
                className="entry-action"
                disabled={saving}
                title={
                  r.done
                    ? "Marcar como pendente"
                    : inc
                      ? "Marcar como recebido"
                      : "Marcar como pago"
                }
                onClick={() => save(change(data, r, { ...r, done: !r.done }))}
              >
                {r.done ? "Desfazer" : inc ? "Recebi" : "Paguei"}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

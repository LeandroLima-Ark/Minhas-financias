export const categories = {
  expense: [
    "Alimentação",
    "Moradia",
    "Transporte",
    "Saúde",
    "Educação",
    "Lazer",
    "Assinaturas",
    "Compras",
    "Outros",
  ],
  income: ["Salário", "Freelance", "Investimentos", "Outros"],
};
export type Entry = {
  title: string;
  kind: keyof typeof categories;
  category: string;
  cents: number;
  date: string;
  done: boolean;
};
export type Series = Entry & {
  id: string;
  monthly: boolean;
  until?: string;
  changes: Record<string, Entry | null>;
};
export type Row = Entry & Pick<Series, "id" | "monthly">;
export type Ledger = {
  version: 1;
  entries: Series[];
  limits: Record<string, number>;
};
export const empty: Ledger = { version: 1, entries: [], limits: {} };
export const money = (cents: number) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function parseMoney(value: string) {
  const s = value.trim();
  if (
    !/^(?:\d{1,10}|\d{1,3}(?:\.\d{3}){1,2})(?:,\d{1,2})?$|^\d{1,10}\.\d{1,2}$/.test(
      s,
    )
  )
    return 0;
  return Math.round(
    Number(
      /^\d+\.\d{1,2}$/.test(s) ? s : s.replaceAll(".", "").replace(",", "."),
    ) * 100,
  );
}

export function localDay(now = new Date()) {
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

export function shift(month: string, delta: number) {
  const d = new Date(month + "-01T12:00");
  d.setMonth(d.getMonth() + delta);
  return localDay(d).slice(0, 7);
}

export function inMonth(date: string, month: string) {
  const last = new Date(month + "-01T12:00");
  last.setMonth(last.getMonth() + 1, 0);
  return (
    month +
    "-" +
    String(Math.min(last.getDate(), Number(date.slice(-2)))).padStart(2, "0")
  );
}

export function rows(data: Ledger, month: string): Row[] {
  return data.entries
    .flatMap((s): Row[] => {
      const first = s.date.slice(0, 7);
      if (
        month < first ||
        (s.until && month > s.until) ||
        (!s.monthly && month !== first)
      )
        return [];
      const changed = s.changes[month];
      if (changed === null) return [];
      const { title, category, cents, kind, monthly, id } = s;
      if (changed) return [{ ...changed, monthly, id }];
      return [
        {
          title,
          category,
          cents,
          kind,
          date: inMonth(s.date, month),
          done: month === first && s.done,
          monthly,
          id,
        },
      ];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function totals(items: Row[]) {
  let income = 0,
    expense = 0,
    forecast = 0;
  for (const item of items) {
    forecast += item.kind === "income" ? item.cents : -item.cents;
    if (!item.done) continue;
    if (item.kind === "income") income += item.cents;
    else expense += item.cents;
  }
  return { income, expense, balance: income - expense, forecast };
}

// Encerrar antes do mês selecionado preserva as ocorrências anteriores.
export function change(
  data: Ledger,
  row: Row,
  value: Entry | null,
  future = false,
): Ledger {
  const month = row.date.slice(0, 7);
  const entries = data.entries.flatMap((s): Series[] => {
    if (s.id !== row.id) return [s];
    if (!s.monthly) return value ? [{ ...s, ...value }] : [];
    if (!future) return [{ ...s, changes: { ...s.changes, [month]: value } }];
    if (month === s.date.slice(0, 7)) return [];
    return [
      {
        ...s,
        until: shift(month, -1),
        changes: Object.fromEntries(
          Object.entries(s.changes).filter(([m]) => m < month),
        ),
      },
    ];
  });
  return { ...data, entries };
}

import {
  categories,
  localDay,
  validPlan,
  type Entry,
  type Ledger,
} from "./ledger";

function validMonth(value: string) {
  return (
    typeof value === "string" &&
    /^(19\d\d|[2-9]\d{3})-(0[1-9]|1[0-2])$/.test(value)
  );
}
function amount(n: number) {
  return Number.isSafeInteger(n) && n > 0 && n < 1e12;
}
function validEntry(e: Entry) {
  return (
    e &&
    typeof e.title === "string" &&
    !!e.title.trim() &&
    e.title.length <= 80 &&
    (e.kind === "income" || e.kind === "expense") &&
    categories[e.kind].includes(e.category) &&
    amount(e.cents) &&
    typeof e.done === "boolean" &&
    (e.fixed === undefined || typeof e.fixed === "boolean") &&
    typeof e.date === "string" &&
    validMonth(e.date.slice(0, 7)) &&
    localDay(new Date(e.date + "T12:00")) === e.date
  );
}
function record(value: unknown) {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function validLimits(limits: Ledger["limits"]) {
  return (
    record(limits) &&
    Object.entries(limits).every(
      ([key, n]) => categories.expense.includes(key) && amount(n),
    )
  );
}
export function decode(raw: string): Ledger {
  const data: Ledger = JSON.parse(raw);
  const ids = new Set<string>();
  if (
    data.version !== 1 ||
    !validLimits(data.limits) ||
    (data.goals !== undefined &&
      (!record(data.goals) ||
        Object.entries(data.goals).some(
          ([month, n]) => !validMonth(month) || !amount(n),
        ))) ||
    !Array.isArray(data.entries) ||
    (data.monthlyLimits !== undefined &&
      (!record(data.monthlyLimits) ||
        Object.entries(data.monthlyLimits).some(
          ([month, limits]) => !validMonth(month) || !validLimits(limits),
        )))
  )
    throw Error();
  for (const s of data.entries) {
    if (
      !validEntry(s) ||
      typeof s.id !== "string" ||
      !s.id ||
      ids.has(s.id) ||
      typeof s.monthly !== "boolean" ||
      (s.installments !== undefined &&
        (!s.monthly ||
          s.kind !== "expense" ||
          !s.until ||
          !validPlan(s.cents, s.date, s.installments))) ||
      (s.until !== undefined &&
        (!validMonth(s.until) || s.until < s.date.slice(0, 7))) ||
      !record(s.changes)
    )
      throw Error();
    for (const [month, e] of Object.entries(s.changes)) {
      if (
        !validMonth(month) ||
        (e !== null && (!validEntry(e) || !e.date.startsWith(month)))
      )
        throw Error();
    }
    ids.add(s.id);
  }
  return data;
}

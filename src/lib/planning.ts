import type { Row } from "./ledger";

export function limitStatus(amount: number, limit: number) {
  if (!limit || amount * 5 < limit * 4) return null;
  if (amount > limit) return "exceeded";
  if (amount === limit) return "reached";
  return "warning";
}

export function monthlyPlan(items: Row[], goal = 0) {
  let salary = 0,
    other = 0,
    received = 0;
  let fixed = 0,
    variable = 0,
    installments = 0,
    paid = 0;
  for (const item of items) {
    if (item.kind === "income") {
      if (item.category === "Salário") salary += item.cents;
      else other += item.cents;
      if (item.done) received += item.cents;
    } else {
      if (item.fixed ?? item.monthly) fixed += item.cents;
      else variable += item.cents;
      if (item.installment) installments += item.cents;
      if (item.done) paid += item.cents;
    }
  }
  const expenses = fixed + variable;
  const income = salary + other;
  const surplus = income - expenses;
  const available = surplus - goal;
  const covered = received - expenses - goal;
  return {
    goal,
    surplus,
    fixed,
    variable,
    installments,
    paid,
    expenses,
    salary,
    other,
    received,
    income,
    available,
    covered,
  };
}

import type {Row} from "./ledger";

export function monthlyPlan(items: Row[]) {
  let salary = 0, other = 0, received = 0;
  for (const item of items) {
    if (item.kind === "income") {
      if (item.category === "Salário") salary += item.cents;
      else other += item.cents;
      if (item.done) received += item.cents;
    }
  }
  return { salary, other, received, income: salary + other };
}

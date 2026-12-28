import { monthlyPlan, limitStatus } from "../src/lib/planning.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  createSeries,
  empty,
  parseMoney,
  rows,
  totals,
  change,
  shift,
} from "../src/lib/ledger.ts";

const salary = {
  id: "1",
  kind: "income",
  category: "Salário",
  title: "Salário",
  cents: 300000,
  monthly: true,
  date: "2024-01-31",
  done: true,
  changes: {},
};
const data = { ...empty, entries: [salary] };

test("converte reais em centavos e rejeita valores inválidos", () => {
  assert.equal(parseMoney("1.250,01"), 125001);
  assert.equal(parseMoney("0.10"), 10);
  assert.equal(parseMoney("5,9"), 590);
  for (const bad of ["-2", "1,001", "0", "abc", "1.2.3"])
    assert.equal(parseMoney(bad), 0);
});

test("recorrência respeita o início, fevereiro e a virada de ano", () => {
  assert.equal(shift("2024-01", -1), "2023-12");
  assert.equal(rows(data, "2023-12").length, 0);
  assert.equal(rows(data, "2024-02")[0].date, "2024-02-29");
  assert.equal(rows(data, "2025-02")[0].date, "2025-02-28");
  assert.equal(rows(data, "2025-03")[0].date, "2025-03-31");
});

test("previsão inclui pendências e saldo só inclui confirmações", () => {
  const [feb] = rows(data, "2024-02");
  const expense = { ...feb, kind: "expense", cents: 2100, done: true };
  assert.deepEqual(totals([feb, expense]), {
    income: 0,
    expense: 2100,
    balance: -2100,
    forecast: 297900,
  });
  const updated = change(data, feb, { ...feb, cents: 310000, done: true });
  assert.equal(totals(rows(updated, "2024-02")).balance, 310000);
  assert.equal(totals(rows(updated, "2024-03")).balance, 0);
  assert.equal(totals(rows(updated, "2024-01")).balance, 300000);
});

test("pular um mês e encerrar uma série preservam o histórico", () => {
  const skipped = change(data, rows(data, "2024-02")[0], null);
  assert.equal(rows(skipped, "2024-02").length, 0);
  const stopped = change(skipped, rows(skipped, "2024-03")[0], null, true);
  assert.equal(rows(stopped, "2024-01").length, 1);
  assert.equal(rows(stopped, "2024-03").length, 0);
  assert.equal(rows(stopped, "2025-05").length, 0);
});

const purchase = {
  title: "Compra",
  category: "Compras",
  kind: "expense",
  cents: 10000,
  date: "2026-12-31",
  done: false,
};

test("parcelamento conserva centavos, histórico pago e último vencimento", () => {
  const entry = createSeries("p", purchase, false, { count: 3, paid: 1 });
  const ledger = { ...empty, entries: [entry] };
  const installments = ["2026-12", "2027-01", "2027-02"].flatMap((m) =>
    rows(ledger, m),
  );
  assert.deepEqual(
    installments.map((i) => i.cents),
    [3334, 3333, 3333],
  );
  assert.deepEqual(
    installments.map((i) => i.done),
    [true, false, false],
  );
  assert.equal(installments[2].date, "2027-02-28");
  assert.deepEqual(installments[2].installment, { number: 3, count: 3 });
  assert.equal(rows(ledger, "2027-03").length, 0);
  const second = installments[1];
  const updated = change(ledger, second, { ...second, done: true });
  assert.equal(totals(rows(updated, "2027-01")).expense, 3333);
  assert.equal(totals(rows(updated, "2027-02")).expense, 0);
  assert.equal(rows(change(updated, second, null, true), "2027-02").length, 0);
});

test("parcelamento pode estar em aberto ou quitado e rejeita contagens inválidas", () => {
  for (const paid of [0, 2]) {
    const entries = [createSeries("p", purchase, false, { count: 2, paid })];
    for (const month of ["2026-12", "2027-01"])
      assert.equal(rows({ ...empty, entries }, month)[0].done, paid === 2);
  }
  for (const [count, paid] of [
    [2, 3],
    [1, 0],
    [2, -1],
    [2.5, 0],
    [2, 0.5],
    [10001, 0],
  ])
    assert.throws(() => createSeries("p", purchase, false, { count, paid }));
});

test("renda prevista e confirmada descontam as despesas e a meta uma vez", () => {
  const plan = monthlyPlan(
    [
      salary,
      { ...salary, category: "Freelance", done: false, cents: 50000 },
      { ...purchase, monthly: true, done: false },
      { ...purchase, monthly: true, fixed: false, cents: 20000, done: true },
      { ...purchase, monthly: false, fixed: true, cents: 5000, done: true },
    ],
    40000,
  );
  assert.equal(plan.salary, 300000);
  assert.equal(plan.other, 50000);
  assert.equal(plan.fixed, 15000);
  assert.equal(plan.variable, 20000);
  assert.equal(plan.paid, 25000);
  assert.equal(plan.available, 275000);
  assert.equal(plan.covered, 225000);
  assert.equal(monthlyPlan([], 100).available, -100);
});

test("limites alertam a partir de 80% e distinguem o excesso", () => {
  assert.equal(limitStatus(100, 0), null);
  assert.equal(limitStatus(7999, 10000), null);
  assert.equal(limitStatus(8000, 10000), "warning");
  assert.equal(limitStatus(10000, 10000), "reached");
  assert.equal(limitStatus(10001, 10000), "exceeded");
});

test("projeção respeita salário, parcelas, fim da compra e exceções mensais", () => {
  const plan = createSeries("p", purchase, false, { count: 2, paid: 0 });
  const ledger = { ...empty, entries: [salary, plan] };
  const january = rows(ledger, "2027-01");
  assert.equal(monthlyPlan(january).installments, 5000);
  assert.equal(monthlyPlan(january).available, 295000);
  assert.equal(monthlyPlan(rows(ledger, "2027-02")).available, 300000);
  const updated = change(
    ledger,
    january.find((i) => i.kind === "income"),
    null,
  );
  assert.equal(monthlyPlan(rows(updated, "2027-01")).available, -5000);
});

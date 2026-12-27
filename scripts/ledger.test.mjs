import test from "node:test";
import assert from "node:assert/strict";
import { empty, parseMoney, rows, totals, change, shift } from "../src/lib/ledger.ts";

const salary = {
  id: "1", kind: "income", category: "Salário", title: "Salário",
  cents: 300000, monthly: true, date: "2024-01-31", done: true, changes: {},
};
const data = { ...empty, entries: [salary] };

test("converte reais em centavos e rejeita valores inválidos", () => {
  assert.equal(parseMoney("1.250,01"), 125001);
  assert.equal(parseMoney("0.10"), 10);
  assert.equal(parseMoney("5,9"), 590);
  for (const bad of ["-2", "1,001", "0", "abc", "1.2.3"]) assert.equal(parseMoney(bad), 0);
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
    income: 0, expense: 2100, balance: -2100, forecast: 297900,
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

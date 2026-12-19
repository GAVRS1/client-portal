import test from "node:test";
import assert from "node:assert/strict";
import { order, snapshot, money } from "../src/order.ts";
import { readFileSync } from "node:fs";

test("Исходная заявка совпадает с учебными данными", () => {
  const s = snapshot(1);
  assert.equal(s.rows.length, 10);
  assert.equal(s.pending, 1);
  assert.equal(s.count, 9);
  assert.equal(s.total, 13178600);
  assert.equal(s.total, order.totalKopecks);
  for (const row of s.rows) assert.equal(row.amount, row.lineTotalKopecks);
  assert.equal(money(s.rows[9].amount), "—");
  assert.equal(s.rows[9].price, null);
  assert.equal(s.paid, false);
});
test("До подбора нет суммы и счёта", () => {
  const s = snapshot(0);
  assert.equal(s.pending, 10);
  assert.equal(s.invoice, false);
  assert.ok(s.rows.every((r) => r.amount === null));
});
test("Предложение, оплата и отгрузка сохраняют состав счёта", () => {
  for (const i of [2, 3, 4]) {
    const s = snapshot(i);
    assert.equal(s.rows[9].excluded, true);
    assert.equal(s.pending, 0);
    assert.equal(s.total, 13178600);
    assert.equal(s.paid, i >= 3);
    assert.ok(s.invoice);
  }
});
test("По ссылке лежит PDF", () => {
  const file = readFileSync("public" + order.invoice.url);
  assert.equal(file.subarray(0, 5).toString(), "%PDF-");
});

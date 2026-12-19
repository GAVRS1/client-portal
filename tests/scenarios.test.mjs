import test from "node:test";
import assert from "node:assert/strict";
import { snapshot, transition, visibleRows, positions } from "../src/order.ts";
test("Ожидание сохраняет необработанный товар и его пустую цену", () => {
  const choice = snapshot(2);
  assert.equal(choice.pending, 1);
  const waiting = snapshot(transition(2, { type: "wait" }));
  assert.deepEqual(waiting, snapshot(1));
  assert.equal(waiting.rows.at(-1).price, null);
});
test("Согласование не означает оплату", () => {
  const next = snapshot(transition(2, { type: "accept" }));
  assert.equal(next.stage, 3);
  assert.equal(next.paid, false);
  assert.equal(next.total, snapshot(1).total);
  assert.equal(next.rows.filter((r) => r.excluded).length, 1);
  assert.equal(transition(3, { type: "accept" }), 3);
});
test("Поиск и фильтры не меняют счёт и не раскрывают предложения до подбора", () => {
  assert.equal(visibleRows(snapshot(0), 0, "demo-009").length, 0);
  const s = snapshot(1);
  assert.equal(visibleRows(s, 1, " demo-009 ")[0].id, 9);
  assert.equal(visibleRows(s, 2, "тройник")[0].id, 10);
  assert.equal(visibleRows(s, 2, "sinikon").length, 0);
  assert.equal(s.total, 13178600);
});
test("Склонение количества", () =>
  assert.deepEqual([1, 3, 9, 11, 21].map(positions), [
    "1 позиция",
    "3 позиции",
    "9 позиций",
    "11 позиций",
    "21 позиция",
  ]));

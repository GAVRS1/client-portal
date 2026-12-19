import order from "./order.json" with { type: "json" };
export { order };
export const stages = [
  [
    "Получена",
    "Заявка получена",
    "Мы проверим состав заявки и начнём подбор. От вас пока ничего не требуется.",
  ],
  [
    "Подбор",
    "Подбираем товары",
    "Ищем вариант для последней позиции. Когда закончим, обновим предложение. От вас пока ничего не требуется.",
  ],
  [
    "Предложение",
    "Предложение готово",
    "По согласованию с вами тройник исключён. Проверьте счёт на 9 позиций. После оплаты начнём подготовку к отгрузке.",
  ],
  [
    "Подготовка",
    "Готовим к отгрузке",
    "Оплата получена. Комплектуем 9 позиций и сообщим, когда передадим их перевозчику.",
  ],
  [
    "Отгрузка",
    "Товары отгружены",
    "Все 9 согласованных позиций переданы перевозчику. При получении проверьте комплектность.",
  ],
] as const;

export function snapshot(stage: number) {
  const rows = order.items.map((item) => {
    const matched = stage > 0 && item.status === "matched";
    const excluded = stage > 1 && !matched;
    return {
      ...item,
      matched,
      excluded,
      price: matched ? item.unitPriceKopecks : null,
      amount:
        matched && item.unitPriceKopecks !== null
          ? item.quantity * item.unitPriceKopecks
          : null,
    };
  });
  const count = rows.filter((row) => row.matched).length;
  const total = rows.reduce((sum, row) => sum + (row.amount ?? 0), 0);
  return {
    rows,
    count,
    total,
    paid: stage >= 3,
    invoice: stage > 0,
    pending: rows.filter((r) => !r.matched && !r.excluded).length,
  };
}
const format = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const money = (value: number | null) =>
  value === null ? "—" : format.format(value / 100);
